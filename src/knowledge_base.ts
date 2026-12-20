/**
 * @file src/knowledge_base.ts
 * @description Automatic Markdown Legal Knowledge Base Loader (Server-Side).
 *
 * Reads, caches, and formats every Markdown legal document stored under
 * `src/knowledge/` (as configured in `CONFIG.knowledgeBase`). This guarantees
 * that every Gemini legal analysis is strictly grounded in verified local
 * Indian workplace-law summaries rather than ungrounded model memory.
 *
 * Use Cases:
 * - Loading `posh_act_2013.md`, `payment_of_wages_2019.md`,
 *   `maternity_benefit_2017.md`, and `quick_legal_faqs.md` automatically at
 *   request/boot time.
 * - Picking up any additional `.md` files dropped into `src/knowledge/`.
 * - Producing a single labeled grounding context string injected into the
 *   case analyzer's system instructions.
 * - Logging loaded filenames and character counts via `INFO` logging.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { CONFIG } from './config.ts';
import { logFunctionCall, logInfo } from './logger.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Represents a single loaded Markdown document from the knowledge base.
 */
export interface KnowledgeDocument {
  filename: string;
  absolutePath: string;
  content: string;
  charCount: number;
}

/**
 * Aggregate result returned by {@link loadKnowledgeBase}.
 */
export interface LoadedKnowledgeBase {
  documents: KnowledgeDocument[];
  combinedContext: string;
  sourceList: string[];
  totalChars: number;
}

let cachedKnowledgeBase: LoadedKnowledgeBase | null = null;

/**
 * Resolves the absolute directory path of the Markdown knowledge base.
 *
 * @returns Absolute path to `src/knowledge` regardless of working directory.
 */
export function resolveKnowledgeDirectory(): string {
  logFunctionCall('knowledge_base.resolveKnowledgeDirectory', {
    configuredDir: CONFIG.knowledgeBase.directory,
  });

  const relativeToSrc = path.resolve(__dirname, 'knowledge');
  if (fs.existsSync(relativeToSrc)) {
    return relativeToSrc;
  }
  return path.resolve(process.cwd(), CONFIG.knowledgeBase.directory);
}

/**
 * Loads all Markdown files from `src/knowledge/`, prioritizing the ordered
 * manifest in `CONFIG.knowledgeBase.files` and then appending any extra `.md`
 * files found in the directory. Results are cached in memory unless
 * `forceReload` is `true`.
 *
 * @param forceReload - When `true`, bypasses the in-memory cache and re-reads disk.
 * @returns The {@link LoadedKnowledgeBase} with individual docs and combined prompt text.
 */
export function loadKnowledgeBase(forceReload = false): LoadedKnowledgeBase {
  logFunctionCall('knowledge_base.loadKnowledgeBase', { forceReload });

  if (cachedKnowledgeBase && !forceReload) {
    logInfo('knowledge_base.loadKnowledgeBase', 'cache_hit', {
      fileCount: cachedKnowledgeBase.documents.length,
      totalChars: cachedKnowledgeBase.totalChars,
    });
    return cachedKnowledgeBase;
  }

  const kbDir = resolveKnowledgeDirectory();
  if (!fs.existsSync(kbDir)) {
    throw new Error(`Knowledge base directory not found at: ${kbDir}`);
  }

  const diskFiles = fs
    .readdirSync(kbDir)
    .filter((file) => file.toLowerCase().endsWith('.md'));

  const orderedFiles: string[] = [
    ...CONFIG.knowledgeBase.files.filter((name) => diskFiles.includes(name)),
    ...diskFiles.filter(
      (name) => !(CONFIG.knowledgeBase.files as readonly string[]).includes(name)
    ).sort(),
  ];

  const documents: KnowledgeDocument[] = orderedFiles.map((filename) => {
    const absolutePath = path.join(kbDir, filename);
    const content = fs.readFileSync(absolutePath, 'utf-8').trim();
    return {
      filename,
      absolutePath,
      content,
      charCount: content.length,
    };
  });

  const combinedContext = documents
    .map(
      (doc) =>
        `=== GROUNDED SOURCE DOCUMENT: ${doc.filename} ===\n${doc.content}\n=== END SOURCE: ${doc.filename} ===`
    )
    .join('\n\n');

  const loaded: LoadedKnowledgeBase = {
    documents,
    combinedContext,
    sourceList: documents.map((doc) => doc.filename),
    totalChars: combinedContext.length,
  };

  cachedKnowledgeBase = loaded;

  logInfo('knowledge_base.loadKnowledgeBase', 'loaded', {
    directory: kbDir,
    sources: loaded.sourceList,
    totalChars: loaded.totalChars,
  });

  return loaded;
}
