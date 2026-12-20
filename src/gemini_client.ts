/**
 * @file src/gemini_client.ts
 * @description Server-Side Gemini Interactions API Wrapper.
 *
 * Centralizes all `@google/genai` SDK initialization and execution behind a
 * single server-side adapter. Enforces the centralized primary model configured
 * in `CONFIG.models.primary`, zero-retention `store: false` behavior, and
 * comprehensive `INFO` logging with automatic inline-media stripping.
 *
 * Use Cases:
 * - Sending one-shot multimodal requests (audio blob + image/PDF + text) to
 *   Gemini without exposing API keys or calling STT/OCR micro-services.
 * - Enforcing strict JSON Schema responses via `response_format`.
 * - Normalizing Gemini SDK errors into clear HTTP status codes and user-facing
 *   messages without masking upstream failures.
 */

import { GoogleGenAI } from '@google/genai';
import { CONFIG } from './config.ts';
import {
  logFunctionCall,
  logGeminiRequest,
  logGeminiResponse,
  logInfo,
} from './logger.ts';

/**
 * Multimodal content block passed into the Interactions API `input` array.
 */
export type GeminiInputBlock =
  | { type: 'text'; text: string }
  | { type: 'image'; mime_type: string; data: string }
  | { type: 'audio'; mime_type: string; data: string }
  | { type: 'document'; mime_type: string; data: string };

/**
 * Parameters required to invoke {@link generateStructuredMultimodalJson}.
 */
export interface StructuredMultimodalParams {
  systemInstruction: string;
  inputBlocks: GeminiInputBlock[];
  responseSchema: Record<string, unknown>;
  modelOverride?: string;
  thinkingLevelOverride?: 'minimal' | 'low' | 'medium' | 'high';
}

/**
 * Standardized API error description safe to return over HTTP.
 */
export interface FormattedGeminiError {
  status: number;
  message: string;
}

let cachedClient: GoogleGenAI | null = null;

/**
 * Returns a singleton `@google/genai` client configured with the server-side
 * `GEMINI_API_KEY` and required telemetry `User-Agent` header.
 *
 * @returns Initialized {@link GoogleGenAI} client instance.
 * @throws Error if `GEMINI_API_KEY` is missing in the runtime environment.
 */
export function getGeminiClient(): GoogleGenAI {
  logFunctionCall('gemini_client.getGeminiClient', {
    hasApiKey: Boolean(process.env.GEMINI_API_KEY),
    userAgent: CONFIG.models.userAgent,
  });

  if (!process.env.GEMINI_API_KEY) {
    throw new Error('GEMINI_API_KEY is not configured. Please check Settings > Secrets.');
  }

  if (!cachedClient) {
    cachedClient = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': CONFIG.models.userAgent,
        },
      },
    });
  }

  return cachedClient;
}

/**
 * Converts unknown Gemini SDK exceptions into consistent HTTP status codes and
 * actionable error messages without leaking secrets or substituting mock output.
 *
 * @param err - Caught error object from the SDK or JSON parser.
 * @returns Normalized `{ status, message }` payload for Express responses.
 */
export function formatGeminiError(err: unknown): FormattedGeminiError {
  logFunctionCall('gemini_client.formatGeminiError', { error: err });

  const e = err as { status?: number; code?: number; message?: string };
  const rawMessage = e?.message || 'Unexpected error communicating with Gemini API.';
  const status =
    typeof e?.status === 'number'
      ? e.status
      : typeof e?.code === 'number'
      ? e.code
      : 500;

  if (!process.env.GEMINI_API_KEY) {
    return {
      status: 500,
      message: 'API key is not configured. Please check Settings > Secrets.',
    };
  }
  if (
    status === 403 ||
    rawMessage.includes('PERMISSION_DENIED') ||
    rawMessage.includes('API_KEY_INVALID')
  ) {
    return {
      status: 403,
      message: 'API key verification failed. Please check your GEMINI_API_KEY in Settings > Secrets.',
    };
  }
  if (status === 429 || rawMessage.includes('RESOURCE_EXHAUSTED')) {
    return {
      status: 429,
      message: 'Quota or rate limit reached. Please wait a moment and try again.',
    };
  }
  return {
    status: status >= 400 && status < 600 ? status : 500,
    message: rawMessage,
  };
}

/**
 * Calls the Gemini Interactions API with multimodal input blocks and enforces
 * a strict JSON Schema response. Logs full request metadata (`model`, `prompt`,
 * `config`) and parsed response output while automatically stripping inline
 * binary/base64 media from logs.
 *
 * @typeParam T - Expected parsed JSON structure matching `responseSchema`.
 * @param params - System instruction, multimodal input blocks, and JSON schema.
 * @returns Parsed JSON object returned by Gemini.
 * @throws Error when the response text is empty or invalid JSON.
 */
export async function generateStructuredMultimodalJson<T>(
  params: StructuredMultimodalParams
): Promise<T> {
  const model = params.modelOverride || CONFIG.models.primary;
  const generationConfig = {
    thinking_level: params.thinkingLevelOverride || CONFIG.models.thinkingLevel,
  };

  logFunctionCall('gemini_client.generateStructuredMultimodalJson', {
    model,
    blockCount: params.inputBlocks.length,
    systemInstructionLength: params.systemInstruction.length,
  });

  logGeminiRequest('gemini_client.generateStructuredMultimodalJson', {
    model,
    prompt: {
      system_instruction: params.systemInstruction,
      input: params.inputBlocks,
    },
    config: {
      generation_config: generationConfig,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: params.responseSchema,
      },
      store: CONFIG.models.store,
    },
  });

  const client = getGeminiClient();
  const startedAt = Date.now();

  const interaction = await client.interactions.create({
    model,
    system_instruction: params.systemInstruction,
    input: params.inputBlocks as unknown as string,
    generation_config: generationConfig,
    response_format: {
      type: 'text',
      mime_type: 'application/json',
      schema: params.responseSchema,
    },
    store: CONFIG.models.store,
  });

  const durationMs = Date.now() - startedAt;
  const rawText = (interaction.output_text ?? '').trim();

  if (!rawText) {
    logInfo('gemini_client.generateStructuredMultimodalJson', 'empty_output', {
      model,
      durationMs,
    });
    throw new Error('Received an empty response from Gemini. Please try again.');
  }

  let parsed: T;
  try {
    parsed = JSON.parse(rawText) as T;
  } catch (parseErr) {
    logInfo('gemini_client.generateStructuredMultimodalJson', 'json_parse_error', {
      model,
      durationMs,
      rawPreview: rawText.slice(0, 600),
      error: parseErr,
    });
    throw new Error('Could not parse structured legal analysis output. Please try again.');
  }

  logGeminiResponse('gemini_client.generateStructuredMultimodalJson', {
    model,
    durationMs,
    output: parsed,
  });

  return parsed;
}
