/**
 * @file src/image_upload.ts
 * @description Evidence File Upload, Validation & Base64 Packaging Module.
 *
 * Validates user-supplied WhatsApp chat screenshots, warning notices, salary
 * slips, or PDF documents against centralized limits in `CONFIG.media` and
 * packages them cleanly for one-shot multimodal Gemini analysis.
 *
 * Use Cases:
 * - Enforcing PNG/JPG/WEBP/PDF MIME allowlists and the 10 MB upload cap.
 * - Converting `File` objects to base64 payloads plus image thumbnail previews.
 * - Formatting byte sizes for clean UI labels (e.g., `420 KB`, `1.8 MB`).
 */

import { CONFIG } from './config';
import { logFunctionCall, logInfo } from './logger';
import type { EvidenceFile } from './types';

/**
 * Formats a raw byte count into a compact human-readable size string.
 *
 * @param bytes - File size in bytes.
 * @returns Human-readable string such as `'420 KB'` or `'2.4 MB'`.
 */
export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${Math.round(kb)} KB`;
  return `${(kb / 1024).toFixed(1)} MB`;
}

/**
 * Resolves the effective MIME type for an uploaded browser `File`.
 *
 * @param file - User-selected `File` object.
 * @returns Lowercase MIME string (infers `application/pdf` when browser leaves type blank).
 */
export function resolveEvidenceMimeType(file: File): string {
  if (file.type) return file.type.toLowerCase();
  if (file.name.toLowerCase().endsWith('.pdf')) return 'application/pdf';
  if (file.name.toLowerCase().endsWith('.png')) return 'image/png';
  if (file.name.toLowerCase().endsWith('.webp')) return 'image/webp';
  if (/\.(jpe?g)$/i.test(file.name)) return 'image/jpeg';
  return '';
}

/**
 * Validates whether a `File` meets KanoonSakhi's supported type and size caps.
 *
 * @param file - Uploaded file to validate.
 * @returns Validation result with optional user-facing error message.
 */
export function validateEvidenceFile(file: File): {
  valid: boolean;
  mimeType: string;
  error?: string;
} {
  const mimeType = resolveEvidenceMimeType(file);
  logFunctionCall('image_upload.validateEvidenceFile', {
    name: file.name,
    size: file.size,
    mimeType,
  });

  const allowed = [
    ...(CONFIG.media.allowedImageMimeTypes as readonly string[]),
    ...(CONFIG.media.allowedDocumentMimeTypes as readonly string[]),
  ];

  if (!allowed.includes(mimeType)) {
    return {
      valid: false,
      mimeType,
      error: 'Please upload a PNG, JPG, WEBP image, or PDF document.',
    };
  }

  if (file.size > CONFIG.media.maxFileBytes) {
    return {
      valid: false,
      mimeType,
      error: `File exceeds the ${CONFIG.media.maxFileLabel} limit. Please upload a smaller screenshot or PDF.`,
    };
  }

  return { valid: true, mimeType };
}

/**
 * Validates and converts an uploaded `File` into an {@link EvidenceFile} payload
 * with base64 content and optional inline thumbnail preview URL.
 *
 * @param file - User-selected image or PDF `File`.
 * @returns Promise resolving to packaged {@link EvidenceFile}.
 * @throws Error if validation fails or file reading encounters an error.
 */
export function packageEvidenceFile(file: File): Promise<EvidenceFile> {
  logFunctionCall('image_upload.packageEvidenceFile', {
    name: file.name,
    size: file.size,
    type: file.type,
  });

  const validation = validateEvidenceFile(file);
  if (!validation.valid) {
    return Promise.reject(new Error(validation.error || 'Unsupported file upload.'));
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      const base64Data = dataUrl.includes(',') ? dataUrl.split(',')[1] : dataUrl;
      const packaged: EvidenceFile = {
        name: file.name,
        size: file.size,
        mimeType: validation.mimeType,
        base64Data,
        previewUrl: validation.mimeType.startsWith('image/') ? dataUrl : null,
      };
      logInfo('image_upload.packageEvidenceFile', 'packaged_evidence', packaged);
      resolve(packaged);
    };
    reader.onerror = () => reject(new Error('Could not read the selected file. Please try again.'));
    reader.readAsDataURL(file);
  });
}
