/**
 * @file src/ui_translator.ts
 * @description Unified Dynamic UI Translation Cache, Static Packs & Flat `t(key)` Hook.
 *
 * Powers instant native-script UI localization across ALL 88 KanoonSakhi languages:
 * - Instant zero-latency static dictionaries for `en`, `hi`, `mr`, `or` (Odia),
 *   `bn` (Bengali), `ta` (Tamil), and `te` (Telugu).
 * - For all other languages selected from the dropdown, checks
 *   `localStorage['kanoonsakhi_ui_i18n_<langCode>']` first, then executes a
 *   single strict-schema JSON call to `POST /api/translate-ui` (powered by
 *   `src/gemini_client.ts` on `CONFIG.models.primary`).
 * - Stores translated dictionaries in both React/memory state and `localStorage`
 *   for instant future reloads.
 * - Exposes a flat `t(key)` lookup alongside structured `ui`, `drawers`, and `faq`
 *   objects, plus visible `isTranslating`, `translatingLanguage`, and `translationError`
 *   states while logging any API error loudly via `console.error` + `INFO` log.
 */

import { useEffect, useState } from 'react';
import {
  CONFIG,
  getLanguageConfigByCode,
  UI_BACKGROUND_KEYS,
  UI_PRIORITY_KEYS,
  UI_STRINGS_EN,
  UI_STRINGS_HI_RESULTS,
  UI_STRINGS_MR_RESULTS,
  type UiDictionary,
  type UiStringKey,
} from './config';
import { FAQ_CONTENT, UI_STRINGS, type FaqCopyBundle, type UiStrings } from './data/locales';
import { STATIC_EXTRA_UI_DICTIONARIES } from './data/static_ui_languages';
import { STATIC_DRAWER_TRANSLATIONS, type DrawerTranslations } from './drawer_i18n';
import { logFunctionCall, logInfo } from './logger';

/**
 * Combined structured UI bundle mapped from any flat {@link UiDictionary}.
 */
export interface FullUiTranslationBundle {
  flat: UiDictionary;
  ui: UiStrings;
  drawers: DrawerTranslations;
  faq: FaqCopyBundle;
}

type TranslationBatchName = 'priority' | 'background';

const STORAGE_KEY_PREFIX = 'kanoonsakhi_ui_i18n_';

/**
 * Converts a flat {@link UiDictionary} into the structured `ui`, `drawers`,
 * and `faq` views consumed across KanoonSakhi components.
 *
 * @param flat - Flat key-value dictionary matching `UI_STRINGS_EN`.
 * @returns Full structured translation bundle.
 */
export function buildBundleFromFlatDictionary(
  flat: Partial<UiDictionary>
): FullUiTranslationBundle {
  const merged: UiDictionary = { ...UI_STRINGS_EN, ...flat };
  const t = (key: UiStringKey): string => merged[key] || UI_STRINGS_EN[key];

  return {
    flat: merged,
    ui: {
      disclaimer: t('ui.disclaimer'),
      hero: t('ui.hero'),
      step1: t('ui.step1'),
      step2: t('ui.step2'),
      step3: t('ui.step3'),
      voiceTitle: t('ui.voiceTitle'),
      voiceSub: t('ui.voiceSub'),
      tapToSpeak: t('ui.tapToSpeak'),
      listening: t('ui.listening'),
      voiceReady: t('ui.voiceReady'),
      sampleLoaded: t('ui.sampleLoaded'),
      capturedLabel: t('ui.capturedLabel'),
      quickPromptsLabel: t('ui.quickPromptsLabel'),
      promptWages: t('ui.promptWages'),
      promptHarassment: t('ui.promptHarassment'),
      promptMaternity: t('ui.promptMaternity'),
      uploadTitle: t('ui.uploadTitle'),
      uploadSub: t('ui.uploadSub'),
      dropzoneText: t('ui.dropzoneText'),
      dropzoneHint: t('ui.dropzoneHint'),
      analyze: t('ui.analyze'),
      analyzing: t('ui.analyzing'),
      orTypeHint: t('ui.orTypeHint'),
      typePlaceholder: t('ui.typePlaceholder'),
      planTitle: t('ui.planTitle'),
      rightsTitle: t('ui.rightsTitle'),
      checklistTitle: t('ui.checklistTitle'),
      checklistSub: t('ui.checklistSub'),
      escalationTitle: t('ui.escalationTitle'),
      escalationSub: t('ui.escalationSub'),
      outputsTitle: t('ui.outputsTitle'),
      tabLog: t('ui.tabLog'),
      tabLetter: t('ui.tabLetter'),
      downloadPdf: t('ui.downloadPdf'),
      copyText: t('ui.copyText'),
      copied: t('ui.copied'),
      startNew: t('ui.startNew'),
    },
    drawers: {
      header: {
        legalAidFull: t('header.legalAidFull'),
        legalAidShort: t('header.legalAidShort'),
        sos: t('header.sos'),
      },
      legalAid: {
        modalEyebrow: t('legalAid.modalEyebrow'),
        closeAria: t('legalAid.closeAria'),
        title: t('legalAid.title'),
        showingPrefix: t('legalAid.showingPrefix'),
        showingSuffix: t('legalAid.showingSuffix'),
        filterLabel: t('legalAid.filterLabel'),
        detectedTag: t('legalAid.detectedTag'),
        fallbackOption: t('legalAid.fallbackOption'),
        section12Label: t('legalAid.section12Label'),
        section12Note: t('legalAid.section12Note'),
        nationalHeading: t('legalAid.nationalHeading'),
        localHeadingSuffix: t('legalAid.localHeadingSuffix'),
        fallbackHeading: t('legalAid.fallbackHeading'),
        fallbackGuidance: t('legalAid.fallbackGuidance'),
        callBtn: t('legalAid.callBtn'),
        callPrefix: t('legalAid.callPrefix'),
        callNalsaBtn: t('legalAid.callNalsaBtn'),
        copyBtn: t('legalAid.copyBtn'),
        copiedBtn: t('legalAid.copiedBtn'),
        complaintCell: t('legalAid.complaintCell'),
        chairperson: t('legalAid.chairperson'),
        tipPrefix: t('legalAid.tipPrefix'),
        tipSuffix: '',
        sourceDisclaimer: t('legalAid.sourceDisclaimer'),
        feeTypes: {
          proBonoMinimal: t('legalAid.fee.proBonoMinimal'),
          minimal: t('legalAid.fee.minimal'),
          proBono: t('legalAid.fee.proBono'),
        },
        nationalContacts: {
          'nalsa-15100': {
            name: t('legalAid.nalsa.name'),
            details: t('legalAid.nalsa.details'),
            shortTag: t('legalAid.nalsa.shortTag'),
          },
          'ncw-24x7': {
            name: t('legalAid.ncw.name'),
            details: t('legalAid.ncw.details'),
            shortTag: t('legalAid.ncw.shortTag'),
          },
          'women-helpline-181': {
            name: t('legalAid.w181.name'),
            details: t('legalAid.w181.details'),
            shortTag: t('legalAid.w181.shortTag'),
          },
          'emergency-112': {
            name: t('legalAid.e112.name'),
            details: t('legalAid.e112.details'),
            shortTag: t('legalAid.e112.shortTag'),
          },
          'cyber-crime-1930': {
            name: t('legalAid.c1930.name'),
            details: t('legalAid.c1930.details'),
            shortTag: t('legalAid.c1930.shortTag'),
          },
        },
      },
      sos: {
        title: t('sos.title'),
        subtitle: t('sos.subtitle'),
        closeAria: t('sos.closeAria'),
        oneTapHeading: t('sos.oneTapHeading'),
        copySectionTitle: t('sos.copySectionTitle'),
        copySectionWithLocation: t('sos.copySectionWithLocation'),
        copySectionNoLocation: t('sos.copySectionNoLocation'),
        copyBtn: t('sos.copyBtn'),
        copiedBtn: t('sos.copiedBtn'),
        optionsHeading: t('sos.optionsHeading'),
        browseDirectoryLink: t('sos.browseDirectoryLink'),
        publicContactsFooter: t('sos.publicContactsFooter'),
        cards: {
          osc: {
            title: t('sos.card.osc.title'),
            description: t('sos.card.osc.description'),
          },
          'dlsa-tlsc': {
            title: t('sos.card.dlsa.title'),
            description: t('sos.card.dlsa.description'),
          },
          'online-filing': {
            title: t('sos.card.online.title'),
            description: t('sos.card.online.description'),
          },
        },
        messageTemplate: {
          urgentLine: t('sos.msg.urgent'),
          regionPrefix: t('sos.msg.regionPrefix'),
          approxLocationPrefix: t('sos.msg.approxLocationPrefix'),
          missingLocationLine: t('sos.msg.missingLocation'),
          fallbackCallLine: t('sos.msg.fallbackCall'),
        },
      },
      translatingLabel: t('header.translatingTo').replace('{language}', ''),
    },
    faq: {
      heading: t('faq.heading'),
      subheading: t('faq.subheading'),
      showDirectoryLabel: t('faq.showDirectoryLabel'),
      hideDirectoryLabel: t('faq.hideDirectoryLabel'),
      items: [
        { id: 'faq-ic', question: t('faq.ic.q'), answer: t('faq.ic.a'), source: t('faq.ic.source') },
        { id: 'faq-fnf', question: t('faq.fnf.q'), answer: t('faq.fnf.a'), source: t('faq.fnf.source') },
        { id: 'faq-whatsapp', question: t('faq.whatsapp.q'), answer: t('faq.whatsapp.a'), source: t('faq.whatsapp.source') },
        { id: 'faq-retaliation', question: t('faq.retaliation.q'), answer: t('faq.retaliation.a'), source: t('faq.retaliation.source') },
        { id: 'faq-section12', question: t('faq.section12.q'), answer: t('faq.section12.a'), source: t('faq.section12.source') },
        { id: 'faq-helplines', question: t('faq.helplines.q'), answer: t('faq.helplines.a'), source: t('faq.helplines.source') },
      ],
    },
  };
}

/**
 * Static zero-latency bundles for `en`, `hi`, `mr`, `or`, `bn`, `ta`, and `te`.
 */
export const STATIC_UI_BUNDLES: Record<string, FullUiTranslationBundle> = {
  en: {
    flat: UI_STRINGS_EN,
    ui: UI_STRINGS.en,
    drawers: STATIC_DRAWER_TRANSLATIONS.en,
    faq: FAQ_CONTENT.en,
  },
  hi: {
    flat: { ...UI_STRINGS_EN, ...UI_STRINGS_HI_RESULTS },
    ui: UI_STRINGS.hi,
    drawers: STATIC_DRAWER_TRANSLATIONS.hi,
    faq: FAQ_CONTENT.hi,
  },
  mr: {
    flat: { ...UI_STRINGS_EN, ...UI_STRINGS_MR_RESULTS },
    ui: UI_STRINGS.mr,
    drawers: STATIC_DRAWER_TRANSLATIONS.mr,
    faq: FAQ_CONTENT.mr,
  },
  or: buildBundleFromFlatDictionary(STATIC_EXTRA_UI_DICTIONARIES.or),
  bn: buildBundleFromFlatDictionary(STATIC_EXTRA_UI_DICTIONARIES.bn),
  ta: buildBundleFromFlatDictionary(STATIC_EXTRA_UI_DICTIONARIES.ta),
  te: buildBundleFromFlatDictionary(STATIC_EXTRA_UI_DICTIONARIES.te),
};

const partialDictCache = new Map<string, Partial<UiDictionary>>();
const memoryCache = new Map<string, FullUiTranslationBundle>();
const inFlightBatches = new Map<string, Promise<Partial<UiDictionary> | null>>();
const priorityErrorMap = new Map<string, string>();
const backgroundFailedSet = new Set<string>();
const listeners = new Set<() => void>();

/**
 * Notifies all subscribed React components to re-render when cache or errors change.
 */
function notifySubscribers(): void {
  listeners.forEach((listener) => listener());
}

/**
 * Computes the per-language `localStorage` key (`kanoonsakhi_ui_i18n_<langCode>`).
 *
 * @param langCode - Target language code.
 * @returns Full `localStorage` key string.
 */
export function getLanguageStorageKey(langCode: string): string {
  return `${STORAGE_KEY_PREFIX}${langCode.trim().toLowerCase()}`;
}

/**
 * Checks whether a partial dictionary contains every key in `requiredKeys`.
 *
 * @param dict - Partial UI dictionary loaded from cache.
 * @param requiredKeys - Ordered list of keys required for a batch.
 * @returns `true` if every required key exists on `dict`.
 */
function hasBatchKeys(
  dict: Partial<UiDictionary> | undefined,
  requiredKeys: UiStringKey[]
): boolean {
  if (!dict) return false;
  return requiredKeys.every((key) => Object.prototype.hasOwnProperty.call(dict, key));
}

/**
 * Loads any cached partial or complete flat dictionary from memory or
 * `localStorage['kanoonsakhi_ui_i18n_<langCode>']`.
 *
 * @param langCode - Normalized language code.
 * @returns Stored partial dictionary, or `undefined` when absent.
 */
function loadPartialFromCache(langCode: string): Partial<UiDictionary> | undefined {
  if (partialDictCache.has(langCode)) {
    return partialDictCache.get(langCode);
  }
  if (typeof window === 'undefined') return undefined;

  try {
    const raw = window.localStorage.getItem(getLanguageStorageKey(langCode));
    if (!raw) return undefined;
    const parsed = JSON.parse(raw) as Partial<UiDictionary>;
    if (parsed && typeof parsed === 'object' && Object.keys(parsed).length > 0) {
      partialDictCache.set(langCode, parsed);
      memoryCache.set(langCode, buildBundleFromFlatDictionary(parsed));
      return parsed;
    }
  } catch (err) {
    console.error('[ERROR][KanoonSakhi] Failed reading UI translation cache:', err);
  }
  return undefined;
}

/**
 * Merges newly translated keys into in-memory state + `localStorage` immediately
 * and triggers subscribers to re-render.
 *
 * @param langCode - Normalized target language code.
 * @param patch - Newly translated key-value subset.
 * @returns Updated merged bundle.
 */
function mergeAndPersistPartial(
  langCode: string,
  patch: Partial<UiDictionary>
): FullUiTranslationBundle {
  const previous = partialDictCache.get(langCode) || {};
  const mergedPartial: Partial<UiDictionary> = { ...previous, ...patch };
  partialDictCache.set(langCode, mergedPartial);

  const bundle = buildBundleFromFlatDictionary(mergedPartial);
  memoryCache.set(langCode, bundle);

  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(getLanguageStorageKey(langCode), JSON.stringify(mergedPartial));
    } catch (err) {
      console.error('[ERROR][KanoonSakhi] Failed writing UI translation cache:', err);
    }
  }
  return bundle;
}

/**
 * Looks up a cached translation bundle from static packs, in-memory cache,
 * or `localStorage['kanoonsakhi_ui_i18n_<langCode>']`.
 *
 * @param langCode - Language code to look up.
 * @returns Matching {@link FullUiTranslationBundle} or `null` when not yet cached.
 */
export function getCachedUiBundle(langCode?: string): FullUiTranslationBundle | null {
  const code = (langCode || 'en').trim().toLowerCase();
  if (STATIC_UI_BUNDLES[code]) return STATIC_UI_BUNDLES[code];
  if (memoryCache.has(code)) return memoryCache.get(code) || null;

  const partial = loadPartialFromCache(code);
  if (partial && hasBatchKeys(partial, UI_PRIORITY_KEYS)) {
    return memoryCache.get(code) || buildBundleFromFlatDictionary(partial);
  }
  return null;
}

/**
 * Requests a single ordered string-array batch (`priority` or `background`)
 * from `POST /api/translate-ui` routed to `CONFIG.models.translationModel`.
 *
 * @param langCode - Normalized target ISO code.
 * @param langLabel - Human-readable target language label.
 * @param batch - Either `'priority'` (visible screen) or `'background'` (drawers/FAQs).
 * @param keys - Ordered keys corresponding 1-to-1 with `values`.
 * @returns Mapped partial dictionary, or `null` if the request failed.
 */
async function fetchTranslationBatch(
  langCode: string,
  langLabel: string,
  batch: TranslationBatchName,
  keys: UiStringKey[]
): Promise<Partial<UiDictionary> | null> {
  const flightKey = `${langCode}::${batch}`;
  const existingFlight = inFlightBatches.get(flightKey);
  if (existingFlight) return existingFlight;

  const orderedValues = keys.map((key) => UI_STRINGS_EN[key]);

  logFunctionCall('ui_translator.fetchTranslationBatch', {
    code: langCode,
    label: langLabel,
    batch,
    count: keys.length,
    endpoint: CONFIG.api.translateUiEndpoint,
  });

  if (batch === 'priority') {
    priorityErrorMap.delete(langCode);
  } else {
    backgroundFailedSet.delete(langCode);
  }

  const promise = (async (): Promise<Partial<UiDictionary> | null> => {
    try {
      const response = await fetch(CONFIG.api.translateUiEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          targetLanguageCode: langCode,
          targetLanguageLabel: langLabel,
          batch,
          keys,
          values: orderedValues,
        }),
      });

      const data = (await response.json().catch(() => ({}))) as {
        values?: string[];
        translations?: Partial<UiDictionary>;
        durationMs?: number;
        model?: string;
        error?: string;
      };

      if (!response.ok) {
        const message =
          data?.error ||
          `Translation API (${batch}) returned HTTP ${response.status} for ${langLabel}.`;
        console.error(
          `[ERROR][KanoonSakhi] UI translation (${batch}) failed for ${langLabel} (${langCode}):`,
          message
        );
        logInfo('ui_translator.fetchTranslationBatch', 'translation_error', {
          code: langCode,
          label: langLabel,
          batch,
          status: response.status,
          error: message,
        });
        if (batch === 'priority') {
          priorityErrorMap.set(langCode, message);
        } else {
          backgroundFailedSet.add(langCode);
        }
        return null;
      }

      // Map ordered values back to keys when present; fallback to server-mapped dictionary.
      const mapped: Partial<UiDictionary> = {};
      if (Array.isArray(data.values) && data.values.length === keys.length) {
        for (let i = 0; i < keys.length; i += 1) {
          const item = data.values[i];
          mapped[keys[i]] = typeof item === 'string' && item.trim() ? item : UI_STRINGS_EN[keys[i]];
        }
      } else if (data.translations && typeof data.translations === 'object') {
        Object.assign(mapped, data.translations);
      } else {
        const message = `Invalid ${batch} translation response payload for ${langLabel}.`;
        console.error(`[ERROR][KanoonSakhi] ${message}`, data);
        if (batch === 'priority') {
          priorityErrorMap.set(langCode, message);
        } else {
          backgroundFailedSet.add(langCode);
        }
        return null;
      }

      mergeAndPersistPartial(langCode, mapped);

      if (batch === 'priority') {
        priorityErrorMap.delete(langCode);
      }

      logInfo('ui_translator.fetchTranslationBatch', 'batch_cached', {
        code: langCode,
        label: langLabel,
        batch,
        model: data.model,
        durationMs: data.durationMs,
        count: keys.length,
        storageKey: getLanguageStorageKey(langCode),
      });

      return mapped;
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      console.error(
        `[ERROR][KanoonSakhi] UI translation (${batch}) threw for ${langLabel} (${langCode}):`,
        err
      );
      logInfo('ui_translator.fetchTranslationBatch', 'fetch_exception', {
        code: langCode,
        label: langLabel,
        batch,
        error: message,
      });
      if (batch === 'priority') {
        priorityErrorMap.set(langCode, message);
      } else {
        backgroundFailedSet.add(langCode);
      }
      return null;
    } finally {
      inFlightBatches.delete(flightKey);
      notifySubscribers();
    }
  })();

  inFlightBatches.set(flightKey, promise);
  notifySubscribers();
  return promise;
}

/**
 * Triggers parallel priority (visible screen) and background (drawers/FAQs)
 * UI translation batches for any non-static language whose keys are missing
 * from cache. Priority applies to the screen immediately on completion while
 * background merges silently in parallel.
 *
 * @param langCode - Target language code from the 88-language dropdown.
 * @returns Full cached bundle once both batches finish (or existing bundle).
 */
export async function fetchAndCacheUiBundle(
  langCode: string
): Promise<FullUiTranslationBundle | null> {
  const code = (langCode || 'en').trim().toLowerCase();
  if (STATIC_UI_BUNDLES[code]) return STATIC_UI_BUNDLES[code];

  const langInfo = getLanguageConfigByCode(code);
  const partial = loadPartialFromCache(code);
  const needPriority = !hasBatchKeys(partial, UI_PRIORITY_KEYS);
  const needBackground = !hasBatchKeys(partial, UI_BACKGROUND_KEYS);

  if (!needPriority && !needBackground) {
    return memoryCache.get(code) || buildBundleFromFlatDictionary(partial || {});
  }

  const tasks: Promise<Partial<UiDictionary> | null>[] = [];
  if (needPriority && !priorityErrorMap.has(code)) {
    tasks.push(fetchTranslationBatch(code, langInfo.label, 'priority', UI_PRIORITY_KEYS));
  }
  if (needBackground && !backgroundFailedSet.has(code)) {
    tasks.push(fetchTranslationBatch(code, langInfo.label, 'background', UI_BACKGROUND_KEYS));
  }

  await Promise.all(tasks);
  return memoryCache.get(code) || null;
}

/**
 * React hook returning the localized full UI bundle, flat `t(key)` helper,
 * loading indicator (tied only to the fast priority batch so drawers never
 * block the visible screen), and priority error state for `langCode`.
 *
 * @param langCode - Active language code selected in the header or location gate.
 * @returns Active `{ bundle, ui, drawers, faq, t, isTranslating, translatingLanguage, translationError }`.
 */
export function useUiTranslations(langCode?: string): {
  bundle: FullUiTranslationBundle;
  ui: UiStrings;
  drawers: DrawerTranslations;
  faq: FaqCopyBundle;
  t: (key: UiStringKey) => string;
  isTranslating: boolean;
  translatingLanguage: string;
  translationError: string | null;
} {
  const code = (langCode || 'en').trim().toLowerCase();
  const langInfo = getLanguageConfigByCode(code);
  const [, setTick] = useState(0);

  useEffect(() => {
    const rerender = () => setTick((n) => n + 1);
    listeners.add(rerender);
    return () => {
      listeners.delete(rerender);
    };
  }, []);

  useEffect(() => {
    if (STATIC_UI_BUNDLES[code]) return;
    const partial = loadPartialFromCache(code);
    const needPriority = !hasBatchKeys(partial, UI_PRIORITY_KEYS);
    const needBackground = !hasBatchKeys(partial, UI_BACKGROUND_KEYS);
    if (!needPriority && !needBackground) return;

    if (needPriority && !priorityErrorMap.has(code)) {
      void fetchTranslationBatch(code, langInfo.label, 'priority', UI_PRIORITY_KEYS);
    }
    if (needBackground && !backgroundFailedSet.has(code)) {
      void fetchTranslationBatch(code, langInfo.label, 'background', UI_BACKGROUND_KEYS);
    }
  }, [code, langInfo.label]);

  const staticBundle = STATIC_UI_BUNDLES[code];
  const cachedPartial = staticBundle ? undefined : loadPartialFromCache(code);
  const bundle = staticBundle || memoryCache.get(code) || STATIC_UI_BUNDLES.en;

  const priorityReady = Boolean(staticBundle) || hasBatchKeys(cachedPartial, UI_PRIORITY_KEYS);
  const isTranslating = !priorityReady && inFlightBatches.has(`${code}::priority`);
  const translationError = !priorityReady ? priorityErrorMap.get(code) || null : null;

  return {
    bundle,
    ui: bundle.ui,
    drawers: bundle.drawers,
    faq: bundle.faq,
    t: (key: UiStringKey) => bundle.flat[key] || UI_STRINGS_EN[key],
    isTranslating,
    translatingLanguage: langInfo.label,
    translationError,
  };
}
