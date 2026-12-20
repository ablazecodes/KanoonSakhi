/**
 * @file src/logger.ts
 * @description Structured INFO Logger with Automatic Inline-Media Stripping.
 *
 * This module provides a shared, zero-dependency logging layer usable across
 * both server-side modules (Express routes, Gemini API client, case analyzer,
 * knowledge loader) and browser-side feature modules (location gate, voice
 * capture, image upload, export service, safety guardrails).
 *
 * Use Cases:
 * - Emitting standardized `INFO` entries for every function call alongside its
 *   input parameters for transparent debugging and hackathon demo audits.
 * - Recording every GenAI / Gemini API request (`model`, `prompt`, `config`)
 *   and response (`outputs`) without dumping massive base64 audio/image/PDF
 *   payloads into logs.
 * - Sanitizing nested objects, arrays, data URLs, and inline media blocks by
 *   replacing binary strings with:
 *   `"[INLINE_MEDIA_STRIPPED: <mime_type>, <size> bytes]"`.
 */

import { CONFIG } from './config.ts';

/**
 * Computes the approximate decoded byte size of a base64 string without
 * allocating a full decoded buffer.
 *
 * @param base64 - Raw base64 payload (without `data:...;base64,` prefix).
 * @returns Estimated decoded byte length as a non-negative integer.
 */
export function estimateBase64Bytes(base64: string): number {
  const clean = base64.replace(/\s+/g, '');
  if (!clean) return 0;
  let padding = 0;
  if (clean.endsWith('==')) padding = 2;
  else if (clean.endsWith('=')) padding = 1;
  return Math.max(0, Math.floor((clean.length * 3) / 4) - padding);
}

/**
 * Formats an inline-media stripping marker matching the project logging standard.
 *
 * @param mimeType - MIME type of the stripped media (e.g., `'audio/webm'`, `'image/png'`).
 * @param byteCount - Approximate decoded byte size of the media payload.
 * @returns Readable placeholder string replacing raw binary data.
 */
export function formatStrippedMedia(mimeType: string, byteCount: number): string {
  const safeMime = mimeType || 'application/octet-stream';
  return `[INLINE_MEDIA_STRIPPED: ${safeMime}, ${byteCount} bytes]`;
}

/**
 * Recursively strips inline binary/base64 media payloads from arbitrary values
 * so `INFO` logs stay concise and readable.
 *
 * Detects:
 * - `data:<mime>;base64,<payload>` URL strings
 * - Object fields matching `CONFIG.logging.mediaKeys` (e.g. `data`, `base64Data`, `audioBase64`)
 * - Gemini multimodal content blocks (`{ type: 'image' | 'audio' | 'document', mime_type, data }`)
 * - Very long non-data base64-like blobs
 *
 * @param value - Any value (primitive, object, array, Error) to sanitize for logging.
 * @param parentMime - Optional MIME type inherited from sibling object properties.
 * @param seen - WeakSet preventing circular-reference recursion errors.
 * @returns A log-safe clone with all inline binary payloads replaced.
 */
export function stripInlineMedia(
  value: unknown,
  parentMime = '',
  seen: WeakSet<object> = new WeakSet()
): unknown {
  if (value === null || value === undefined) return value;

  if (typeof value === 'string') {
    const dataUrlMatch = value.match(/^data:([^;]+);base64,(.+)$/s);
    if (dataUrlMatch) {
      return formatStrippedMedia(dataUrlMatch[1], estimateBase64Bytes(dataUrlMatch[2]));
    }
    if (parentMime && value.length > 128 && /^[A-Za-z0-9+/=\s]+$/.test(value.slice(0, 256))) {
      return formatStrippedMedia(parentMime, estimateBase64Bytes(value));
    }
    if (value.length > CONFIG.logging.maxStringPreviewLength) {
      return `${value.slice(0, CONFIG.logging.maxStringPreviewLength)}... [TRUNCATED ${value.length} chars]`;
    }
    return value;
  }

  if (typeof value === 'number' || typeof value === 'boolean') {
    return value;
  }

  if (value instanceof Error) {
    return { name: value.name, message: value.message };
  }

  if (typeof Blob !== 'undefined' && value instanceof Blob) {
    return formatStrippedMedia(value.type || 'application/octet-stream', value.size);
  }

  if (typeof value !== 'object') {
    return String(value);
  }

  if (seen.has(value as object)) {
    return '[CIRCULAR_REF]';
  }
  seen.add(value as object);

  if (Array.isArray(value)) {
    return value.map((item) => stripInlineMedia(item, '', seen));
  }

  const record = value as Record<string, unknown>;
  const detectedMime =
    (typeof record.mime_type === 'string' && record.mime_type) ||
    (typeof record.mimeType === 'string' && record.mimeType) ||
    (record.type === 'audio' ? 'audio/webm' : '') ||
    (record.type === 'image' ? 'image/png' : '') ||
    (record.type === 'document' ? 'application/pdf' : '') ||
    '';

  const result: Record<string, unknown> = {};
  for (const [key, entry] of Object.entries(record)) {
    const isMediaKey = (CONFIG.logging.mediaKeys as readonly string[]).includes(key);
    if (isMediaKey && typeof entry === 'string' && entry.length > 0) {
      const dataUrlMatch = entry.match(/^data:([^;]+);base64,(.+)$/s);
      if (dataUrlMatch) {
        result[key] = formatStrippedMedia(dataUrlMatch[1], estimateBase64Bytes(dataUrlMatch[2]));
      } else {
        result[key] = formatStrippedMedia(detectedMime || 'application/octet-stream', estimateBase64Bytes(entry));
      }
    } else {
      result[key] = stripInlineMedia(entry, isMediaKey ? detectedMime : '', seen);
    }
  }
  return result;
}

/**
 * Emits a structured `INFO` log record after stripping inline binary/base64 media.
 *
 * @param scope - Module and function identifier (e.g., `'case_analyzer.analyzeCase'`).
 * @param event - Event descriptor (e.g., `'call_start'`, `'call_end'`, `'gemini_request'`, `'gemini_response'`).
 * @param payload - Arbitrary parameters, configuration, or outputs to log.
 */
export function logInfo(scope: string, event: string, payload?: unknown): void {
  if (!CONFIG.logging.enabled) return;
  const entry = {
    timestamp: new Date().toISOString(),
    level: 'INFO',
    scope,
    event,
    ...(payload !== undefined ? { data: stripInlineMedia(payload) } : {}),
  };
  console.log(`${CONFIG.logging.prefix} ${JSON.stringify(entry)}`);
}

/**
 * Logs entry into a function with its sanitized input parameters.
 *
 * @param scope - Module and function name.
 * @param params - Key-value map of arguments passed to the function.
 */
export function logFunctionCall(scope: string, params: Record<string, unknown> = {}): void {
  logInfo(scope, 'function_call', { params });
}

/**
 * Logs a GenAI / Gemini API call including model, prompt, and generation config.
 * Inline audio/image/PDF payloads are automatically stripped.
 *
 * @param scope - Caller scope (e.g., `'gemini_client.generateGroundedJson'`).
 * @param details - Request metadata containing `model`, `prompt`, and `config`.
 */
export function logGeminiRequest(
  scope: string,
  details: {
    model: string;
    prompt: unknown;
    config: Record<string, unknown>;
  }
): void {
  logInfo(scope, 'gemini_request', details);
}

/**
 * Logs a GenAI / Gemini API response output after stripping any inline media.
 *
 * @param scope - Caller scope (e.g., `'gemini_client.generateGroundedJson'`).
 * @param details - Response metadata containing `model`, `durationMs`, and `output`.
 */
export function logGeminiResponse(
  scope: string,
  details: {
    model: string;
    durationMs: number;
    output: unknown;
  }
): void {
  logInfo(scope, 'gemini_response', details);
}
