/**
 * @file src/safety_guardrails.ts
 * @description Safety Guardrails, Distress Detector & Helpline Registry.
 *
 * Provides KanoonSakhi's client-side safety layer using centralized settings
 * from `CONFIG`:
 * 1. Persistent non-representation legal disclaimer strings (`EN`, `HI`, `MR`).
 * 2. Instant keyword-based distress screening to surface emergency helplines
 *    before the server analysis even runs.
 * 3. Single accessor for verified Indian emergency helplines (`112`, `181`, `NCW`).
 *
 * Use Cases:
 * - Screening typed statements and quick example prompts for harassment,
 *   retaliation, threats, or unsafe workplace keywords.
 * - Rendering the persistent inline legal disclaimer across header and exports.
 * - Supplying tap-to-call helpline buttons inside `DistressBanner`.
 */

import { CONFIG, type HelplineConfig } from './config';
import { logFunctionCall } from './logger';

/**
 * Checks whether a user statement contains distress, harassment, retaliation,
 * or immediate safety risk keywords defined in `CONFIG.distressKeywords`.
 *
 * @param text - User narrative or sample prompt string.
 * @returns `true` when urgent safety support helplines should be displayed.
 */
export function detectDistressSignals(text: string): boolean {
  logFunctionCall('safety_guardrails.detectDistressSignals', {
    textLength: text?.length || 0,
  });
  if (!text || !text.trim()) return false;
  const lower = text.toLowerCase().normalize('NFC');
  return CONFIG.distressKeywords.some((raw) => {
    const keyword = raw.toLowerCase().normalize('NFC');
    // Latin keywords must start a word, so "rapist" does not match "therapist".
    return /^[a-z]/.test(keyword)
      ? new RegExp(`(?:^|[^a-z])${keyword}`).test(lower)
      : lower.includes(keyword);
  });
}

/**
 * Returns the localized inline safety disclaimer confirming KanoonSakhi provides
 * AI-assisted legal information rather than formal legal representation.
 *
 * @param langCode - Active UI language code (`'en'`, `'hi'`, `'mr'`, etc.).
 * @returns Localized disclaimer text.
 */
export function getSafetyDisclaimer(langCode: string): string {
  logFunctionCall('safety_guardrails.getSafetyDisclaimer', { langCode });
  if (langCode === 'hi') return CONFIG.app.disclaimerHi;
  if (langCode === 'mr') return CONFIG.app.disclaimerMr;
  return CONFIG.app.disclaimerEn;
}

/**
 * Returns the centralized list of verified Indian emergency helplines.
 *
 * @returns Readonly array of {@link HelplineConfig} records.
 */
export function getEmergencyHelplines(): readonly HelplineConfig[] {
  logFunctionCall('safety_guardrails.getEmergencyHelplines', {});
  return CONFIG.helplines;
}
