/**
 * @file src/types.ts
 * @description Shared TypeScript Data Contracts for KanoonSakhi.
 *
 * Defines every interface exchanged between browser feature modules, UI views,
 * server orchestration modules, and the grounded Gemini structured JSON output.
 *
 * Use Cases:
 * - Strong compile-time typing across one-shot multimodal intake (`audio`,
 *   `evidence`, `transcript`, `location`, `language`).
 * - Exact contract alignment for the structured legal analysis schema:
 *   `plain_language_summary`, `applicable_law_mapping`, `evidence_checklist`,
 *   `escalation_path`, `incident_log`, and `formal_draft_letter`.
 * - Shared typing for the mandatory location gate and regional language mapping.
 */

export type PrimaryLangCode = 'en' | 'hi' | 'mr';

/**
 * Currently selected interface and output language.
 */
export interface SelectedLanguage {
  code: string;
  label: string;
  nativeLabel?: string;
}

/**
 * Geolocation state resolved at the mandatory first-screen gate.
 */
export interface LocationContext {
  /** GPS coordinates, or `null` when the state was picked manually. */
  latitude: number | null;
  longitude: number | null;
  state: string;
  recommendedLangCode: string;
  recommendedLangLabel: string;
  recommendedNativeLabel: string;
  detectedAt: string;
}

/**
 * Recorded voice blob packaged for one-shot multimodal Gemini analysis.
 */
export interface RecordedAudioPayload {
  mimeType: string;
  base64Data: string;
  byteSize: number;
  durationSeconds: number;
}

/**
 * Validated screenshot, notice image, or PDF evidence file for upload.
 */
export interface EvidenceFile {
  name: string;
  size: number;
  mimeType: string;
  base64Data: string;
  previewUrl: string | null;
}

/**
 * Single grounded law mapping item referencing strictly loaded knowledge files.
 */
export interface ApplicableLawMapping {
  act: string;
  relevance: string;
  citation_label: string;
}

/**
 * Actionable evidence item tracked interactively in the checklist card.
 */
export interface EvidenceChecklistItem {
  id: string;
  label: string;
  checked: boolean;
}

/**
 * Single ordered escalation step inside the Escalation Path card.
 */
export interface EscalationStep {
  step: number;
  title: string;
  description: string;
}

/**
 * Single timestamped entry inside the Incident Log table.
 */
export interface IncidentLogEntry {
  date_time: string;
  event: string;
  source: string;
  source_variant: 'verified' | 'primary';
}

/**
 * Single language version of the formal complaint or notice letter.
 */
export interface DraftLetterVersion {
  language_code?: string;
  language_label?: string;
  to: string;
  subject: string;
  body: string[];
}

/**
 * Strict structured JSON contract returned by `POST /api/analyze`.
 */
export interface LegalAnalysis {
  title: string;
  detected_language: string;
  heard_statement: string;
  distress_detected: boolean;
  distress_reason?: string;
  plain_language_summary: string[];
  applicable_law_mapping: ApplicableLawMapping[];
  evidence_checklist: EvidenceChecklistItem[];
  escalation_path: EscalationStep[];
  incident_log: IncidentLogEntry[];
  formal_draft_letter: {
    english: DraftLetterVersion;
    vernacular: DraftLetterVersion;
  };
}

/**
 * Incoming request body expected by `POST /api/analyze`.
 */
export interface AnalyzeCaseRequest {
  transcript?: string;
  audio?: {
    mimeType: string;
    base64Data: string;
    durationSeconds?: number;
  } | null;
  evidence?: {
    name: string;
    mimeType: string;
    base64Data: string;
  } | null;
  language: SelectedLanguage;
  location?: LocationContext | null;
}
