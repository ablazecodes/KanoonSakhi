/**
 * @file src/incident_log.ts
 * @description Timestamped Incident Log Formatter & Sanitizer.
 *
 * Normalizes incident timeline rows extracted from multimodal Gemini analysis
 * and formats them cleanly for table rendering, plain-text exports, and PDF
 * generation.
 *
 * Use Cases:
 * - Ensuring every incident row has non-empty `date_time`, `event`, `source`,
 *   and valid badge variant (`'verified'` or `'primary'`).
 * - Converting structured incident arrays into readable plain-text blocks for
 *   emailing HR, Local Committees, or the Labour Commissioner.
 */

import { logFunctionCall } from './logger';
import type { IncidentLogEntry } from './types';

/**
 * Sanitizes raw incident entries returned by the server so table rendering
 * never crashes or shows blank badges.
 *
 * @param entries - Raw array of {@link IncidentLogEntry} objects.
 * @returns Clean, display-ready array of incident entries.
 */
export function normalizeIncidentLog(
  entries: IncidentLogEntry[] | undefined | null
): IncidentLogEntry[] {
  logFunctionCall('incident_log.normalizeIncidentLog', {
    entryCount: entries?.length || 0,
  });
  if (!Array.isArray(entries)) return [];
  return entries
    .filter((entry) => entry && typeof entry.event === 'string' && entry.event.trim().length > 0)
    .map((entry) => ({
      date_time: (entry.date_time || 'Recorded').trim(),
      event: entry.event.trim(),
      source: (entry.source || 'Intake').trim(),
      source_variant: entry.source_variant === 'primary' ? 'primary' : 'verified',
    }));
}

/**
 * Formats an incident log array into a clean plain-text section suitable for
 * clipboard sharing or `.txt` download.
 *
 * @param entries - Normalized incident log entries.
 * @returns Multi-line plain-text representation of the chronological log.
 */
export function formatIncidentLogAsText(entries: IncidentLogEntry[]): string {
  logFunctionCall('incident_log.formatIncidentLogAsText', {
    entryCount: entries?.length || 0,
  });
  const normalized = normalizeIncidentLog(entries);
  if (normalized.length === 0) {
    return 'No timestamped incidents extracted yet.';
  }
  return normalized
    .map((row) => `${row.date_time} | ${row.event} [${row.source}]`)
    .join('\n');
}
