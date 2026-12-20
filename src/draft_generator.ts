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

import { CONFIG } from './config';
import { logFunctionCall, logInfo } from './logger';
import type { DraftLetterVersion, LegalAnalysis } from './types';

/**
 * Supported toggle keys inside the Formal Draft Letter view.
 */
export type DraftLanguageMode = 'english' | 'vernacular';

/**
 * Language codes whose native writing systems use non-Latin scripts, allowing
 * fast client-side detection when a cached/initial vernacular draft accidentally
 * contains untranslated English text.
 */
const NON_LATIN_SCRIPT_CODES = new Set([
  'hi', 'mr', 'ta', 'te', 'bn', 'kn', 'ml', 'gu', 'pa', 'or', 'as', 'ur',
  'bho', 'mai', 'raj', 'kok', 'ne', 'sd', 'ks', 'sat', 'doi', 'mni', 'brx',
  'sa', 'hne', 'awa', 'bgc', 'mag', 'mwr', 'bhb', 'gon', 'tcy', 'gbm', 'kfy',
  'bns', 'hoj', 'sjp', 'dhd', 'ang', 'kfa', 'si', 'dz', 'ps', 'fa', 'ar',
  'ru', 'uk', 'bg', 'el', 'sr', 'he', 'zh', 'ja', 'ko', 'th', 'my', 'km', 'lo',
]);

/**
 * Normalizes letter text for exact equality comparison between drafts.
 */
function normalizeText(input: string): string {
  return (input || '').replace(/\s+/g, ' ').trim().toLowerCase();
}

/**
 * Checks whether a candidate vernacular draft is missing, mismatched in language
 * code, identical to the English draft, or predominantly ASCII Latin when a
 * non-Latin script is expected.
 *
 * @param draft - Candidate translated {@link DraftLetterVersion}.
 * @param englishDraft - Source English {@link DraftLetterVersion}.
 * @param targetLangCode - Active vernacular language code (e.g., `'hi'`, `'mr'`, `'or'`).
 * @returns `true` if the draft needs to be fetched/translated for `targetLangCode`.
 */
export function isDraftLikelyEnglish(
  draft: DraftLetterVersion | undefined | null,
  englishDraft: DraftLetterVersion | undefined | null,
  targetLangCode: string
): boolean {
  const code = (targetLangCode || '').trim().toLowerCase();
  if (!code || code === 'en') return false;
  if (!draft || !Array.isArray(draft.body) || draft.body.length === 0) return true;

  const draftCode = (draft.language_code || '').trim().toLowerCase();
  if (draftCode && draftCode !== code) return true;

  const draftJoined = normalizeText([draft.subject || '', ...draft.body].join(' '));
  if (!draftJoined) return true;

  if (englishDraft) {
    const enJoined = normalizeText(
      [englishDraft.subject || '', ...(englishDraft.body || [])].join(' ')
    );
    if (enJoined && draftJoined === enJoined) return true;
  }

  if (NON_LATIN_SCRIPT_CODES.has(code)) {
    const lettersOnly = draftJoined.replace(/[^a-z\u00C0-\uFFFF]/gi, '');
    if (lettersOnly.length >= 24) {
      const asciiLetters = lettersOnly.replace(/[^a-z]/gi, '').length;
      const asciiRatio = asciiLetters / lettersOnly.length;
      if (asciiRatio > 0.78) return true;
    }
  }

  return false;
}

/**
 * Calls `POST /api/translate-letter` to translate the English formal draft
 * letter into the requested target language using the fast translation model.
 *
 * @param englishLetter - Source English {@link DraftLetterVersion}.
 * @param target - Target language code, English name, and native label.
 * @returns Validated translated {@link DraftLetterVersion}.
 */
export async function translateDraftLetter(
  englishLetter: DraftLetterVersion,
  target: { code: string; label: string; nativeLabel: string }
): Promise<DraftLetterVersion> {
  logFunctionCall('draft_generator.translateDraftLetter', {
    code: target.code,
    label: target.label,
    paragraphCount: englishLetter.body.length,
  });

  const response = await fetch(CONFIG.api.translateLetterEndpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      targetLanguageCode: target.code,
      targetLanguageLabel: target.label,
      targetNativeLabel: target.nativeLabel,
      englishLetter,
    }),
  });

  const payload = (await response.json().catch(() => ({}))) as {
    letter?: DraftLetterVersion;
    durationMs?: number;
    error?: string;
  };

  if (!response.ok || !payload.letter) {
    const message = payload.error || `Letter translation failed (HTTP ${response.status}).`;
    logInfo('draft_generator.translateDraftLetter', 'error', { code: target.code, message });
    throw new Error(message);
  }

  logInfo('draft_generator.translateDraftLetter', 'success', {
    code: target.code,
    durationMs: payload.durationMs,
  });

  return {
    language_code: payload.letter.language_code || target.code,
    language_label: payload.letter.language_label || target.nativeLabel,
    to: (payload.letter.to || '').trim(),
    subject: (payload.letter.subject || '').trim(),
    body: Array.isArray(payload.letter.body)
      ? payload.letter.body.map((p) => p.trim()).filter(Boolean)
      : [],
  };
}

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
