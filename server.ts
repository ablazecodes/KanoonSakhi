/**
 * @file server.ts
 * @description KanoonSakhi Full-Stack Express Server Entry Point.
 *
 * Hosts the one-shot multimodal legal analysis API (`POST /api/analyze`), a
 * health/knowledge-base diagnostic route (`GET /api/health`), and serves the
 * Vite dev middleware in development or static `dist/` assets in production.
 *
 * Use Cases:
 * - Receiving browser audio blobs, WhatsApp screenshots/PDFs, typed text,
 *   selected language, and reverse-geocoded Indian state in one request.
 * - Pre-warming and verifying the local Markdown knowledge base on boot.
 * - Emitting structured `INFO` logs for every route invocation with inline
 *   binary/base64 data automatically stripped.
 */

import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { analyzeWorkplaceCase } from './src/case_analyzer.ts';
import { CONFIG } from './src/config.ts';
import {
  formatGeminiError,
  generateStructuredMultimodalJson,
} from './src/gemini_client.ts';
import { loadKnowledgeBase } from './src/knowledge_base.ts';
import { logFunctionCall, logInfo } from './src/logger.ts';
import type { AnalyzeCaseRequest, DraftLetterVersion, LegalAnalysis } from './src/types.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT) || 3000;

const app = express();
app.use(express.json({ limit: CONFIG.api.maxJsonBodySize }));

/**
 * Health check route returning knowledge base status and active model config
 * (never returns API keys or secrets).
 */
app.get(CONFIG.api.healthEndpoint, (_req: Request, res: Response) => {
  logFunctionCall('server.GET_health', {});
  try {
    const kb = loadKnowledgeBase();
    const payload = {
      status: 'ok',
      app: CONFIG.app.name,
      primaryModel: CONFIG.models.primary,
      knowledgeBaseFiles: kb.sourceList,
      hasGeminiApiKey: Boolean(process.env.GEMINI_API_KEY),
    };
    logInfo('server.GET_health', 'response', payload);
    res.json(payload);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Health check failed.';
    res.status(500).json({ status: 'error', error: message });
  }
});

/**
 * One-shot multimodal legal analysis endpoint.
 * Sends recorded audio blob, evidence image/PDF, text statement, language, and
 * location context directly to Gemini grounded on `src/knowledge/*.md`.
 */
app.post(CONFIG.api.analyzeEndpoint, async (req: Request, res: Response) => {
  logFunctionCall('server.POST_analyze', { body: req.body });

  try {
    if (!process.env.GEMINI_API_KEY) {
      res.status(500).json({
        error: 'API key is not configured. Please check Settings > Secrets.',
      });
      return;
    }

    const requestBody = (req.body ?? {}) as AnalyzeCaseRequest;
    const analysis = await analyzeWorkplaceCase(requestBody);
    res.json(analysis);
  } catch (err) {
    const formatted = formatGeminiError(err);
    logInfo('server.POST_analyze', 'error', formatted);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

/**
 * In-memory server cache storing merged flat translated UI key-value pairs
 * (`Record<UiStringKey, string>`) keyed by target language code.
 */
const uiTranslationCache = new Map<string, Record<string, string>>();

/**
 * Translates an ordered array of UI strings into any of the 88 languages
 * using the fast `CONFIG.models.translationModel` (`gemini-3.5-flash-lite`)
 * with `thinking_level: "minimal"` (no thinking on flash-lite).
 *
 * Accepts either:
 * - Fast batch payload: `{ targetLanguageCode, targetLanguageLabel, batch, keys, values }`
 * - Backward-compatible map payload: `{ targetLanguageCode, targetLanguageLabel, sourceStrings }`
 *
 * Sends only the ordered `string[]` values to Gemini (never asking it to echo
 * back JSON key names), validates the returned array, maps items back to
 * `keys` in exact order, merges into `uiTranslationCache`, and returns
 * `{ translations, values: translatedArray, batch, model, durationMs }`.
 */
app.post(CONFIG.api.translateUiEndpoint, async (req: Request, res: Response) => {
  const { targetLanguageCode, targetLanguageLabel, batch, keys: rawKeys, values: rawValues, sourceStrings } =
    (req.body ?? {}) as {
      targetLanguageCode?: string;
      targetLanguageLabel?: string;
      batch?: 'priority' | 'background' | 'full';
      keys?: string[];
      values?: string[];
      sourceStrings?: Record<string, string>;
    };

  const code = (targetLanguageCode || '').trim().toLowerCase();
  const label = (targetLanguageLabel || code).trim();
  const batchName = batch || 'full';

  let keys: string[] = [];
  let values: string[] = [];

  if (Array.isArray(rawKeys) && Array.isArray(rawValues)) {
    keys = rawKeys;
    values = rawValues;
  } else if (sourceStrings && typeof sourceStrings === 'object') {
    keys = Object.keys(sourceStrings).filter((k) => typeof sourceStrings[k] === 'string');
    values = keys.map((k) => sourceStrings[k]);
  }

  logFunctionCall('server.POST_translate_ui', {
    code,
    label,
    batch: batchName,
    count: values.length,
    model: CONFIG.models.translationModel,
  });

  try {
    if (!code) {
      res.status(400).json({ error: 'Missing targetLanguageCode.' });
      return;
    }
    if (values.length === 0 || keys.length !== values.length) {
      res.status(400).json({ error: 'keys and values must be non-empty arrays of equal length.' });
      return;
    }
    if (keys.some((k) => typeof k !== 'string') || values.some((v) => typeof v !== 'string')) {
      res.status(400).json({ error: 'All keys and values must be strings.' });
      return;
    }

    const existingCache = uiTranslationCache.get(code) || {};
    const allCached = keys.every((key) => Object.prototype.hasOwnProperty.call(existingCache, key));
    if (allCached) {
      const subset: Record<string, string> = {};
      const orderedValues: string[] = [];
      for (const key of keys) {
        subset[key] = existingCache[key];
        orderedValues.push(existingCache[key]);
      }
      logInfo('server.POST_translate_ui', 'cache_hit', {
        code,
        batch: batchName,
        count: keys.length,
      });
      res.json({
        translations: subset,
        values: orderedValues,
        batch: batchName,
        model: CONFIG.models.translationModel,
        cached: true,
        durationMs: 0,
      });
      return;
    }

    if (!process.env.GEMINI_API_KEY) {
      console.error('[ERROR][KanoonSakhi] /api/translate-ui failed: GEMINI_API_KEY is not configured.');
      res.status(500).json({
        error: 'API key is not configured. Please check Settings > Secrets.',
      });
      return;
    }

    // Minimal strict JSON array schema — avoids echoing 128 key names for lower latency.
    const strictArraySchema: Record<string, unknown> = {
      type: 'array',
      items: { type: 'string' },
    };

    const systemInstruction = [
      `Translate the input JSON array of ${values.length} UI strings for ${CONFIG.app.name} (an Indian women's workplace legal rights app) into natural, calm, respectful ${label} (${code}) in its native script.`,
      `RULES:`,
      `1. Return ONLY a JSON array of EXACTLY ${values.length} translated strings in the EXACT same index order (index i matches input index i). Do not add, remove, merge, or split elements.`,
      `2. Keep placeholders like {state} and {language} verbatim.`,
      `3. Keep phone numbers (15100, 14490, 181, 112, 1930), acronyms/proper nouns (KanoonSakhi, NALSA, NCW, DLSA, TLSC, OSC, SHe-Box, Vikaspedia, Section 12, SOS, WhatsApp, SMS, PDF, PNG, JPG, WEBP, POSH, IC, LC, HR, UPI), URLs (nalsa.gov.in, shebox.wcd.gov.in), emails, and advocate names intact.`,
    ].join('\n');

    const startedAt = Date.now();
    const translatedArray = await generateStructuredMultimodalJson<string[]>({
      modelOverride: CONFIG.models.translationModel,
      thinkingLevelOverride: CONFIG.models.translationThinkingLevel,
      systemInstruction,
      inputBlocks: [
        {
          type: 'text',
          text: JSON.stringify(values),
        },
      ],
      responseSchema: strictArraySchema,
    });
    const durationMs = Date.now() - startedAt;

    if (!Array.isArray(translatedArray)) {
      console.error(
        `[ERROR][KanoonSakhi] /api/translate-ui returned non-array for ${label} (${code}, batch=${batchName}):`,
        translatedArray
      );
      res.status(502).json({ error: 'Translation model did not return a JSON string array.' });
      return;
    }

    if (translatedArray.length !== values.length) {
      console.error(
        `[ERROR][KanoonSakhi] /api/translate-ui array length mismatch for ${label} (${code}, batch=${batchName}): expected ${values.length}, received ${translatedArray.length}.`
      );
    }

    const mapped: Record<string, string> = {};
    const normalizedValues: string[] = [];
    for (let i = 0; i < keys.length; i += 1) {
      const candidate = translatedArray[i];
      const finalValue =
        typeof candidate === 'string' && candidate.trim().length > 0 ? candidate : values[i];
      mapped[keys[i]] = finalValue;
      normalizedValues.push(finalValue);
    }

    // Only persist complete, length-matched batches to avoid poisoning the server cache.
    if (translatedArray.length === values.length) {
      uiTranslationCache.set(code, { ...existingCache, ...mapped });
    }

    logInfo('server.POST_translate_ui', 'batch_complete', {
      code,
      label,
      batch: batchName,
      model: CONFIG.models.translationModel,
      count: keys.length,
      returnedCount: translatedArray.length,
      durationMs,
    });

    res.json({
      translations: mapped,
      values: normalizedValues,
      batch: batchName,
      model: CONFIG.models.translationModel,
      cached: false,
      durationMs,
    });
  } catch (err) {
    const formatted = formatGeminiError(err);
    console.error(`[ERROR][KanoonSakhi] /api/translate-ui (${batchName}) failed:`, formatted);
    logInfo('server.POST_translate_ui', 'error', { code, label, batch: batchName, ...formatted });
    res.status(formatted.status).json({ error: formatted.message });
  }
});

/**
 * Fast translation endpoint for generated {@link LegalAnalysis} results.
 * Packs all translatable fields (`title`, `heard_statement`, `distress_reason`,
 * `plain_language_summary`, `applicable_law_mapping[].relevance`,
 * `evidence_checklist[].label`, `escalation_path[].title/description`,
 * `incident_log[].event/source`, and the vernacular `formal_draft_letter`
 * when target language is non-English) into an ordered `string[]` and routes
 * directly to `CONFIG.models.translationModel` (`gemini-3.5-flash-lite`) with
 * `thinking_level: "minimal"` (no thinking on flash-lite).
 *
 * Preserves IDs, `checked` states, step numbers, `date_time`, amounts, phone
 * numbers, URLs, emails, act names, and `formal_draft_letter.english`.
 */
app.post(CONFIG.api.translateResultEndpoint, async (req: Request, res: Response) => {
  const { targetLanguageCode, targetLanguageLabel, targetNativeLabel, sourceAnalysis } = (req.body ??
    {}) as {
    targetLanguageCode?: string;
    targetLanguageLabel?: string;
    targetNativeLabel?: string;
    sourceAnalysis?: LegalAnalysis;
  };

  const code = (targetLanguageCode || '').trim().toLowerCase();
  const label = (targetLanguageLabel || code).trim();
  const nativeLabel = (targetNativeLabel || label).trim();

  logFunctionCall('server.POST_translate_result', {
    code,
    label,
    model: CONFIG.models.translationModel,
    hasSourceAnalysis: Boolean(sourceAnalysis),
  });

  try {
    if (!code || !sourceAnalysis || typeof sourceAnalysis !== 'object') {
      res.status(400).json({ error: 'Missing targetLanguageCode or sourceAnalysis.' });
      return;
    }

    if (!process.env.GEMINI_API_KEY) {
      console.error(
        '[ERROR][KanoonSakhi] /api/translate-result failed: GEMINI_API_KEY is not configured.'
      );
      res.status(500).json({
        error: 'API key is not configured. Please check Settings > Secrets.',
      });
      return;
    }

    const values: string[] = [];
    const push = (text: string): number => {
      const idx = values.length;
      values.push(text);
      return idx;
    };

    const titleIdx = push(sourceAnalysis.title || 'Your Legal Action Plan');
    const heardIdx = push(sourceAnalysis.heard_statement || '');
    const distressReasonIdx =
      sourceAnalysis.distress_reason && sourceAnalysis.distress_reason.trim()
        ? push(sourceAnalysis.distress_reason)
        : -1;

    const summaryIdxs = (sourceAnalysis.plain_language_summary || []).map((item) => push(item));
    const lawRelevanceIdxs = (sourceAnalysis.applicable_law_mapping || []).map((law) =>
      push(law.relevance || '')
    );
    const checklistIdxs = (sourceAnalysis.evidence_checklist || []).map((item) =>
      push(item.label || '')
    );
    const escalationIdxs = (sourceAnalysis.escalation_path || []).map((step) => ({
      titleIdx: push(step.title || ''),
      descriptionIdx: push(step.description || ''),
    }));
    const incidentIdxs = (sourceAnalysis.incident_log || []).map((row) => ({
      dateTimeIdx: push(row.date_time || ''),
      eventIdx: push(row.event || ''),
      sourceIdx: push(row.source || ''),
    }));

    // Translate the vernacular draft letter from the clean English letter when target !== 'en'.
    const shouldTranslateVernacularDraft =
      code !== 'en' && Boolean(sourceAnalysis.formal_draft_letter?.english);
    let draftToIdx = -1;
    let draftSubjectIdx = -1;
    let draftBodyIdxs: number[] = [];

    if (shouldTranslateVernacularDraft) {
      const baseDraft = sourceAnalysis.formal_draft_letter.english;
      draftToIdx = push(baseDraft.to || '');
      draftSubjectIdx = push(baseDraft.subject || '');
      draftBodyIdxs = (baseDraft.body || []).map((paragraph) => push(paragraph));
    }

    const strictArraySchema: Record<string, unknown> = {
      type: 'array',
      items: { type: 'string' },
    };

    const systemInstruction = [
      `Translate the input JSON array of ${values.length} legal action-plan strings for ${CONFIG.app.name} into clear, calm, accurate ${label} (${code}) in its native script.`,
      `STRICT RULES:`,
      `1. Return ONLY a JSON array of EXACTLY ${values.length} strings in the EXACT same index order (index i corresponds to input index i). Never add, remove, merge, or split elements.`,
      `2. Keep ALL dates, times, monetary amounts (₹ / Rs.), phone numbers (112, 181, 14490, 15100, 1930), emails, URLs (shebox.wcd.gov.in, nalsa.gov.in), section numbers, and Indian Act names (e.g., POSH Act, 2013; Code on Wages, 2019; Maternity Benefit Act, 1961) EXACTLY accurate.`,
      `3. Keep proper nouns/acronyms (IC, LC, HR, NCW, NALSA, DLSA, TLSC, OSC, SHe-Box, WhatsApp, UPI, PDF) recognizable and intact.`,
      `4. If an input string is empty (""), return "" at that exact index.`,
    ].join('\n');

    const startedAt = Date.now();
    const translatedArray = await generateStructuredMultimodalJson<string[]>({
      modelOverride: CONFIG.models.translationModel,
      thinkingLevelOverride: CONFIG.models.translationThinkingLevel,
      systemInstruction,
      inputBlocks: [{ type: 'text', text: JSON.stringify(values) }],
      responseSchema: strictArraySchema,
    });
    const durationMs = Date.now() - startedAt;

    if (!Array.isArray(translatedArray)) {
      console.error(
        `[ERROR][KanoonSakhi] /api/translate-result returned non-array for ${label} (${code}):`,
        translatedArray
      );
      res.status(502).json({ error: 'Translation model did not return a JSON string array.' });
      return;
    }

    if (translatedArray.length !== values.length) {
      console.error(
        `[ERROR][KanoonSakhi] /api/translate-result length mismatch for ${label} (${code}): expected ${values.length}, got ${translatedArray.length}.`
      );
    }

    const pick = (idx: number): string => {
      if (idx < 0) return '';
      const raw = translatedArray[idx];
      if (typeof raw === 'string' && raw.length > 0) return raw;
      return values[idx];
    };

    const englishLetter = sourceAnalysis.formal_draft_letter?.english || {
      to: '',
      subject: '',
      body: [],
    };
    const existingVernacular = sourceAnalysis.formal_draft_letter?.vernacular || englishLetter;

    const translatedAnalysis: LegalAnalysis = {
      ...sourceAnalysis,
      title: pick(titleIdx),
      heard_statement: pick(heardIdx),
      distress_reason: distressReasonIdx >= 0 ? pick(distressReasonIdx) : sourceAnalysis.distress_reason,
      plain_language_summary: summaryIdxs.map((idx) => pick(idx)),
      applicable_law_mapping: (sourceAnalysis.applicable_law_mapping || []).map((law, i) => ({
        ...law,
        relevance: pick(lawRelevanceIdxs[i]),
      })),
      evidence_checklist: (sourceAnalysis.evidence_checklist || []).map((item, i) => ({
        ...item,
        label: pick(checklistIdxs[i]),
      })),
      escalation_path: (sourceAnalysis.escalation_path || []).map((step, i) => ({
        ...step,
        title: pick(escalationIdxs[i].titleIdx),
        description: pick(escalationIdxs[i].descriptionIdx),
      })),
      incident_log: (sourceAnalysis.incident_log || []).map((row, i) => ({
        ...row,
        date_time: pick(incidentIdxs[i].dateTimeIdx),
        event: pick(incidentIdxs[i].eventIdx),
        source: pick(incidentIdxs[i].sourceIdx),
      })),
      formal_draft_letter: {
        english: englishLetter,
        vernacular: shouldTranslateVernacularDraft
          ? {
              language_code: code,
              language_label: nativeLabel,
              to: pick(draftToIdx),
              subject: pick(draftSubjectIdx),
              body: draftBodyIdxs.map((idx) => pick(idx)),
            }
          : existingVernacular,
      },
    };

    logInfo('server.POST_translate_result', 'result_translated', {
      code,
      label,
      model: CONFIG.models.translationModel,
      stringCount: values.length,
      returnedCount: translatedArray.length,
      durationMs,
    });

    res.json({
      analysis: translatedAnalysis,
      model: CONFIG.models.translationModel,
      durationMs,
    });
  } catch (err) {
    const formatted = formatGeminiError(err);
    console.error('[ERROR][KanoonSakhi] /api/translate-result failed:', formatted);
    logInfo('server.POST_translate_result', 'error', { code, label, ...formatted });
    res.status(formatted.status).json({ error: formatted.message });
  }
});

/**
 * Fast dedicated endpoint to translate a case's English formal draft letter
 * (`to`, `subject`, `body[]`) into the requested regional language using
 * `CONFIG.models.translationModel` (`gemini-3.5-flash-lite`) with
 * `thinking_level: "minimal"` (thinking off).
 *
 * Intentionally uncached on the server because letters contain case-specific
 * details, and strictly validates array length/content so English is never
 * silently returned under a vernacular tab.
 */
app.post(CONFIG.api.translateLetterEndpoint, async (req: Request, res: Response) => {
  const { targetLanguageCode, targetLanguageLabel, targetNativeLabel, englishLetter } = (req.body ??
    {}) as {
    targetLanguageCode?: string;
    targetLanguageLabel?: string;
    targetNativeLabel?: string;
    englishLetter?: DraftLetterVersion;
  };

  const code = (targetLanguageCode || '').trim().toLowerCase();
  const label = (targetLanguageLabel || code).trim();
  const nativeLabel = (targetNativeLabel || label).trim();

  logFunctionCall('server.POST_translate_letter', {
    code,
    label,
    model: CONFIG.models.translationModel,
    paragraphCount: englishLetter?.body?.length ?? 0,
  });

  try {
    if (!code || code === 'en') {
      res.status(400).json({ error: 'targetLanguageCode must be a non-English language code.' });
      return;
    }
    if (!englishLetter || typeof englishLetter !== 'object') {
      res.status(400).json({ error: 'Missing englishLetter payload.' });
      return;
    }
    if (!process.env.GEMINI_API_KEY) {
      console.error(
        '[ERROR][KanoonSakhi] /api/translate-letter failed: GEMINI_API_KEY is not configured.'
      );
      res.status(500).json({
        error: 'API key is not configured. Please check Settings > Secrets.',
      });
      return;
    }

    const toText = (englishLetter.to || '').trim();
    const subjectText = (englishLetter.subject || '').trim();
    const bodyLines = Array.isArray(englishLetter.body)
      ? englishLetter.body.map((p) => (typeof p === 'string' ? p.trim() : '')).filter(Boolean)
      : [];

    if (!toText && !subjectText && bodyLines.length === 0) {
      res.status(400).json({ error: 'englishLetter has no translatable content.' });
      return;
    }

    const values = [toText, subjectText, ...bodyLines];
    const strictArraySchema: Record<string, unknown> = {
      type: 'array',
      items: { type: 'string' },
    };

    const systemInstruction = [
      `Translate this formal Indian workplace legal complaint letter (recipient, subject, salutation, body paragraphs, and closing) from English into natural, respectful, formal ${label} (${code}) in its native script.`,
      `Input is a JSON array of ${values.length} strings: index 0 is the "To:" recipient line, index 1 is the "Subject:" line, and indices 2..${values.length - 1} are the letter body paragraphs including salutation and closing.`,
      `STRICT RULES:`,
      `1. Return ONLY a JSON array of EXACTLY ${values.length} translated strings in the EXACT same index order. Never add, remove, merge, or split elements.`,
      `2. Translate EVERY heading, salutation, sentence, and closing line into ${label} (${code}) native script — do NOT leave the letter body in English.`,
      `3. Keep ALL dates, times, monetary amounts (₹ / Rs.), phone numbers (112, 181, 14490, 15100, 1930), emails, URLs (shebox.wcd.gov.in, nalsa.gov.in), section numbers, placeholders like [Your Name], and Indian Act names (e.g., POSH Act, 2013; Code on Wages, 2019; Maternity Benefit Act, 1961) accurate.`,
      `4. Keep standard acronyms (IC, LC, HR, NCW, NALSA, DLSA, TLSC, SHe-Box, WhatsApp, UPI) recognizable.`,
    ].join('\n');

    const startedAt = Date.now();
    const translatedArray = await generateStructuredMultimodalJson<string[]>({
      modelOverride: CONFIG.models.translationModel,
      thinkingLevelOverride: CONFIG.models.translationThinkingLevel,
      systemInstruction,
      inputBlocks: [{ type: 'text', text: JSON.stringify(values) }],
      responseSchema: strictArraySchema,
    });
    const durationMs = Date.now() - startedAt;

    if (!Array.isArray(translatedArray) || translatedArray.length !== values.length) {
      console.error(
        `[ERROR][KanoonSakhi] /api/translate-letter invalid array for ${label} (${code}): expected ${values.length}, got ${Array.isArray(translatedArray) ? translatedArray.length : typeof translatedArray}.`
      );
      res.status(502).json({
        error: `Letter translation returned an unexpected format for ${label}. Please retry.`,
      });
      return;
    }

    const cleaned = translatedArray.map((item) => (typeof item === 'string' ? item.trim() : ''));
    const hasEmptyTranslation = values.some((orig, idx) => orig.length > 0 && cleaned[idx].length === 0);
    if (hasEmptyTranslation) {
      console.error(
        `[ERROR][KanoonSakhi] /api/translate-letter returned empty element(s) for ${label} (${code}).`
      );
      res.status(502).json({
        error: `Incomplete letter translation received for ${label}. Please retry.`,
      });
      return;
    }

    const letter: DraftLetterVersion = {
      language_code: code,
      language_label: nativeLabel,
      to: cleaned[0],
      subject: cleaned[1],
      body: cleaned.slice(2).filter(Boolean),
    };

    logInfo('server.POST_translate_letter', 'letter_translated', {
      code,
      label,
      model: CONFIG.models.translationModel,
      lineCount: values.length,
      durationMs,
    });

    res.json({
      letter,
      model: CONFIG.models.translationModel,
      durationMs,
    });
  } catch (err) {
    const formatted = formatGeminiError(err);
    console.error('[ERROR][KanoonSakhi] /api/translate-letter failed:', formatted);
    logInfo('server.POST_translate_letter', 'error', { code, label, ...formatted });
    res.status(formatted.status).json({ error: formatted.message });
  }
});

/**
 * Initializes the grounded knowledge base, attaches Vite (dev) or static
 * bundle serving (prod), and starts listening on port 3000.
 *
 * @returns Promise that resolves once the HTTP server is listening.
 */
async function startServer(): Promise<void> {
  logFunctionCall('server.startServer', { port: PORT, nodeEnv: process.env.NODE_ENV });

  // Warm the Markdown knowledge base on startup so missing files surface early.
  try {
    loadKnowledgeBase(true);
  } catch (kbErr) {
    console.error('Warning: knowledge base preload failed:', kbErr);
  }

  const distPath = path.resolve(__dirname, 'dist');
  const isProd = process.env.NODE_ENV === 'production' && fs.existsSync(distPath);

  if (isProd) {
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    logInfo('server.startServer', 'listening', {
      url: `http://localhost:${PORT}`,
      primaryModel: CONFIG.models.primary,
      mode: isProd ? 'production' : 'development',
    });
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
