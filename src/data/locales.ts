/**
 * @file src/data/locales.ts
 * @description Localized UI String Registry & Quick Example Prompts.
 *
 * Supplies localized labels for English (`en`), Hindi (`hi`), and Marathi (`mr`)
 * matching the Stitch UI exports, while consuming the full 88-language directory
 * and helpline/disclaimer constants from centralized `src/config.ts`.
 *
 * Use Cases:
 * - Instant UI copy switching when the user taps `EN | हि | म` in the header or
 *   when the mandatory Location Gate auto-selects a regional Indian language.
 * - Quick example intake prompts (`Unpaid wages`, `Manager harassment`,
 *   `Maternity leave denied`).
 */

import { CONFIG } from '../config';
import { logFunctionCall } from '../logger';
import type { PrimaryLangCode } from '../types';

/**
 * Complete set of localized UI labels used across KanoonSakhi screens.
 */
export interface UiStrings {
  disclaimer: string;
  hero: string;
  step1: string;
  step2: string;
  step3: string;
  voiceTitle: string;
  voiceSub: string;
  tapToSpeak: string;
  listening: string;
  voiceReady: string;
  sampleLoaded: string;
  capturedLabel: string;
  quickPromptsLabel: string;
  promptWages: string;
  promptHarassment: string;
  promptMaternity: string;
  uploadTitle: string;
  uploadSub: string;
  dropzoneText: string;
  dropzoneHint: string;
  analyze: string;
  analyzing: string;
  orTypeHint: string;
  typePlaceholder: string;
  planTitle: string;
  rightsTitle: string;
  checklistTitle: string;
  checklistSub: string;
  escalationTitle: string;
  escalationSub: string;
  outputsTitle: string;
  tabLog: string;
  tabLetter: string;
  downloadPdf: string;
  copyText: string;
  copied: string;
  startNew: string;
}

/**
 * Localized UI dictionary for quick-select header languages (`en`, `hi`, `mr`).
 */
export const UI_STRINGS: Record<PrimaryLangCode, UiStrings> = {
  en: {
    disclaimer: CONFIG.app.disclaimerEn,
    hero: 'From workplace confusion to clear legal action in 3 steps',
    step1: 'Speak or Upload',
    step2: 'Understand & Structure',
    step3: 'One-Tap Action',
    voiceTitle: 'Voice Intake',
    voiceSub:
      'Speak naturally in any of 88 languages (auto-detected) — Hindi, Marathi, Hinglish, Tamil, Telugu, Bengali & more.',
    tapToSpeak: 'Tap mic to speak',
    listening: 'Listening...',
    voiceReady: 'Audio note ready',
    sampleLoaded: 'Sample loaded',
    capturedLabel: 'Written / Sample Statement:',
    quickPromptsLabel: 'Quick example prompts:',
    promptWages: 'Unpaid wages',
    promptHarassment: 'Manager harassment',
    promptMaternity: 'Maternity leave denied',
    uploadTitle: 'Upload Evidence',
    uploadSub: 'Optional supporting screenshots, chats, or notices',
    dropzoneText: 'Upload WhatsApp chat screenshot or notice image',
    dropzoneHint: `PNG, JPG, WEBP, or PDF up to ${CONFIG.media.maxFileLabel}`,
    analyze: 'Analyze My Situation',
    analyzing: 'Analyzing with grounded laws...',
    orTypeHint: 'Or type your situation directly',
    typePlaceholder: 'Describe what happened (dates, amounts, messages, workplace details)...',
    planTitle: 'Your Legal Action Plan',
    rightsTitle: '1. Plain-Language Rights Summary',
    checklistTitle: '2. Evidence Checklist',
    checklistSub: 'Preserve these items before escalating',
    escalationTitle: '3. Escalation Path',
    escalationSub: 'Exact sequence for fastest resolution',
    outputsTitle: '4. Action Outputs',
    tabLog: 'Incident Log',
    tabLetter: 'Formal Draft Letter',
    downloadPdf: 'Download PDF',
    copyText: 'Copy / Download Text',
    copied: 'Copied to Clipboard',
    startNew: 'Start New Case',
  },
  hi: {
    disclaimer: CONFIG.app.disclaimerHi,
    hero: 'कार्यस्थल की उलझन से 3 आसान चरणों में स्पष्ट कानूनी कार्रवाई तक',
    step1: 'बोलें या अपलोड करें',
    step2: 'समझें और व्यवस्थित करें',
    step3: 'एक-टैप कार्रवाई',
    voiceTitle: 'आवाज़ से अपनी बात कहें',
    voiceSub: 'हिंदी, मराठी, हिंग्लिश या किसी भी 88 भाषाओं में बोलें (स्वतः पहचान)',
    tapToSpeak: 'बोलने के लिए माइक दबाएं',
    listening: 'सुन रहे हैं...',
    voiceReady: 'ऑडियो नोट तैयार है',
    sampleLoaded: 'उदाहरण लोड हुआ',
    capturedLabel: 'लिखित / उदाहरण विवरण:',
    quickPromptsLabel: 'त्वरित उदाहरण:',
    promptWages: 'बकाया वेतन',
    promptHarassment: 'प्रबंधक द्वारा उत्पीड़न',
    promptMaternity: 'मातृत्व अवकाश अस्वीकार',
    uploadTitle: 'सबूत अपलोड करें',
    uploadSub: 'वैकल्पिक स्क्रीनशॉट, चैट या नोटिस',
    dropzoneText: 'व्हाट्सएप चैट स्क्रीनशॉट या नोटिस की तस्वीर अपलोड करें',
    dropzoneHint: `PNG, JPG, WEBP, या PDF (अधिकतम ${CONFIG.media.maxFileLabel})`,
    analyze: 'मेरी स्थिति का विश्लेषण करें',
    analyzing: 'कानूनी आधार पर विश्लेषण हो रहा है...',
    orTypeHint: 'या अपनी बात सीधे लिखें',
    typePlaceholder: 'क्या हुआ विस्तार से लिखें (तारीख, राशि, संदेश, कार्यस्थल की जानकारी)...',
    planTitle: 'आपकी कानूनी कार्य योजना',
    rightsTitle: '1. सरल भाषा में अधिकार सारांश',
    checklistTitle: '2. साक्ष्य चेकलिस्ट',
    checklistSub: 'शिकायत से पहले इन्हें सुरक्षित रखें',
    escalationTitle: '3. शिकायत प्रक्रिया',
    escalationSub: 'तेज़ समाधान के लिए सही क्रम',
    outputsTitle: '4. कार्रवाई दस्तावेज़',
    tabLog: 'घटना लॉग',
    tabLetter: 'औपचारिक पत्र ड्राफ्ट',
    downloadPdf: 'PDF डाउनलोड करें',
    copyText: 'कॉपी / टेक्स्ट डाउनलोड',
    copied: 'क्लिपबोर्ड पर कॉपी हुआ',
    startNew: 'नया मामला शुरू करें',
  },
  mr: {
    disclaimer: CONFIG.app.disclaimerMr,
    hero: 'कामाच्या ठिकाणच्या गोंधळापासून ३ सोप्या टप्प्यांत स्पष्ट कायदेशीर कारवाईकडे',
    step1: 'बोला किंवा अपलोड करा',
    step2: 'समजून घ्या व मांडणी करा',
    step3: 'एक-टॅप कारवाई',
    voiceTitle: 'आवाजाद्वारे माहिती द्या',
    voiceSub: 'हिंदी, मराठी, हिंग्लिश किंवा 88 भाषांपैकी कोणत्याही भाषेत बोला',
    tapToSpeak: 'बोलण्यासाठी माइक दाबा',
    listening: 'ऐकत आहे...',
    voiceReady: 'ऑडिओ नोट तयार आहे',
    sampleLoaded: 'उदाहरण लोड झाले',
    capturedLabel: 'लेखी / उदाहरण माहिती:',
    quickPromptsLabel: 'त्वरित उदाहरणे:',
    promptWages: 'थकीत वेतन',
    promptHarassment: 'व्यवस्थापकाकडून छळ',
    promptMaternity: 'प्रसूती रजा नाकारली',
    uploadTitle: 'पुरावे अपलोड करा',
    uploadSub: 'पर्यायी स्क्रीनशॉट, चॅट किंवा नोटीस',
    dropzoneText: 'व्हॉट्सॲप चॅट स्क्रीनशॉट किंवा नोटीस फोटो अपलोड करा',
    dropzoneHint: `PNG, JPG, WEBP, किंवा PDF (कमाल ${CONFIG.media.maxFileLabel})`,
    analyze: 'माझ्या परिस्थितीचे विश्लेषण करा',
    analyzing: 'कायदेशीर आधारावर विश्लेषण सुरू आहे...',
    orTypeHint: 'किंवा तुमची समस्या थेट लिहा',
    typePlaceholder: 'नेमके काय घडले ते लिहा (तारीख, रक्कम, संदेश, कामाच्या ठिकाणाची माहिती)...',
    planTitle: 'तुमची कायदेशीर कृती योजना',
    rightsTitle: '1. सोप्या भाषेत हक्क सारांश',
    checklistTitle: '2. पुरावे यादी',
    checklistSub: 'पुढे जाण्यापूर्वी हे पुरावे जतन करा',
    escalationTitle: '3. तक्रार प्रक्रिया',
    escalationSub: 'जलद निवारणासाठी अचूक क्रम',
    outputsTitle: '4. कृती दस्तऐवज',
    tabLog: 'घटना नोंद',
    tabLetter: 'औपचारिक पत्र मसुदा',
    downloadPdf: 'PDF डाउनलोड करा',
    copyText: 'कॉपी / मजकूर डाउनलोड',
    copied: 'क्लिपबोर्डवर कॉपी झाले',
    startNew: 'नवीन प्रकरण सुरू करा',
  },
};

/**
 * Sample quick-tap intake prompts faithfully reproduced from Stitch designs.
 */
export const QUICK_PROMPTS = {
  wages: {
    text: 'Mera pichle mahine ka ₹14,500 delivery payout aur overtime hold kar liya hai bina kisi notice ke.',
    isDistress: false,
  },
  harassment: {
    text: 'My supervisor has been sending late-night messages and threatening to cut my shifts if I complain.',
    isDistress: true,
  },
  maternity: {
    text: "HR told me gig-contract staff don't get paid maternity leave even though I've worked 11 months.",
    isDistress: false,
  },
} as const;

export type QuickPromptKey = keyof typeof QUICK_PROMPTS;

/**
 * Returns the localized UI copy dictionary for the provided language code,
 * falling back cleanly to English when a regional language has no custom UI map.
 *
 * @param langCode - Active language code (e.g., `'en'`, `'hi'`, `'mr'`, `'ta'`).
 * @returns Matching {@link UiStrings} object.
 */
export function getUiStrings(langCode: string): UiStrings {
  logFunctionCall('locales.getUiStrings', { langCode });
  if (langCode === 'hi') return UI_STRINGS.hi;
  if (langCode === 'mr') return UI_STRINGS.mr;
  return UI_STRINGS.en;
}
