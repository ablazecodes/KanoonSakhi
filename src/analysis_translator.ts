/**
 * @file src/analysis_translator.ts
 * @description Client Helper for Fast On-Demand Legal Analysis Result Translation.
 *
 * Translates generated {@link LegalAnalysis} results (`title`, `heard_statement`,
 * `plain_language_summary`, `applicable_law_mapping[].relevance`,
 * `evidence_checklist[].label`, `escalation_path`, `incident_log`, and the
 * vernacular `formal_draft_letter`) whenever the user switches language on the
 * Results screen. Calls the dedicated fast endpoint `POST /api/translate-result`
 * powered by `CONFIG.models.translationModel` (`gemini-3.5-flash-lite`) with
 * thinking disabled (`thinking_level: "minimal"`).
 *
 * Use Cases:
 * - Translating a Hindi-generated action plan instantly to English, Marathi,
 *   Odia, Kannada, Tamil, or any of the 88 supported languages.
 * - Preserving the user's checked/unchecked `evidence_checklist` state across
 *   all cached language variants (`analysisByLang`).
 * - Logging API errors loudly via `console.error` + `INFO` log without masking
 *   upstream failures.
 */

import { CONFIG } from './config';
import { logFunctionCall, logInfo } from './logger';
import type { LegalAnalysis, SelectedLanguage } from './types';

/**
 * Applies the canonical `evidence_checklist` checkbox map onto a
 * {@link LegalAnalysis} snapshot so user-checked items always stay synced
 * across cached language tabs.
 *
 * @param analysis - Analysis snapshot in any language.
 * @param checkedMap - Map of `checklistItem.id -> boolean`.
 * @returns New {@link LegalAnalysis} object with preserved checkbox states.
 */
export function applyChecklistState(
  analysis: LegalAnalysis,
  checkedMap: Record<string, boolean>
): LegalAnalysis {
  if (!analysis.evidence_checklist?.length) return analysis;
  return {
    ...analysis,
    evidence_checklist: analysis.evidence_checklist.map((item) => ({
      ...item,
      checked: Object.prototype.hasOwnProperty.call(checkedMap, item.id)
        ? checkedMap[item.id]
        : item.checked,
    })),
  };
}

/**
 * Requests a fast translated copy of `sourceAnalysis` in `targetLanguage` via
 * `POST /api/translate-result`.
 *
 * @param sourceAnalysis - Original generated {@link LegalAnalysis} snapshot.
 * @param targetLanguage - Target language selected in the header.
 * @returns Translated {@link LegalAnalysis} matching the original structure.
 * @throws Error if the translation API request fails or returns invalid data.
 */
export async function translateAnalysisResult(
  sourceAnalysis: LegalAnalysis,
  targetLanguage: SelectedLanguage
): Promise<LegalAnalysis> {
  const code = targetLanguage.code.trim().toLowerCase();
  const label = targetLanguage.label || code;
  const nativeLabel = targetLanguage.nativeLabel || label;

  logFunctionCall('analysis_translator.translateAnalysisResult', {
    targetCode: code,
    targetLabel: label,
    endpoint: CONFIG.api.translateResultEndpoint,
  });

  const response = await fetch(CONFIG.api.translateResultEndpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      targetLanguageCode: code,
      targetLanguageLabel: label,
      targetNativeLabel: nativeLabel,
      sourceAnalysis,
    }),
  });

  const data = (await response.json().catch(() => ({}))) as {
    analysis?: LegalAnalysis;
    model?: string;
    durationMs?: number;
    error?: string;
  };

  if (!response.ok || !data?.analysis || typeof data.analysis !== 'object') {
    const message =
      data?.error ||
      `Could not translate legal action plan to ${label} (HTTP ${response.status}).`;
    console.error(
      `[ERROR][KanoonSakhi] Result translation failed for ${label} (${code}):`,
      message
    );
    logInfo('analysis_translator.translateAnalysisResult', 'translation_error', {
      code,
      label,
      status: response.status,
      error: message,
    });
    throw new Error(message);
  }

  logInfo('analysis_translator.translateAnalysisResult', 'translation_success', {
    code,
    label,
    model: data.model,
    durationMs: data.durationMs,
  });

  return data.analysis;
}
