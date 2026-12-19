/**
 * @file src/draft_generator.ts
 * @description Bilingual Formal Complaint & Notice Draft Formatter.
 *
 * Selects, sanitizes, and formats the English and vernacular formal draft
 * letters produced by the grounded case analyzer.
 *
 * Use Cases:
 * - Toggling smoothly between English and the selected vernacular draft letter
 *   inside the Action Outputs tab.
 * - Ensuring `body` paragraphs are always rendered as clean non-empty strings.
 * - Formatting the active draft letter into ready-to-send email/text copy.
 */

import { logFunctionCall } from './logger';
import type { DraftLetterVersion, LegalAnalysis } from './types';

/**
 * Supported toggle keys inside the Formal Draft Letter view.
 */
export type DraftLanguageMode = 'english' | 'vernacular';

/**
 * Returns a safe, normalized {@link DraftLetterVersion} for the chosen mode.
 *
 * @param analysis - Grounded legal analysis object returned by the server.
 * @param mode - `'english'` or `'vernacular'`.
 * @returns Clean {@link DraftLetterVersion} with guaranteed `to`, `subject`, and `body`.
 */
export function getFormattedDraftLetter(
  analysis: LegalAnalysis,
  mode: DraftLanguageMode
): DraftLetterVersion {
  logFunctionCall('draft_generator.getFormattedDraftLetter', { mode });
  const raw =
    mode === 'vernacular'
      ? analysis.formal_draft_letter?.vernacular || analysis.formal_draft_letter?.english
      : analysis.formal_draft_letter?.english;

  return {
    language_code: raw?.language_code || (mode === 'english' ? 'en' : 'hi'),
    language_label:
      raw?.language_label || (mode === 'english' ? 'English' : 'हिन्दी'),
    to: (raw?.to || 'To: The Presiding Officer (IC) / HR Head').trim(),
    subject: (raw?.subject || 'Subject: Formal Workplace Complaint').trim(),
    body: Array.isArray(raw?.body)
      ? raw.body.map((p) => p.trim()).filter(Boolean)
      : [],
  };
}

/**
 * Converts a {@link DraftLetterVersion} into a clean plain-text letter ready
 * to paste into an email, WhatsApp notice, or printed submission.
 *
 * @param letter - Normalized formal draft letter.
 * @returns Formatted multi-paragraph string.
 */
export function formatDraftLetterAsText(letter: DraftLetterVersion): string {
  logFunctionCall('draft_generator.formatDraftLetterAsText', {
    language: letter.language_label,
    paragraphCount: letter.body.length,
  });
  return [letter.to, letter.subject, '', ...letter.body].join('\n');
}
