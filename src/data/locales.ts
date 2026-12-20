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

/**
 * Single FAQ entry displayed in the Quick Legal Rights & FAQs drawer.
 */
export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  source: string;
}

/**
 * Localized Quick Legal Rights & FAQs copy bundle.
 */
export interface FaqCopyBundle {
  heading: string;
  subheading: string;
  showDirectoryLabel: string;
  hideDirectoryLabel: string;
  items: FaqItem[];
}

/**
 * Static zero-latency FAQ dictionaries for `en`, `hi`, and `mr`.
 */
export const FAQ_CONTENT: Record<PrimaryLangCode, FaqCopyBundle> = {
  en: {
    heading: 'Quick Legal Rights & FAQs',
    subheading: 'Grounded plain-language answers & free legal aid for formal & gig-sector women',
    showDirectoryLabel: 'View Free Legal Aid & Advocates Near You',
    hideDirectoryLabel: 'Hide Free Legal Aid Directory',
    items: [
      {
        id: 'faq-ic',
        question: 'What if my company has fewer than 10 employees or no IC?',
        answer:
          'You are still protected under the POSH Act, 2013. If your workplace has under 10 staff, no Internal Committee, is informal/gig work, or the complaint is against the owner directly, file with the Local Committee (District Officer) or via SHe-Box.',
        source: 'POSH Act, 2013',
      },
      {
        id: 'faq-fnf',
        question: 'What if my employer refuses to pay my final settlement after I resign?',
        answer:
          'Under the Code on Wages, 2019, earned wages must be paid within 2 working days of resignation, dismissal, or termination. Send a written demand requesting acknowledgment and, if unpaid, file a claim with the Labour Commissioner (3-year window).',
        source: 'Code on Wages, 2019',
      },
      {
        id: 'faq-whatsapp',
        question: 'What if I only have WhatsApp chats and no formal written contract?',
        answer:
          'Save clear screenshots showing phone numbers/names, dates, and timestamps before deleting anything or leaving groups. Pair them with UPI/bank payout proof, call logs, shift photos, app screens, and witness names.',
        source: 'Evidence Guide',
      },
      {
        id: 'faq-retaliation',
        question: 'What if HR ignores my complaint or retaliates against me?',
        answer:
          'You can request interim relief under the POSH Act (transfer, up to 3 months paid leave, or blocking appraisal interference). Log every ignored message or shift cut and escalate to the Local Committee, SHe-Box, Labour Commissioner, or NCW (14490).',
        source: 'POSH Act, 2013',
      },
      {
        id: 'faq-section12',
        question: 'How do I get a free lawyer under Section 12 of the Legal Services Authorities Act, 1987?',
        answer:
          'Every woman in India is eligible for free legal aid regardless of income. Call NALSA toll-free on 15100 to connect with Panel Lawyers, apply online at nalsa.gov.in, or walk into your nearest District Legal Services Authority (DLSA) / Taluk Legal Services Committee (TLSC) helpdesk.',
        source: 'Legal Services Authorities Act, 1987',
      },
      {
        id: 'faq-helplines',
        question: 'When should I use SHe-Box, Labour Commissioner, NCW, NALSA (15100), or 112 / 181?',
        answer: `Tap ${CONFIG.helplines[0].phone} for immediate danger; ${CONFIG.helplines[1].phone} for 24×7 women distress help; 15100 for free NALSA lawyers; 1930 for cyber crime/online harassment; SHe-Box for workplace harassment complaints; Labour Commissioner for wage/overtime (2×)/maternity claims; and NCW (${CONFIG.helplines[2].phone}) for severe inaction or retaliation.`,
        source: 'Escalation Matrix',
      },
    ],
  },
  hi: {
    heading: 'त्वरित कानूनी अधिकार और सामान्य प्रश्न (FAQs)',
    subheading: 'संगठित और गिग सेक्टर की महिलाओं के लिए सरल उत्तर व निःशुल्क कानूनी सहायता',
    showDirectoryLabel: 'अपने पास निःशुल्क कानूनी सहायता और वकील देखें',
    hideDirectoryLabel: 'निःशुल्क कानूनी सहायता सूची छिपाएँ',
    items: [
      {
        id: 'faq-ic',
        question: 'यदि मेरी कंपनी में 10 से कम कर्मचारी हैं या कोई IC नहीं है तो क्या करें?',
        answer:
          'POSH अधिनियम, 2013 के तहत आप फिर भी सुरक्षित हैं। 10 से कम कर्मचारियों, गिग/अनौपचारिक काम या मालिक के खिलाफ शिकायत होने पर जिला अधिकारी की लोकल कमेटी (LC) या SHe-Box पोर्टल पर शिकायत दर्ज करें।',
        source: 'POSH Act, 2013',
      },
      {
        id: 'faq-fnf',
        question: 'इस्तीफे के बाद नियोक्ता अंतिम भुगतान (Final Settlement) न दे तो?',
        answer:
          'वेतन संहिता, 2019 के अनुसार इस्तीफे या बर्खास्तगी के 2 कार्यदिवसों के भीतर बकाया वेतन देना अनिवार्य है। लिखित मांग भेजें और भुगतान न होने पर 3 वर्षों के भीतर लेबर कमिश्नर के पास दावा दायर करें।',
        source: 'Code on Wages, 2019',
      },
      {
        id: 'faq-whatsapp',
        question: 'यदि मेरे पास लिखित कॉन्ट्रैक्ट नहीं है, केवल व्हाट्सएप चैट है तो?',
        answer:
          'फोन नंबर, नाम, तारीख और समय दिखने वाले स्क्रीनशॉट तुरंत सुरक्षित रखें। साथ में UPI/बैंक भुगतान इतिहास, कॉल लॉग, शिफ्ट फोटो और सहकर्मियों के नाम सहेजें।',
        source: 'साक्ष्य गाइड',
      },
      {
        id: 'faq-retaliation',
        question: 'यदि HR मेरी शिकायत अनदेखी करे या बदला ले (जैसे शिफ्ट काटना)?',
        answer:
          'POSH अधिनियम के तहत आप अंतरिम राहत (ट्रांसफर, 3 महीने तक सवैतनिक अवकाश, या मूल्यांकन सुरक्षा) मांग सकती हैं। हर घटना लॉग करें और लोकल कमेटी, SHe-Box, लेबर कमिश्नर या NCW (14490) से संपर्क करें।',
        source: 'POSH Act, 2013',
      },
      {
        id: 'faq-section12',
        question: 'धारा 12 (Legal Services Authorities Act, 1987) के तहत निःशुल्क वकील कैसे मिलेगा?',
        answer:
          'भारत में प्रत्येक महिला, आय की परवाह किए बिना, निःशुल्क कानूनी सहायता की पात्र है। टोल-फ्री NALSA हेल्पलाइन 15100 पर कॉल करें, nalsa.gov.in पर ऑनलाइन आवेदन करें, या निकटतम DLSA / TLSC सहायता डेस्क पर जाएं।',
        source: 'Legal Services Authorities Act, 1987',
      },
      {
        id: 'faq-helplines',
        question: 'SHe-Box, लेबर कमिश्नर, NCW, NALSA (15100) या 112 / 181 कब उपयोग करें?',
        answer: `तत्काल शारीरिक खतरे में ${CONFIG.helplines[0].phone}, 24×7 सहायता के लिए ${CONFIG.helplines[1].phone}, निःशुल्क वकील के लिए 15100, साइबर अपराध के लिए 1930, उत्पीड़न शिकायत के लिए SHe-Box, वेतन/ओवरटाइम/मातृत्व के लिए लेबर कमिश्नर, और गंभीर अनदेखी पर NCW (${CONFIG.helplines[2].phone})।`,
        source: 'हेल्पलाइन गाइड',
      },
    ],
  },
  mr: {
    heading: 'त्वरित कायदेशीर हक्क आणि सामान्य प्रश्न (FAQs)',
    subheading: 'औपचारिक व गिग क्षेत्रातील महिलांसाठी सोपी माहिती व मोफत कायदेशीर मदत',
    showDirectoryLabel: 'तुमच्या जवळील मोफत कायदेशीर मदत व वकील पहा',
    hideDirectoryLabel: 'मोफत कायदेशीर मदत यादी लपवा',
    items: [
      {
        id: 'faq-ic',
        question: 'माझ्या कंपनीत १० पेक्षा कमी कर्मचारी असतील किंवा IC नसेल तर?',
        answer:
          'POSH कायदा, २०१३ अंतर्गत तुम्हाला पूर्ण संरक्षण आहे. १० पेक्षा कमी कर्मचारी, गिग/असंघटित काम किंवा थेट मालकाविरुद्ध तक्रार असल्यास जिल्हा अधिकाऱ्यांच्या लोकल कमिटीकडे (LC) किंवा SHe-Box वर तक्रार करा.',
        source: 'POSH Act, 2013',
      },
      {
        id: 'faq-fnf',
        question: 'राजीनाम्यानंतर कंपनी अंतिम वेतन देत नसेल तर?',
        answer:
          'वेतन संहिता, २०१९ नुसार राजीनामा किंवा कामावरून काढल्यापासून २ कामकाजाच्या दिवसांत थकीत वेतन देणे बंधनकारक आहे. लेखी मागणी करा व प्रतिसाद न मिळाल्यास ३ वर्षांच्या आत कामगार आयुक्तांकडे तक्रार दाखल करा.',
        source: 'Code on Wages, 2019',
      },
      {
        id: 'faq-whatsapp',
        question: 'लेखी करार नसून फक्त व्हॉट्सॲप चॅट असल्यास काय करावे?',
        answer:
          'नंबर/नाव, तारीख आणि वेळ स्पष्ट दिसणारे स्क्रीनशॉट लगेच जतन करा. सोबत UPI/बँक पेमेंट पुरावे, कॉल लॉग, शिफ्ट फोटो व सहकाऱ्यांची नावे सुरक्षित ठेवा.',
        source: 'पुरावे मार्गदर्शक',
      },
      {
        id: 'faq-retaliation',
        question: 'HR ने तक्रारीकडे दुर्लक्ष केले किंवा सूड घेतला तर?',
        answer:
          'POSH कायद्यानुसार अंतरिम दिलासा (बदली, ३ महिन्यांपर्यंत पगारी रजा, किंवा अप्रेझल संरक्षण) मागता येतो. प्रत्येक घटनेची नोंद ठेवा आणि लोकल कमिटी, SHe-Box, कामगार आयुक्त किंवा NCW (14490) कडे दाद मागा.',
        source: 'POSH Act, 2013',
      },
      {
        id: 'faq-section12',
        question: 'कलम १२ (Legal Services Authorities Act, 1987) अंतर्गत मोफत वकील कसा मिळवावा?',
        answer:
          'भारतातील प्रत्येक महिला उत्पन्नाची मर्यादा न पाहता मोफत कायदेशीर मदतीस पात्र आहे. NALSA टोल-फ्री १५१०० वर कॉल करा, nalsa.gov.in वर अर्ज करा, किंवा जवळच्या DLSA / TLSC मदत केंद्राला भेट द्या.',
        source: 'Legal Services Authorities Act, 1987',
      },
      {
        id: 'faq-helplines',
        question: 'SHe-Box, कामगार आयुक्त, NCW, NALSA (15100) किंवा 112 / 181 कधी वापरावे?',
        answer: `तात्काळ धोक्यात ${CONFIG.helplines[0].phone}, २४×७ मदतीसाठी ${CONFIG.helplines[1].phone}, मोफत वकिलांसाठी 15100, सायबर छळासाठी 1930, छळ तक्रारीसाठी SHe-Box, वेतन/ओव्हरटाईम/प्रसूती रजेसाठी कामगार आयुक्त, आणि गंभीर दुर्लक्षासाठी NCW (${CONFIG.helplines[2].phone})।`,
        source: 'हेल्पलाइन मार्गदर्शक',
      },
    ],
  },
};
