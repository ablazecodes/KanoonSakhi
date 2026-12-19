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
import { analyzeWorkplaceCase } from './src/case_analyzer';
import { CONFIG } from './src/config';
import { formatGeminiError } from './src/gemini_client';
import { loadKnowledgeBase } from './src/knowledge_base';
import { logFunctionCall, logInfo } from './src/logger';
import type { AnalyzeCaseRequest } from './src/types';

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
