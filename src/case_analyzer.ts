/**
 * @file src/case_analyzer.ts
 * @description One-Shot Multimodal Legal Case Analyzer (Server-Side).
 *
 * Orchestrates KanoonSakhi's core AI pipeline:
 * 1. Loads all grounded Markdown legal documents from `src/knowledge/`.
 * 2. Accepts a single multimodal request combining browser-recorded audio blob,
 *    WhatsApp screenshot / notice image / PDF, typed text, user's detected
 *    Indian state/location, and selected output language.
 * 3. Calls `gemini_client.generateStructuredMultimodalJson` on the centrally
 *    configured model (`CONFIG.models.primary`) with a strict JSON schema.
 * 4. Returns a validated, zero-hallucination {@link LegalAnalysis} object.
 *
 * Use Cases:
 * - Voice-only intake in any of 88 languages (no separate STT round-trip).
 * - Screenshot/notice/PDF-only intake (no separate OCR library).
 * - Combined voice + screenshot + text intake for high-accuracy incident logs.
 * - Distress detection flagging harassment, intimidation, or safety threats.
 */

import { CONFIG, getLanguageConfigByCode } from './config.ts';
import {
  generateStructuredMultimodalJson,
  type GeminiInputBlock,
} from './gemini_client.ts';
import { loadKnowledgeBase } from './knowledge_base.ts';
import { logFunctionCall, logInfo } from './logger.ts';
import type { AnalyzeCaseRequest, LegalAnalysis } from './types.ts';

/**
 * Strict JSON Schema enforcing the KanoonSakhi grounded legal analysis shape.
 */
export const LEGAL_ANALYSIS_SCHEMA: Record<string, unknown> = {
  type: 'object',
  properties: {
    title: {
      type: 'string',
      description: 'Concise action plan heading, e.g. Your Legal Action Plan.',
    },
    detected_language: {
      type: 'string',
      description: 'Detected language from audio or text (e.g., Hinglish, Hindi, Marathi, Tamil, English).',
    },
    heard_statement: {
      type: 'string',
      description:
        'Accurate verbatim or concise summary of what the speaker said in the voice note or wrote in the text box, or a 1-sentence summary of the uploaded evidence if no speech/text was provided.',
    },
    distress_detected: {
      type: 'boolean',
      description:
        'True if harassment, late-night intimidation, threats, retaliation, coercion, stalking, unsafe conditions, or physical danger is indicated.',
    },
    distress_reason: {
      type: 'string',
      description:
        'One calm, concise sentence written in the user selected language explaining why emergency helpline support is displayed when distress_detected is true.',
    },
    plain_language_summary: {
      type: 'array',
      items: { type: 'string' },
      description:
        '3 to 4 crisp plain-language rights bullets written strictly in the user selected language, grounded strictly in the provided knowledge base.',
    },
    applicable_law_mapping: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          act: {
            type: 'string',
            description: 'Exact act name from the grounded knowledge base only (keep official Act title accurate).',
          },
          relevance: {
            type: 'string',
            description: 'Plain-language reason this law applies written in the user selected language, based strictly on the provided documents.',
          },
          citation_label: {
            type: 'string',
            description: 'Short pill label citing only facts present in the knowledge base (do NOT invent section numbers).',
          },
        },
        required: ['act', 'relevance', 'citation_label'],
      },
      description: '2 to 4 grounded law mappings relevant to the user case.',
    },
    evidence_checklist: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          label: {
            type: 'string',
            description: 'Actionable evidence item written strictly in the user selected language.',
          },
          checked: {
            type: 'boolean',
            description: 'True only if the user already provided this item in the current intake.',
          },
        },
        required: ['id', 'label', 'checked'],
      },
      description: '4 specific evidence items to preserve before escalating, written in the user selected language.',
    },
    escalation_path: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          step: { type: 'integer' },
          title: {
            type: 'string',
            description: 'Step heading written strictly in the user selected language.',
          },
          description: {
            type: 'string',
            description: 'Practical action description written strictly in the user selected language.',
          },
        },
        required: ['step', 'title', 'description'],
      },
      description: 'Ordered 3-step escalation path written in the user selected language, tailored to formal vs <10 employees/gig sector.',
    },
    incident_log: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          date_time: {
            type: 'string',
            description: 'Date/time extracted from voice/text/screenshot or concise label written in the user selected language.',
          },
          event: {
            type: 'string',
            description: 'Clear factual event description written strictly in the user selected language.',
          },
          source: {
            type: 'string',
            description: 'Short evidence source label written in the user selected language (e.g. WhatsApp, voice note, app log, notice PDF).',
          },
          source_variant: {
            type: 'string',
            enum: ['verified', 'primary'],
          },
        },
        required: ['date_time', 'event', 'source', 'source_variant'],
      },
      description: '3 to 5 chronological incident entries written in the user selected language.',
    },
    formal_draft_letter: {
      type: 'object',
      properties: {
        english: {
          type: 'object',
          properties: {
            language_code: { type: 'string' },
            language_label: { type: 'string' },
            to: { type: 'string' },
            subject: { type: 'string' },
            body: { type: 'array', items: { type: 'string' } },
          },
          required: ['to', 'subject', 'body'],
        },
        vernacular: {
          type: 'object',
          properties: {
            language_code: { type: 'string' },
            language_label: { type: 'string' },
            to: { type: 'string' },
            subject: { type: 'string' },
            body: { type: 'array', items: { type: 'string' } },
          },
          required: ['language_code', 'language_label', 'to', 'subject', 'body'],
        },
      },
      required: ['english', 'vernacular'],
    },
  },
  required: [
    'title',
    'detected_language',
    'heard_statement',
    'distress_detected',
    'plain_language_summary',
    'applicable_law_mapping',
    'evidence_checklist',
    'escalation_path',
    'incident_log',
    'formal_draft_letter',
  ],
};

/**
 * Strips any codec suffix from a MIME type string and normalizes common aliases.
 *
 * @param rawMime - Raw MIME header such as `'audio/webm;codecs=opus'` or `'image/jpg'`.
 * @returns Normalized base MIME string (e.g., `'audio/webm'`, `'image/jpeg'`).
 */
export function normalizeMimeType(rawMime: string): string {
  logFunctionCall('case_analyzer.normalizeMimeType', { rawMime });
  const clean = (rawMime || '').split(';')[0].trim().toLowerCase();
  if (clean === 'image/jpg') return 'image/jpeg';
  if (clean === 'audio/mp3') return 'audio/mpeg';
  return clean;
}

/**
 * Builds the strict grounding system instruction combining KanoonSakhi safety
 * rules, zero-hallucination constraints, and the loaded Markdown knowledge base.
 *
 * @param knowledgeContext - Concatenated Markdown content from `src/knowledge/`.
 * @param targetLanguageLabel - Selected display language name (e.g., `'Marathi'`, `'Hindi'`, `'English'`).
 * @param stateName - Detected Indian state/UT name from geolocation gate.
 * @returns Complete system instruction string passed to Gemini.
 */
export function buildGroundedSystemInstruction(
  knowledgeContext: string,
  targetLanguageLabel: string,
  stateName: string
): string {
  logFunctionCall('case_analyzer.buildGroundedSystemInstruction', {
    knowledgeLength: knowledgeContext.length,
    targetLanguageLabel,
    stateName,
  });

  return [
    `You are ${CONFIG.app.name}, a calm, trustworthy, vernacular AI co-pilot for workplace legal rights for Indian women in the formal and gig/platform sectors.`,
    `IMPORTANT DISCLAIMER: You provide AI-assisted legal information, not formal legal representation.`,
    `STRICT ZERO-HALLUCINATION RULE: Ground every single legal statement, timeline, threshold, and citation STRICTLY in the GROUNDED SOURCE DOCUMENTS provided below. Do NOT invent section numbers, case citations, statutory penalties, or legal rules that are not explicitly written inside those documents.`,
    `LOCATION CONTEXT: The user is located in ${stateName || 'India'}. Tailor escalation guidance practically (e.g., Local Committee / District Officer for <10 employees, gig/platform, or complaints against the owner; Labour Commissioner for wage/final-settlement claims).`,
    `STRICT LANGUAGE RULE: Write EVERY SINGLE user-facing field in ${targetLanguageLabel} in its native script — including \`title\`, \`heard_statement\`, \`distress_reason\`, EVERY item in \`plain_language_summary\`, \`applicable_law_mapping[].relevance\`, EVERY \`evidence_checklist[].label\`, EVERY \`escalation_path[].title\` and \`escalation_path[].description\`, and EVERY \`incident_log[].date_time\`, \`incident_log[].event\`, and \`incident_log[].source\`. Do NOT leave English sentences in those fields when ${targetLanguageLabel} is non-English. Write \`formal_draft_letter.english\` in clear formal English. Write \`formal_draft_letter.vernacular\` in ${targetLanguageLabel === 'English' ? 'Hindi (हिन्दी) in Devanagari script' : `${targetLanguageLabel} in its native script`}. Keep phone numbers (112, 181, 14490, 15100, 1930), URLs, emails, monetary amounts, and official Indian Act names accurate.`,
    `SAFETY GUARDRAIL: Set \`distress_detected\` to true whenever the voice note, typed statement, or uploaded screenshot/PDF mentions sexual harassment, late-night intimidating messages, threats, coercion, retaliation, shift-cutting threats, stalking, violence, or unsafe conditions.`,
    `MULTIMODAL EXTRACTION: If an audio blob is attached, listen directly and accurately capture what was said in \`heard_statement\` and extract events/amounts/dates into \`incident_log\`. If an image or PDF is attached, extract visible dates, messages, names, amounts, threats, or notices directly into \`incident_log\`.`,
    `VERIFIED HELPLINES & LEGAL AID: Emergency Response ${CONFIG.helplines[0].phone}, Women Helpline ${CONFIG.helplines[1].phone}, NCW 24×7 ${CONFIG.helplines[2].phone} (complaintcell-ncw@nic.in), NALSA Free Legal Aid 15100 (nalsa.gov.in — free for every woman in India under Section 12 of the Legal Services Authorities Act, 1987), Cyber Crime 1930.`,
    '',
    'GROUNDED SOURCE DOCUMENTS:',
    knowledgeContext,
  ].join('\n');
}

/**
 * Validates and assembles the multimodal `GeminiInputBlock[]` array from an
 * incoming {@link AnalyzeCaseRequest}.
 *
 * @param reqBody - Raw request payload sent by the client.
 * @returns Array of typed input blocks ready for the Interactions API.
 * @throws Error if no input modality is present or an unsupported MIME type is sent.
 */
export function buildMultimodalInputBlocks(reqBody: AnalyzeCaseRequest): GeminiInputBlock[] {
  logFunctionCall('case_analyzer.buildMultimodalInputBlocks', {
    hasTranscript: Boolean(reqBody.transcript?.trim()),
    hasAudio: Boolean(reqBody.audio?.base64Data),
    hasEvidence: Boolean(reqBody.evidence?.base64Data),
    language: reqBody.language,
    locationState: reqBody.location?.state,
  });

  const blocks: GeminiInputBlock[] = [];
  const cleanTranscript = (reqBody.transcript || '').trim();
  const hasAudio = Boolean(reqBody.audio?.base64Data);
  const hasEvidence = Boolean(reqBody.evidence?.base64Data);

  if (!cleanTranscript && !hasAudio && !hasEvidence) {
    throw new Error(
      'Please record a voice note, type your situation, or upload evidence before analyzing.'
    );
  }

  if (hasAudio && reqBody.audio) {
    const audioMime = normalizeMimeType(reqBody.audio.mimeType);
    const allowedAudio = (CONFIG.media.allowedAudioMimeTypes as readonly string[]).map(
      normalizeMimeType
    );
    if (!allowedAudio.includes(audioMime)) {
      throw new Error(`Unsupported audio format: ${reqBody.audio.mimeType}`);
    }
    blocks.push({
      type: 'audio',
      mime_type: audioMime,
      data: reqBody.audio.base64Data,
    });
  }

  if (hasEvidence && reqBody.evidence) {
    const evidenceMime = normalizeMimeType(reqBody.evidence.mimeType);
    const allowedImages = (CONFIG.media.allowedImageMimeTypes as readonly string[]).map(
      normalizeMimeType
    );
    const allowedDocs = (CONFIG.media.allowedDocumentMimeTypes as readonly string[]).map(
      normalizeMimeType
    );

    if (allowedImages.includes(evidenceMime)) {
      blocks.push({
        type: 'image',
        mime_type: evidenceMime,
        data: reqBody.evidence.base64Data,
      });
    } else if (allowedDocs.includes(evidenceMime)) {
      blocks.push({
        type: 'document',
        mime_type: 'application/pdf',
        data: reqBody.evidence.base64Data,
      });
    } else {
      throw new Error(
        `Unsupported evidence file type: ${reqBody.evidence.mimeType}. Upload PNG, JPG, WEBP, or PDF.`
      );
    }
  }

  const langInfo = getLanguageConfigByCode(reqBody.language?.code || 'en');
  const promptLines: string[] = [
    `MANDATORY OUTPUT LANGUAGE for ALL user-facing JSON fields (title, heard_statement, distress_reason, plain_language_summary, applicable_law_mapping.relevance, evidence_checklist.label, escalation_path.title/description, incident_log.date_time/event/source): ${langInfo.label} (${langInfo.code}).`,
    `Keep \`formal_draft_letter\` bilingual: \`english\` in formal English and \`vernacular\` in ${
      langInfo.code === 'en' ? 'Hindi (hi)' : `${langInfo.label} (${langInfo.code})`
    }.`,
  ];

  if (reqBody.location?.state) {
    promptLines.push(`User detected Indian state/region: ${reqBody.location.state}.`);
  }

  if (cleanTranscript) {
    promptLines.push(`User typed / sample statement:\n"""\n${cleanTranscript}\n"""`);
  } else if (hasAudio) {
    promptLines.push(
      'Listen to the attached audio recording carefully to understand the workplace situation, language, dates, amounts, and any harassment or retaliation threats.'
    );
  }

  if (hasEvidence && reqBody.evidence) {
    promptLines.push(
      `Attached evidence file name: ${reqBody.evidence.name}. Extract any visible messages, dates, amounts, or notices directly into the incident_log and evidence_checklist.`
    );
  }

  promptLines.push('Return strictly valid JSON matching the provided schema.');

  blocks.push({
    type: 'text',
    text: promptLines.join('\n\n'),
  });

  return blocks;
}

/**
 * Executes the end-to-end grounded multimodal case analysis pipeline.
 *
 * @param reqBody - One-shot intake payload containing audio, evidence, text, language, and location.
 * @returns Structured {@link LegalAnalysis} grounded strictly in `src/knowledge/*.md`.
 */
export async function analyzeWorkplaceCase(
  reqBody: AnalyzeCaseRequest
): Promise<LegalAnalysis> {
  logFunctionCall('case_analyzer.analyzeWorkplaceCase', {
    language: reqBody.language,
    locationState: reqBody.location?.state,
    hasAudio: Boolean(reqBody.audio?.base64Data),
    hasEvidence: Boolean(reqBody.evidence?.base64Data),
    transcriptLength: reqBody.transcript?.length || 0,
  });

  const kb = loadKnowledgeBase();
  const langInfo = getLanguageConfigByCode(reqBody.language?.code || 'en');
  const systemInstruction = buildGroundedSystemInstruction(
    kb.combinedContext,
    langInfo.label,
    reqBody.location?.state || 'India'
  );
  const inputBlocks = buildMultimodalInputBlocks(reqBody);

  const analysis = await generateStructuredMultimodalJson<LegalAnalysis>({
    systemInstruction,
    inputBlocks,
    responseSchema: LEGAL_ANALYSIS_SCHEMA,
  });

  logInfo('case_analyzer.analyzeWorkplaceCase', 'analysis_complete', {
    title: analysis.title,
    detected_language: analysis.detected_language,
    distress_detected: analysis.distress_detected,
    lawCount: analysis.applicable_law_mapping?.length || 0,
    incidentCount: analysis.incident_log?.length || 0,
    groundedSources: kb.sourceList,
  });

  return analysis;
}
