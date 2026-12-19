/**
 * @file src/voice_capture.ts
 * @description Browser MediaRecorder One-Shot Audio Capture & Packaging Module.
 *
 * Captures spoken complaints directly in the browser as a compressed audio blob
 * (WebM/Opus, MP4, or OGG) and converts it into a base64 payload ready to be
 * sent natively to Gemini in a single multimodal API call (zero external STT
 * service needed).
 *
 * Use Cases:
 * - Negotiating the best supported audio MIME type across Chrome, Safari,
 *   Firefox, and mobile browsers.
 * - Starting, stopping, and cleanly releasing microphone stream tracks.
 * - Packaging the finished recording into a {@link RecordedAudioPayload}.
 * - Formatting recording timers cleanly (`MM:SS`).
 */

import { CONFIG } from './config';
import { logFunctionCall, logInfo } from './logger';
import type { RecordedAudioPayload } from './types';

/**
 * Active recording session controller returned by {@link startVoiceRecording}.
 */
export interface VoiceRecordingSession {
  mimeType: string;
  stop: () => Promise<RecordedAudioPayload | null>;
  cancel: () => void;
}

/**
 * Selects the highest-compatibility audio MIME type supported by the current
 * browser's `MediaRecorder` implementation.
 *
 * @returns Supported MIME string or empty string to let the browser choose default.
 */
export function selectRecorderMimeType(): string {
  logFunctionCall('voice_capture.selectRecorderMimeType', {});
  if (typeof MediaRecorder === 'undefined') return '';
  const chosen =
    CONFIG.media.preferredRecorderMimeTypes.find((type) =>
      MediaRecorder.isTypeSupported(type)
    ) || '';
  logInfo('voice_capture.selectRecorderMimeType', 'selected', { chosen: chosen || 'browser-default' });
  return chosen;
}

/**
 * Converts a recorded `Blob` into a raw base64 string (without data URL prefix).
 *
 * @param blob - Audio `Blob` produced by `MediaRecorder`.
 * @returns Promise resolving to the raw base64 payload string.
 */
export function blobToBase64(blob: Blob): Promise<string> {
  logFunctionCall('voice_capture.blobToBase64', { blob });
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const base64 = result.includes(',') ? result.split(',')[1] : result;
      resolve(base64);
    };
    reader.onerror = () => reject(new Error('Failed to read recorded audio data.'));
    reader.readAsDataURL(blob);
  });
}

/**
 * Formats an elapsed duration in seconds as `MM:SS` for the live recording timer.
 *
 * @param totalSeconds - Whole elapsed seconds.
 * @returns Zero-padded `MM:SS` string (e.g., `'00:18'`).
 */
export function formatRecordingTimer(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const m = String(Math.floor(safe / 60)).padStart(2, '0');
  const s = String(safe % 60).padStart(2, '0');
  return `${m}:${s}`;
}

/**
 * Stops all active tracks on a microphone `MediaStream` to release hardware access.
 *
 * @param stream - Active `MediaStream` or `null`.
 */
export function releaseMediaStream(stream: MediaStream | null): void {
  logFunctionCall('voice_capture.releaseMediaStream', { hasStream: Boolean(stream) });
  if (!stream) return;
  stream.getTracks().forEach((track) => track.stop());
}

/**
 * Requests microphone access and begins recording an audio clip for one-shot
 * multimodal analysis.
 *
 * @returns Promise resolving to an active {@link VoiceRecordingSession}.
 * @throws Error when microphone APIs are unavailable or permission is denied.
 */
export async function startVoiceRecording(): Promise<VoiceRecordingSession> {
  logFunctionCall('voice_capture.startVoiceRecording', {});

  if (
    typeof navigator === 'undefined' ||
    !navigator.mediaDevices?.getUserMedia ||
    typeof MediaRecorder === 'undefined'
  ) {
    throw new Error(
      'Voice recording is not supported in this browser. You can type your situation below or choose a quick example.'
    );
  }

  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  const chosenMime = selectRecorderMimeType();
  const recorder = chosenMime
    ? new MediaRecorder(stream, { mimeType: chosenMime })
    : new MediaRecorder(stream);

  const chunks: Blob[] = [];
  const startedAt = Date.now();
  let cancelled = false;

  recorder.ondataavailable = (event: BlobEvent) => {
    if (event.data && event.data.size > 0) {
      chunks.push(event.data);
    }
  };

  recorder.start();
  const activeMime = recorder.mimeType || chosenMime || 'audio/webm';
  logInfo('voice_capture.startVoiceRecording', 'recording_started', { mimeType: activeMime });

  return {
    mimeType: activeMime,
    stop: () =>
      new Promise<RecordedAudioPayload | null>((resolve, reject) => {
        logFunctionCall('voice_capture.session.stop', { mimeType: activeMime });
        if (recorder.state === 'inactive') {
          releaseMediaStream(stream);
          resolve(null);
          return;
        }
        recorder.onstop = async () => {
          releaseMediaStream(stream);
          if (cancelled) {
            resolve(null);
            return;
          }
          try {
            const blob = new Blob(chunks, { type: activeMime });
            if (blob.size === 0) {
              resolve(null);
              return;
            }
            const base64Data = await blobToBase64(blob);
            const durationSeconds = Math.max(1, Math.round((Date.now() - startedAt) / 1000));
            const payload: RecordedAudioPayload = {
              mimeType: activeMime,
              base64Data,
              byteSize: blob.size,
              durationSeconds,
            };
            logInfo('voice_capture.session.stop', 'packaged_audio', payload);
            resolve(payload);
          } catch (err) {
            reject(err);
          }
        };
        recorder.stop();
      }),
    cancel: () => {
      logFunctionCall('voice_capture.session.cancel', {});
      cancelled = true;
      if (recorder.state !== 'inactive') {
        recorder.stop();
      }
      releaseMediaStream(stream);
    },
  };
}
