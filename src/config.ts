/**
 * @file src/config.ts
 * @description Centralized Configuration Registry for KanoonSakhi.
 *
 * This module serves as the single source of truth for every tunable constant,
 * model identifier, generation parameter, emergency helpline, national &
 * state-level free legal aid / pro-bono advocate directory, Indian state-to-
 * language geolocation mapping, full 88-language support directory, upload
 * validation constraints, knowledge base manifest, and logging format settings.
 *
 * Use Cases:
 * - Server-side modules (`src/gemini_client.ts`, `src/case_analyzer.ts`,
 *   `src/knowledge_base.ts`, `server.ts`) read model names, thinking levels,
 *   knowledge base paths, and API limits exclusively from this file.
 * - Client-side modules (`src/location_language.ts`, `src/legal_aid_directory.tsx`,
 *   `src/voice_capture.ts`, `src/image_upload.ts`, `src/safety_guardrails.ts`,
 *   `src/components/*`) read helplines, free legal aid contacts, allowed MIME
 *   types, upload size caps, state-to-language maps, and the 88-language list.
 * - Prevents hardcoded model strings, duplicated helpline numbers, or
 *   inconsistent MIME/size rules across the codebase.
 *
 * Security Note:
 * Never place secrets or API keys in this file. `GEMINI_API_KEY` is read only
 * inside server-side code via `process.env.GEMINI_API_KEY`.
 */

/**
 * Metadata for an emergency helpline entry displayed in the distress banner
 * and included in exported legal action plans.
 */
export interface HelplineConfig {
  id: string;
  label: string;
  shortLabel: string;
  phone: string;
  href: string;
  primary: boolean;
  description: string;
}

/**
 * Metadata for a national free legal aid or statutory women's help body.
 */
export interface NationalLegalAidContact {
  id: string;
  name: string;
  phone: string;
  phoneHref: string;
  details: string;
  emails?: Array<{ label: string; address: string }>;
  website?: { label: string; url: string };
}

/**
 * Individual counsel / pro-bono advocate directory entry.
 */
export interface AdvocateContact {
  name: string;
  feeType: string;
  phone: string;
  note?: string;
}

/**
 * State / High Court-level legal counsel directory group.
 */
export interface StateLegalAidDirectory {
  id: string;
  matchStates: string[];
  displayRegion: string;
  highCourt: string;
  advocates: AdvocateContact[];
}

/**
 * Metadata for a supported language in the 88-language voice and UI selector.
 */
export interface SupportedLanguageConfig {
  code: string;
  label: string;
  native: string;
  display: string;
  region?: string;
}

/**
 * Bounding-box definition mapping GPS coordinates inside India to a state or
 * union territory and its primary regional language.
 */
export interface StateLanguageRule {
  state: string;
  code: string;
  languageLabel: string;
  nativeLabel: string;
  latMin: number;
  latMax: number;
  lngMin: number;
  lngMax: number;
  priority: number;
}

/**
 * Master centralized configuration object used by both browser and server code.
 */
export const CONFIG = {
  app: {
    name: 'KanoonSakhi',
    tagline: 'AI-assisted workplace legal rights co-pilot for India',
    disclaimerEn: 'AI-assisted legal information, not formal legal representation.',
    disclaimerHi: 'एआई-सहायता प्राप्त कानूनी जानकारी, औपचारिक कानूनी प्रतिनिधित्व नहीं।',
    disclaimerMr: 'एआय-सहाय्यित कायदेशीर माहिती, औपचारिक कायदेशीर प्रतिनिधित्व नाही.',
    totalSupportedLanguagesCount: 88,
    geoStorageKey: 'kanoonsakhi_last_location_v1',
    uiTranslationsCacheKey: 'ui_translations_cache',
  },

  /**
   * Gemini model orchestration and generation settings.
   * Primary reasoning model stays on quota-safe `gemini-helium` by default.
   */
  models: {
    primary: 'gemini-helium',
    thinkingLevel: 'low' as const,
    translationModel: 'gemini-3.5-flash-lite',
    translationThinkingLevel: 'minimal' as const,
    store: false,
    userAgent: 'aistudio-build',
  },

  /**
   * Backend API endpoints exposed by Express (`server.ts`).
   */
  api: {
    analyzeEndpoint: '/api/analyze',
    translateUiEndpoint: '/api/translate-ui',
    translateResultEndpoint: '/api/translate-result',
    translateLetterEndpoint: '/api/translate-letter',
    healthEndpoint: '/api/health',
    maxJsonBodySize: '25mb',
  },

  /**
   * Local grounded Markdown knowledge base settings.
   */
  knowledgeBase: {
    directory: 'src/knowledge',
    files: [
      'posh_act_2013.md',
      'payment_of_wages_2019.md',
      'maternity_benefit_2017.md',
      'quick_legal_faqs.md',
    ],
  },

  /**
   * Upload and audio capture constraints.
   */
  media: {
    maxFileBytes: 10 * 1024 * 1024, // 10 MB
    maxFileLabel: '10 MB',
    allowedImageMimeTypes: ['image/png', 'image/jpeg', 'image/jpg', 'image/webp'],
    allowedDocumentMimeTypes: ['application/pdf'],
    allowedAudioMimeTypes: [
      'audio/webm',
      'audio/webm;codecs=opus',
      'audio/mp4',
      'audio/mpeg',
      'audio/mp3',
      'audio/wav',
      'audio/ogg',
      'audio/x-m4a',
    ],
    preferredRecorderMimeTypes: [
      'audio/webm;codecs=opus',
      'audio/webm',
      'audio/mp4',
      'audio/ogg',
    ],
    maxRecordingSeconds: 180,
  },

  /**
   * Verified Indian emergency and women safety helplines.
   */
  helplines: [
    {
      id: 'emergency-112',
      label: '112 Emergency',
      shortLabel: '112 Emergency',
      phone: '112',
      href: 'tel:112',
      primary: true,
      description: 'Pan-India Emergency Response Support System (Police, Medical, Safety).',
    },
    {
      id: 'women-181',
      label: '181 Women Helpline',
      shortLabel: '181 Women Helpline',
      phone: '181',
      href: 'tel:181',
      primary: false,
      description: '24x7 toll-free women distress helpline across Indian states.',
    },
    {
      id: 'ncw-14490',
      label: 'NCW 14490',
      shortLabel: 'NCW 14490',
      phone: '14490',
      href: 'tel:14490',
      primary: false,
      description: 'National Commission for Women 24x7 helpline.',
    },
  ] as HelplineConfig[],

  /**
   * National and State/High Court-level Free Legal Aid & Pro-Bono Advocate Directory.
   * Under Section 12 of the Legal Services Authorities Act, 1987, every woman in India
   * is eligible for free legal aid regardless of income.
   */
  legalAid: {
    eligibilityHeading: 'Free Legal Aid Under Section 12',
    eligibilityNote:
      'Under Section 12 of the Legal Services Authorities Act, 1987, every woman in India is eligible for free legal aid regardless of income.',
    sourceDisclaimer:
      'Public directory contacts sourced from official Vikaspedia / NALSA directories. Please verify current availability when calling.',
    fallbackGuidance:
      'Visit your nearest District Legal Services Authority (DLSA) or Taluk Legal Services Committee (TLSC) court complex helpdesk for walk-in free panel lawyer assistance, or call NALSA toll-free on 15100.',
    nationalContacts: [
      {
        id: 'nalsa-15100',
        name: 'NALSA Free Legal Aid Helpline',
        phone: '15100',
        phoneHref: 'tel:15100',
        details: 'Toll-free helpline connecting women to free Panel Lawyers across India.',
        website: { label: 'nalsa.gov.in', url: 'https://nalsa.gov.in' },
      },
      {
        id: 'ncw-24x7',
        name: 'NCW 24×7 Women Helpline',
        phone: '14490',
        phoneHref: 'tel:14490',
        details: 'National Commission for Women round-the-clock helpline & complaint cell.',
        emails: [
          { label: 'Complaint Cell', address: 'complaintcell-ncw@nic.in' },
          { label: 'Chairperson', address: 'chairperson-ncw@nic.in' },
        ],
      },
      {
        id: 'women-helpline-181',
        name: 'National Women Helpline',
        phone: '181',
        phoneHref: 'tel:181',
        details: '24×7 toll-free crisis intervention and state support services.',
      },
      {
        id: 'emergency-112',
        name: 'Emergency Response (India)',
        phone: '112',
        phoneHref: 'tel:112',
        details: 'Immediate police, medical, or physical safety emergency.',
      },
      {
        id: 'cyber-crime-1930',
        name: 'Cyber Crime / Online Harassment',
        phone: '1930',
        phoneHref: 'tel:1930',
        details: 'Report online harassment, cyberstalking, blackmail, or financial fraud.',
      },
    ] as NationalLegalAidContact[],
    stateDirectories: [
      {
        id: 'mh-ga',
        matchStates: ['Maharashtra', 'Goa'],
        displayRegion: 'Maharashtra / Goa',
        highCourt: 'Bombay High Court',
        advocates: [
          { name: 'Ms. Vandana Shah', feeType: 'Pro bono / minimal fee', phone: '9321822468' },
          { name: 'Ms. Varsha Deshpandey', feeType: 'Minimal fee', phone: '9822072056' },
          { name: 'Mr. Hitesh Jain', feeType: 'Minimal fee', phone: '9821215456' },
        ],
      },
      {
        id: 'dl',
        matchStates: ['Delhi', 'Delhi (NCT)'],
        displayRegion: 'Delhi',
        highCourt: 'High Court of Delhi',
        advocates: [
          { name: 'Ms. Aakriti Jain Chhabra', feeType: 'Minimal fee', phone: '9871359259' },
          { name: 'Ms. Monika Arora', feeType: 'Minimal fee', phone: '9810246300' },
          { name: 'Ms. Aparna Bhatt', feeType: 'Minimal fee', phone: '9811113979' },
          { name: 'Adv. Prateek Som', feeType: 'Minimal fee', phone: '09999313637' },
        ],
      },
      {
        id: 'ka',
        matchStates: ['Karnataka'],
        displayRegion: 'Karnataka',
        highCourt: 'High Court of Karnataka',
        advocates: [
          { name: 'Mrs. Poonam Patil', feeType: 'Minimal fee', phone: '9448692141' },
        ],
      },
      {
        id: 'tn',
        matchStates: ['Tamil Nadu'],
        displayRegion: 'Tamil Nadu',
        highCourt: 'High Court of Madras',
        advocates: [
          { name: 'Sh. G. Karthikeyan', feeType: 'Minimal fee', phone: '9445758059' },
          { name: 'Sh. D. Sarvanan', feeType: 'Minimal fee', phone: '9443226161' },
        ],
      },
      {
        id: 'wb',
        matchStates: ['West Bengal'],
        displayRegion: 'West Bengal',
        highCourt: 'High Court of Calcutta',
        advocates: [
          { name: 'Sh. Jayanta Kumar Sanyal', feeType: 'Pro bono / minimal fee', phone: '7003208220' },
          { name: 'Sh. Somenath Bose', feeType: 'Minimal fee', phone: '9830005652' },
          { name: 'Sh. Pratap Khati', feeType: 'Minimal fee', phone: '7001366969', note: 'Darjeeling' },
        ],
      },
      {
        id: 'br',
        matchStates: ['Bihar'],
        displayRegion: 'Bihar',
        highCourt: 'High Court of Patna',
        advocates: [
          { name: 'Ms. Alka Verma', feeType: 'Pro bono', phone: '9431078283' },
          { name: 'Sh. Gautam Kejrewal', feeType: 'Minimal fee', phone: '9386487706' },
        ],
      },
      {
        id: 'up',
        matchStates: ['Uttar Pradesh'],
        displayRegion: 'Uttar Pradesh',
        highCourt: 'High Court of Allahabad',
        advocates: [
          { name: 'Ms. Priyanka Midha', feeType: 'Pro bono / minimal fee', phone: '9918002619' },
          { name: 'Shri Ram Kaushik', feeType: 'Minimal fee', phone: '9918002606' },
        ],
      },
      {
        id: 'gj',
        matchStates: ['Gujarat'],
        displayRegion: 'Gujarat',
        highCourt: 'High Court of Gujarat',
        advocates: [
          { name: 'Ms. Divyangna Jhala', feeType: 'Minimal fee', phone: '9979888879' },
          { name: 'Ms. Trusha Patel', feeType: 'Minimal fee', phone: '9825006302' },
        ],
      },
      {
        id: 'ts',
        matchStates: ['Telangana'],
        displayRegion: 'Telangana',
        highCourt: 'High Court at Hyderabad',
        advocates: [
          { name: 'Ms. Nanda Surepalli', feeType: 'Minimal fee', phone: '9848072435' },
          { name: 'Ms. Vasudha Nagraj', feeType: 'Minimal fee', phone: '9885179287' },
        ],
      },
      {
        id: 'ap',
        matchStates: ['Andhra Pradesh'],
        displayRegion: 'Andhra Pradesh',
        highCourt: 'High Court at Hyderabad',
        advocates: [
          { name: 'Ms. Vasantha Lakshmi', feeType: 'Pro bono / minimal fee', phone: '9392480935' },
          { name: 'Ms. Swarna Seshu K', feeType: 'Minimal fee', phone: '9966025444' },
        ],
      },
      {
        id: 'kl',
        matchStates: ['Kerala'],
        displayRegion: 'Kerala',
        highCourt: 'High Court of Kerala',
        advocates: [
          { name: 'Ms. Maya Krishnan AK', feeType: 'Minimal fee', phone: '9349484776' },
          { name: 'Shri Krishnadas P. Nair', feeType: 'Minimal fee', phone: '9447408066' },
        ],
      },
      {
        id: 'pb-hr',
        matchStates: ['Punjab', 'Haryana', 'Chandigarh', 'Punjab & Haryana'],
        displayRegion: 'Punjab & Haryana',
        highCourt: 'High Court of Punjab & Haryana',
        advocates: [
          { name: 'Shailendra Jain', feeType: 'Pro bono / minimal fee', phone: '9814010369' },
          { name: 'Sh. Satya Pal Jain', feeType: 'Minimal fee', phone: '9814102232' },
        ],
      },
      {
        id: 'rj',
        matchStates: ['Rajasthan'],
        displayRegion: 'Rajasthan',
        highCourt: 'High Court of Rajasthan',
        advocates: [
          { name: 'Sh. Vijay Kumar Gupta', feeType: 'Minimal fee', phone: '9829585500' },
          { name: 'Sh. Sanjeet Purohit', feeType: 'Minimal fee', phone: '9166533433' },
        ],
      },
      {
        id: 'as',
        matchStates: ['Assam'],
        displayRegion: 'Assam',
        highCourt: 'High Court of Guwahati',
        advocates: [
          { name: 'Ms. Pinky Barua', feeType: 'Pro bono / minimal fee', phone: '9854187582' },
        ],
      },
      {
        id: 'mp',
        matchStates: ['Madhya Pradesh'],
        displayRegion: 'Madhya Pradesh',
        highCourt: 'High Court of MP',
        advocates: [
          { name: 'Sh. Jinendra Kumar Jain', feeType: 'Minimal fee', phone: '9425387539' },
        ],
      },
    ] as StateLegalAidDirectory[],
  },

  /**
   * Instant SOS & Crisis Help drawer configuration (accessible from every screen).
   */
  sos: {
    sheBoxUrl: 'https://shebox.wcd.gov.in',
    nalsaUrl: 'https://nalsa.gov.in',
    instantHelpCards: [
      {
        id: 'osc',
        title: 'One-Stop Crisis Centres (OSC)',
        icon: 'local_hospital',
        description:
          'Sakhi One-Stop Centres offer free emergency medical care, shelter, police assistance, counselling, and legal help under one roof. Call 181 to locate the nearest OSC.',
      },
      {
        id: 'dlsa-tlsc',
        title: 'Nearest DLSA / TLSC Walk-In',
        icon: 'account_balance',
        description:
          'Visit your District Legal Services Authority (DLSA) or Taluk Legal Services Committee (TLSC) court helpdesk for a free panel lawyer under Section 12, or call 15100.',
      },
      {
        id: 'online-filing',
        title: 'File Online (SHe-Box / NALSA)',
        icon: 'language',
        description:
          'Submit workplace sexual harassment complaints confidentially at SHe-Box (shebox.wcd.gov.in) or request free legal representation at nalsa.gov.in.',
      },
    ],
  },

  /**
   * Keywords used for instant client-side distress guardrail screening before
   * the server-side Gemini analysis completes.
   */
  distressKeywords: [
    'harass',
    'threat',
    'late-night',
    'late night',
    'unsafe',
    'stalk',
    'abuse',
    'assault',
    'molest',
    'raped',
    'raping',
    'rapist',
    'rape',
    'grope',
    'groping',
    'touched me',
    'touching me',
    'without consent',
    'without my consent',
    'obscene',
    'beat me',
    'kill me',
    'kill myself',
    'end my life',
    'suicid',
    'inappropriate touch',
    'blackmail',
    'retaliat',
    'intimidat',
    'violence',
    'hit me',
    'scared',
    'fear',
    'dhamki',
    'pareshan',
    'chhed',
    'utpidan',
    'bura vyavahar',
    'balatkar',
    'galat tarike se chhu',
    'उत्पीड़न',
    'बलात्कार',
    'आत्महत्या',
    'মেরে ফেল',
    'হুমকি',
    'ধর্ষণ',
    'হয়রানি',
    'மிரட்ட',
    'பாலியல்',
    'தற்கொலை',
    'धमकी',
    'असुरक्षित',
    'छेड़छाड़',
    'छळ',
    'धमकी दिली',
    'असुरक्षित वाटत',
  ],

  /**
   * Reverse-geocoding coordinate bounds mapping Indian states/UTs to their
   * primary regional language and exact state name for legal aid matching.
   * Higher `priority` entries match smaller states first.
   */
  stateLanguageMap: [
    { state: 'Goa', code: 'kok', languageLabel: 'Konkani', nativeLabel: 'कोंकणी', latMin: 14.8, latMax: 15.8, lngMin: 73.6, lngMax: 74.4, priority: 100 },
    { state: 'Delhi', code: 'hi', languageLabel: 'Hindi', nativeLabel: 'हिन्दी', latMin: 28.4, latMax: 28.9, lngMin: 76.8, lngMax: 77.4, priority: 98 },
    { state: 'Kerala', code: 'ml', languageLabel: 'Malayalam', nativeLabel: 'മലയാളം', latMin: 8.1, latMax: 12.8, lngMin: 74.8, lngMax: 77.4, priority: 92 },
    { state: 'Tamil Nadu', code: 'ta', languageLabel: 'Tamil', nativeLabel: 'தமிழ்', latMin: 8.0, latMax: 13.6, lngMin: 76.1, lngMax: 80.4, priority: 90 },
    { state: 'Haryana', code: 'hi', languageLabel: 'Hindi', nativeLabel: 'हिन्दी', latMin: 27.6, latMax: 30.9, lngMin: 74.4, lngMax: 77.6, priority: 87 },
    { state: 'Punjab', code: 'pa', languageLabel: 'Punjabi', nativeLabel: 'ਪੰਜਾਬੀ', latMin: 29.5, latMax: 32.6, lngMin: 73.8, lngMax: 76.9, priority: 85 },
    { state: 'Gujarat', code: 'gu', languageLabel: 'Gujarati', nativeLabel: 'ગુજરાતી', latMin: 20.1, latMax: 24.7, lngMin: 68.1, lngMax: 74.5, priority: 84 },
    { state: 'West Bengal', code: 'bn', languageLabel: 'Bengali', nativeLabel: 'বাংলা', latMin: 21.5, latMax: 27.3, lngMin: 85.8, lngMax: 89.9, priority: 82 },
    { state: 'Assam', code: 'as', languageLabel: 'Assamese', nativeLabel: 'অসমীয়া', latMin: 24.1, latMax: 28.0, lngMin: 89.6, lngMax: 96.0, priority: 80 },
    { state: 'Bihar', code: 'hi', languageLabel: 'Hindi', nativeLabel: 'हिन्दी', latMin: 24.2, latMax: 27.5, lngMin: 83.3, lngMax: 88.3, priority: 78 },
    { state: 'Odisha', code: 'or', languageLabel: 'Odia', nativeLabel: 'ଓଡ଼ିଆ', latMin: 17.8, latMax: 22.6, lngMin: 81.3, lngMax: 87.5, priority: 76 },
    { state: 'Telangana', code: 'te', languageLabel: 'Telugu', nativeLabel: 'తెలుగు', latMin: 15.8, latMax: 19.9, lngMin: 77.2, lngMax: 81.3, priority: 75 },
    { state: 'Andhra Pradesh', code: 'te', languageLabel: 'Telugu', nativeLabel: 'తెలుగు', latMin: 12.6, latMax: 19.2, lngMin: 76.7, lngMax: 84.8, priority: 73 },
    { state: 'Maharashtra', code: 'mr', languageLabel: 'Marathi', nativeLabel: 'मराठी', latMin: 15.6, latMax: 22.1, lngMin: 72.6, lngMax: 80.9, priority: 72 },
    { state: 'Karnataka', code: 'kn', languageLabel: 'Kannada', nativeLabel: 'ಕನ್ನಡ', latMin: 11.5, latMax: 18.5, lngMin: 74.0, lngMax: 78.6, priority: 70 },
    { state: 'Madhya Pradesh', code: 'hi', languageLabel: 'Hindi', nativeLabel: 'हिन्दी', latMin: 21.1, latMax: 26.9, lngMin: 74.0, lngMax: 82.8, priority: 66 },
    { state: 'Rajasthan', code: 'hi', languageLabel: 'Hindi', nativeLabel: 'हिन्दी', latMin: 23.0, latMax: 30.2, lngMin: 69.5, lngMax: 78.3, priority: 64 },
    { state: 'Uttar Pradesh', code: 'hi', languageLabel: 'Hindi', nativeLabel: 'हिन्दी', latMin: 23.8, latMax: 30.5, lngMin: 77.0, lngMax: 84.7, priority: 62 },
    { state: 'Jammu & Kashmir', code: 'ur', languageLabel: 'Urdu', nativeLabel: 'اردو', latMin: 32.2, latMax: 37.1, lngMin: 73.5, lngMax: 80.3, priority: 60 },
    { state: 'India (Default Region)', code: 'en', languageLabel: 'English', nativeLabel: 'English', latMin: 6.5, latMax: 37.5, lngMin: 68.0, lngMax: 97.5, priority: 10 },
  ] as StateLanguageRule[],

  /**
   * Quick-select header pill codes shown directly in the segmented control.
   */
  quickLanguageCodes: ['en', 'hi', 'mr'] as const,

  /**
   * Full 88-language directory representing Live + Transcribe 1 support.
   */
  supportedLanguages: [
    { code: 'en', label: 'English', native: 'English', display: 'English (English)', region: 'Pan-India / Global' },
    { code: 'hi', label: 'Hindi', native: 'हिन्दी', display: 'Hindi (हिन्दी)', region: 'North & Central India' },
    { code: 'mr', label: 'Marathi', native: 'मराठी', display: 'Marathi (मराठी)', region: 'Maharashtra' },
    { code: 'ta', label: 'Tamil', native: 'தமிழ்', display: 'Tamil (தமிழ்)', region: 'Tamil Nadu' },
    { code: 'te', label: 'Telugu', native: 'తెలుగు', display: 'Telugu (తెలుగు)', region: 'Telangana & AP' },
    { code: 'bn', label: 'Bengali', native: 'বাংলা', display: 'Bengali (বাংলা)', region: 'West Bengal' },
    { code: 'kn', label: 'Kannada', native: 'ಕನ್ನಡ', display: 'Kannada (ಕನ್ನಡ)', region: 'Karnataka' },
    { code: 'ml', label: 'Malayalam', native: 'മലയാളം', display: 'Malayalam (മലയാളം)', region: 'Kerala' },
    { code: 'gu', label: 'Gujarati', native: 'ગુજરાતી', display: 'Gujarati (ગુજરાતી)', region: 'Gujarat' },
    { code: 'pa', label: 'Punjabi', native: 'ਪੰਜਾਬੀ', display: 'Punjabi (ਪੰਜਾਬੀ)', region: 'Punjab' },
    { code: 'or', label: 'Odia', native: 'ଓଡ଼ିଆ', display: 'Odia (ଓଡ଼ିଆ)', region: 'Odisha' },
    { code: 'as', label: 'Assamese', native: 'অসমীয়া', display: 'Assamese (অসমীয়া)', region: 'Assam' },
    { code: 'ur', label: 'Urdu', native: 'اردو', display: 'Urdu (اردو)', region: 'Pan-India' },
    { code: 'bho', label: 'Bhojpuri', native: 'भोजपुरी', display: 'Bhojpuri (भोजपुरी)', region: 'Bihar & UP' },
    { code: 'mai', label: 'Maithili', native: 'मैथिली', display: 'Maithili (मैथिली)', region: 'Bihar' },
    { code: 'raj', label: 'Rajasthani', native: 'राजस्थानी', display: 'Rajasthani (राजस्थानी)', region: 'Rajasthan' },
    { code: 'kok', label: 'Konkani', native: 'कोंकणी', display: 'Konkani (कोंकणी)', region: 'Goa' },
    { code: 'ne', label: 'Nepali', native: 'नेपाली', display: 'Nepali (नेपाली)', region: 'Sikkim & North Bengal' },
    { code: 'sd', label: 'Sindhi', native: 'سنڌي', display: 'Sindhi (سنڌي)', region: 'India' },
    { code: 'ks', label: 'Kashmiri', native: 'कॉशुर', display: 'Kashmiri (कॉशुर)', region: 'J&K' },
    { code: 'sat', label: 'Santali', native: 'ᱥᱟᱱᱛᱟᱲᱤ', display: 'Santali (ᱥᱟᱱᱛᱟᱲᱤ)', region: 'Jharkhand & Odisha' },
    { code: 'doi', label: 'Dogri', native: 'डोगरी', display: 'Dogri (डोगरी)', region: 'Jammu' },
    { code: 'mni', label: 'Manipuri', native: 'মৈতৈলোন্', display: 'Manipuri (মৈতৈলোন্)', region: 'Manipur' },
    { code: 'brx', label: 'Bodo', native: 'बड़ो', display: 'Bodo (बड़ो)', region: 'Assam' },
    { code: 'sa', label: 'Sanskrit', native: 'संस्कृतम्', display: 'Sanskrit (संस्कृतम्)', region: 'India' },
    { code: 'hne', label: 'Chhattisgarhi', native: 'छत्तीसगढ़ी', display: 'Chhattisgarhi (छत्तीसगढ़ी)', region: 'Chhattisgarh' },
    { code: 'awa', label: 'Awadhi', native: 'अवधी', display: 'Awadhi (अवधी)', region: 'Uttar Pradesh' },
    { code: 'bgc', label: 'Haryanvi', native: 'हरियाणवी', display: 'Haryanvi (हरियाणवी)', region: 'Haryana' },
    { code: 'mag', label: 'Magahi', native: 'मगही', display: 'Magahi (मगही)', region: 'Bihar' },
    { code: 'mwr', label: 'Marwari', native: 'मारवाड़ी', display: 'Marwari (मारवाड़ी)', region: 'Rajasthan' },
    { code: 'bhb', label: 'Bhili', native: 'भीली', display: 'Bhili (भीली)', region: 'MP & Gujarat' },
    { code: 'gon', label: 'Gondi', native: 'गोण्डी', display: 'Gondi (गोण्डी)', region: 'Central India' },
    { code: 'tcy', label: 'Tulu', native: 'ತುಳು', display: 'Tulu (ತುಳು)', region: 'Karnataka & Kerala' },
    { code: 'lus', label: 'Mizo', native: 'Mizo ṭawng', display: 'Mizo (Mizo ṭawng)', region: 'Mizoram' },
    { code: 'kha', label: 'Khasi', native: 'Khasi', display: 'Khasi (Khasi)', region: 'Meghalaya' },
    { code: 'grt', label: 'Garo', native: 'A·chik', display: 'Garo (A·chik)', region: 'Meghalaya' },
    { code: 'gbm', label: 'Garhwali', native: 'गढ़वळि', display: 'Garhwali (गढ़वळि)', region: 'Uttarakhand' },
    { code: 'kfy', label: 'Kumaoni', native: 'कुमाऊँनी', display: 'Kumaoni (कुमाऊँनी)', region: 'Uttarakhand' },
    { code: 'bns', label: 'Bundeli', native: 'बुन्देली', display: 'Bundeli (बुन्देली)', region: 'MP & UP' },
    { code: 'hoj', label: 'Hadoti', native: 'हाड़ौती', display: 'Hadoti (हाड़ौती)', region: 'Rajasthan' },
    { code: 'sjp', label: 'Surjapuri', native: 'सुरजापुरी', display: 'Surjapuri (सुरजापुरी)', region: 'Bihar & WB' },
    { code: 'dhd', label: 'Dhundhari', native: 'ढूंढाड़ी', display: 'Dhundhari (ढूंढाड़ी)', region: 'Rajasthan' },
    { code: 'ang', label: 'Angika', native: 'अंगिका', display: 'Angika (अंगिका)', region: 'Bihar & Jharkhand' },
    { code: 'kfa', label: 'Kodava', native: 'ಕೊಡವ', display: 'Kodava (ಕೊಡವ)', region: 'Karnataka' },
    { code: 'si', label: 'Sinhala', native: 'සිංහල', display: 'Sinhala (සිංහල)', region: 'South Asia' },
    { code: 'dz', label: 'Dzongkha', native: 'རྫོང་ཁ', display: 'Dzongkha (རྫོང་ཁ)', region: 'South Asia' },
    { code: 'ps', label: 'Pashto', native: 'پښتو', display: 'Pashto (پښتو)', region: 'South Asia' },
    { code: 'fa', label: 'Persian', native: 'فارسی', display: 'Persian (فارسی)', region: 'Global' },
    { code: 'ar', label: 'Arabic', native: 'العربية', display: 'Arabic (العربية)', region: 'Global' },
    { code: 'es', label: 'Spanish', native: 'Español', display: 'Spanish (Español)', region: 'Global' },
    { code: 'fr', label: 'French', native: 'Français', display: 'French (Français)', region: 'Global' },
    { code: 'de', label: 'German', native: 'Deutsch', display: 'German (Deutsch)', region: 'Global' },
    { code: 'pt', label: 'Portuguese', native: 'Português', display: 'Portuguese (Português)', region: 'Global' },
    { code: 'it', label: 'Italian', native: 'Italiano', display: 'Italian (Italiano)', region: 'Global' },
    { code: 'ru', label: 'Russian', native: 'Русский', display: 'Russian (Русский)', region: 'Global' },
    { code: 'zh', label: 'Mandarin Chinese', native: '中文', display: 'Mandarin Chinese (中文)', region: 'Global' },
    { code: 'ja', label: 'Japanese', native: '日本語', display: 'Japanese (日本語)', region: 'Global' },
    { code: 'ko', label: 'Korean', native: '한국어', display: 'Korean (한국어)', region: 'Global' },
    { code: 'th', label: 'Thai', native: 'ไทย', display: 'Thai (ไทย)', region: 'Global' },
    { code: 'vi', label: 'Vietnamese', native: 'Tiếng Việt', display: 'Vietnamese (Tiếng Việt)', region: 'Global' },
    { code: 'id', label: 'Indonesian', native: 'Bahasa Indonesia', display: 'Indonesian (Bahasa Indonesia)', region: 'Global' },
    { code: 'ms', label: 'Malay', native: 'Bahasa Melayu', display: 'Malay (Bahasa Melayu)', region: 'Global' },
    { code: 'tl', label: 'Filipino', native: 'Tagalog', display: 'Filipino (Tagalog)', region: 'Global' },
    { code: 'my', label: 'Burmese', native: 'မြန်မာ', display: 'Burmese (မြန်မာ)', region: 'Global' },
    { code: 'km', label: 'Khmer', native: 'ខ្មែរ', display: 'Khmer (ខ្មែរ)', region: 'Global' },
    { code: 'lo', label: 'Lao', native: 'ລາວ', display: 'Lao (ລາວ)', region: 'Global' },
    { code: 'sw', label: 'Swahili', native: 'Kiswahili', display: 'Swahili (Kiswahili)', region: 'Global' },
    { code: 'tr', label: 'Turkish', native: 'Türkçe', display: 'Turkish (Türkçe)', region: 'Global' },
    { code: 'he', label: 'Hebrew', native: 'עברית', display: 'Hebrew (עברית)', region: 'Global' },
    { code: 'nl', label: 'Dutch', native: 'Nederlands', display: 'Dutch (Nederlands)', region: 'Global' },
    { code: 'pl', label: 'Polish', native: 'Polski', display: 'Polish (Polski)', region: 'Global' },
    { code: 'uk', label: 'Ukrainian', native: 'Українська', display: 'Ukrainian (Українська)', region: 'Global' },
    { code: 'cs', label: 'Czech', native: 'Čeština', display: 'Czech (Čeština)', region: 'Global' },
    { code: 'sk', label: 'Slovak', native: 'Slovenčina', display: 'Slovak (Slovenčina)', region: 'Global' },
    { code: 'hu', label: 'Hungarian', native: 'Magyar', display: 'Hungarian (Magyar)', region: 'Global' },
    { code: 'ro', label: 'Romanian', native: 'Română', display: 'Romanian (Română)', region: 'Global' },
    { code: 'bg', label: 'Bulgarian', native: 'Български', display: 'Bulgarian (Български)', region: 'Global' },
    { code: 'el', label: 'Greek', native: 'Ελληνικά', display: 'Greek (Ελληνικά)', region: 'Global' },
    { code: 'sv', label: 'Swedish', native: 'Svenska', display: 'Swedish (Svenska)', region: 'Global' },
    { code: 'da', label: 'Danish', native: 'Dansk', display: 'Danish (Dansk)', region: 'Global' },
    { code: 'no', label: 'Norwegian', native: 'Norsk', display: 'Norwegian (Norsk)', region: 'Global' },
    { code: 'fi', label: 'Finnish', native: 'Suomi', display: 'Finnish (Suomi)', region: 'Global' },
    { code: 'hr', label: 'Croatian', native: 'Hrvatski', display: 'Croatian (Hrvatski)', region: 'Global' },
    { code: 'sr', label: 'Serbian', native: 'Српски', display: 'Serbian (Српски)', region: 'Global' },
    { code: 'ca', label: 'Catalan', native: 'Català', display: 'Catalan (Català)', region: 'Global' },
    { code: 'et', label: 'Estonian', native: 'Eesti', display: 'Estonian (Eesti)', region: 'Global' },
    { code: 'lv', label: 'Latvian', native: 'Latviešu', display: 'Latvian (Latviešu)', region: 'Global' },
    { code: 'lt', label: 'Lithuanian', native: 'Lietuvių', display: 'Lithuanian (Lietuvių)', region: 'Global' },
  ] as SupportedLanguageConfig[],

  /**
   * INFO logging configuration including media-stripping safeguards.
   */
  logging: {
    enabled: true,
    prefix: '[INFO][KanoonSakhi]',
    maxStringPreviewLength: 4000,
    mediaKeys: ['data', 'base64Data', 'audioBase64', 'previewUrl', 'dataUrl', 'blobBase64'],
  },
} as const;

/**
 * Finds a supported language entry by its ISO/custom language code.
 *
 * @param code - Language code to look up (case-insensitive), e.g., `'mr'`, `'hi'`, `'ta'`.
 * @returns The matching {@link SupportedLanguageConfig} or the default English configuration.
 */
export function getLanguageConfigByCode(code: string): SupportedLanguageConfig {
  const normalized = (code || 'en').trim().toLowerCase();
  return (
    CONFIG.supportedLanguages.find((lang) => lang.code.toLowerCase() === normalized) ||
    CONFIG.supportedLanguages[0]
  );
}

/**
 * Centralized flat English UI dictionary used as the single source of truth
 * for strict JSON schema translation into any of KanoonSakhi's 88 languages.
 * Keys map directly to visible labels across Header, Intake, Analysis, FAQs,
 * Free Legal Aid Directory, and SOS & Instant Help drawer.
 */
export const UI_STRINGS_EN = {
  'header.legalAidFull': 'Lawyers / Free Legal Aid',
  'header.legalAidShort': 'Free Legal Aid',
  'header.sos': 'SOS / Instant Help',
  'header.translatingTo': 'Translating to {language}...',
  'header.translationFailed': 'Could not translate UI to {language}. Showing English.',
  'ui.disclaimer': 'AI-assisted legal information, not formal legal representation.',
  'ui.hero': 'From workplace confusion to clear legal action in 3 steps',
  'ui.step1': 'Speak or Upload',
  'ui.step2': 'Understand & Structure',
  'ui.step3': 'One-Tap Action',
  'ui.voiceTitle': 'Voice Intake',
  'ui.voiceSub':
    'Speak naturally in any of 88 languages (auto-detected) — Hindi, Marathi, Hinglish, Tamil, Telugu, Bengali & more.',
  'ui.tapToSpeak': 'Tap mic to speak',
  'ui.listening': 'Listening...',
  'ui.voiceReady': 'Audio note ready',
  'ui.sampleLoaded': 'Sample loaded',
  'ui.capturedLabel': 'Written / Sample Statement:',
  'ui.quickPromptsLabel': 'Quick example prompts:',
  'ui.promptWages': 'Unpaid wages',
  'ui.promptHarassment': 'Manager harassment',
  'ui.promptMaternity': 'Maternity leave denied',
  'ui.uploadTitle': 'Upload Evidence',
  'ui.uploadSub': 'Optional supporting screenshots, chats, or notices',
  'ui.dropzoneText': 'Upload WhatsApp chat screenshot or notice image',
  'ui.dropzoneHint': 'PNG, JPG, WEBP, or PDF up to 10 MB',
  'ui.analyze': 'Analyze My Situation',
  'ui.analyzing': 'Analyzing with grounded laws...',
  'ui.orTypeHint': 'Or type your situation directly',
  'ui.typePlaceholder': 'Describe what happened (dates, amounts, messages, workplace details)...',
  'ui.planTitle': 'Your Legal Action Plan',
  'ui.rightsTitle': '1. Plain-Language Rights Summary',
  'ui.checklistTitle': '2. Evidence Checklist',
  'ui.checklistSub': 'Preserve these items before escalating',
  'ui.escalationTitle': '3. Escalation Path',
  'ui.escalationSub': 'Exact sequence for fastest resolution',
  'ui.outputsTitle': '4. Action Outputs',
  'ui.tabLog': 'Incident Log',
  'ui.tabLetter': 'Formal Draft Letter',
  'ui.downloadPdf': 'Download PDF',
  'ui.copyText': 'Copy / Download Text',
  'ui.copied': 'Copied to Clipboard',
  'ui.startNew': 'Start New Case',
  'ui.urgentSupportTitle': 'Urgent Safety & Distress Support',
  'ui.immediateSafetyTitle': 'Immediate Safety Support',
  'ui.immediateSafetyMessage': 'If you feel unsafe right now, tap a helpline for immediate free support.',
  'ui.helpline112': '112 Emergency',
  'ui.helpline181': '181 Women Helpline',
  'ui.helplineNcw': 'NCW 14490',
  'ui.analyzedIntakeSummary': 'Analyzed Intake Summary',
  'ui.detectedLabel': 'Detected:',
  'ui.logDateTime': 'Date / Time',
  'ui.logEventDescription': 'Event Description',
  'ui.logSourceEvidence': 'Source / Evidence',
  'ui.savedCountLabel': 'saved',
  'ui.groundedInLabel': 'Grounded in:',
  'ui.continueToAction': 'Continue to One-Tap Action →',
  'ui.translatingResults': 'Translating results...',
  'letter_language_label': 'Letter Language:',
  'ui.translatingLetter': 'Translating letter...',
  'ui.letterTranslateError': 'Could not translate letter. Please try again.',
  'ui.retryBtn': 'Retry',
  'legalAid.modalEyebrow': 'Always-Available Free Legal Aid Directory',
  'legalAid.closeAria': 'Close legal aid directory',
  'legalAid.title': 'Free Legal Aid & Advocates Near You',
  'legalAid.showingPrefix': 'Showing National +',
  'legalAid.showingSuffix': 'contacts',
  'legalAid.filterLabel': 'Filter State / High Court:',
  'legalAid.detectedTag': 'Detected',
  'legalAid.fallbackOption': 'Other States / UTs — DLSA & TLSC Walk-In Fallback',
  'legalAid.section12Label': 'Section 12 Eligibility:',
  'legalAid.section12Note':
    'Under Section 12 of the Legal Services Authorities Act, 1987, every woman in India is eligible for free legal aid regardless of income.',
  'legalAid.nationalHeading': 'National Free Legal Aid & Helplines',
  'legalAid.localHeadingSuffix': 'Counsels',
  'legalAid.fallbackHeading': 'Local District Legal Services (DLSA / TLSC)',
  'legalAid.fallbackGuidance':
    'Visit your nearest District Legal Services Authority (DLSA) or Taluk Legal Services Committee (TLSC) court complex helpdesk for walk-in free panel lawyer assistance, or call NALSA toll-free on 15100.',
  'legalAid.callBtn': 'Call',
  'legalAid.callPrefix': 'Call',
  'legalAid.callNalsaBtn': 'Call NALSA 15100',
  'legalAid.copyBtn': 'Copy',
  'legalAid.copiedBtn': 'Copied',
  'legalAid.complaintCell': 'Complaint Cell',
  'legalAid.chairperson': 'Chairperson',
  'legalAid.tipPrefix':
    'Tip: You can also request a free panel lawyer at your nearest DLSA / TLSC helpdesk or call NALSA on',
  'legalAid.sourceDisclaimer':
    'Public directory contacts sourced from official Vikaspedia / NALSA directories. Please verify current availability when calling.',
  'legalAid.fee.proBonoMinimal': 'Pro bono / minimal fee',
  'legalAid.fee.minimal': 'Minimal fee',
  'legalAid.fee.proBono': 'Pro bono',
  'legalAid.nalsa.name': 'NALSA Free Legal Aid Helpline',
  'legalAid.nalsa.details': 'Toll-free helpline connecting women to free Panel Lawyers across India.',
  'legalAid.nalsa.shortTag': 'Toll-Free Legal Aid',
  'legalAid.ncw.name': 'NCW 24×7 Women Helpline',
  'legalAid.ncw.details': 'National Commission for Women round-the-clock helpline & complaint cell.',
  'legalAid.ncw.shortTag': 'NCW 24×7 Support',
  'legalAid.w181.name': 'National Women Helpline',
  'legalAid.w181.details': '24×7 toll-free crisis intervention and state support services.',
  'legalAid.w181.shortTag': '24×7 Women Support',
  'legalAid.e112.name': 'Emergency Response (India)',
  'legalAid.e112.details': 'Immediate police, medical, or physical safety emergency.',
  'legalAid.e112.shortTag': 'Police / Medical / Safety',
  'legalAid.c1930.name': 'Cyber Crime / Online Harassment',
  'legalAid.c1930.details': 'Report online harassment, cyberstalking, blackmail, or financial fraud.',
  'legalAid.c1930.shortTag': 'Online Harassment / Cyber',
  'sos.title': 'SOS & Instant Help',
  'sos.subtitle':
    'Free, confidential emergency & legal helplines across India — no login or intake needed.',
  'sos.closeAria': 'Close SOS help drawer',
  'sos.oneTapHeading': 'One-Tap Call Helplines',
  'sos.copySectionTitle': 'Send an SOS Message to Family or a Trusted Contact',
  'sos.copySectionWithLocation':
    'Includes your detected region ({state}) and approximate map coordinates.',
  'sos.copySectionNoLocation':
    'Ready to paste into WhatsApp or SMS — add your current area before sending.',
  'sos.copyBtn': 'Copy Help / Location Message',
  'sos.copiedBtn': 'SOS Message Copied',
  'sos.optionsHeading': 'Instant Support & Filing Options',
  'sos.browseDirectoryLink': 'Browse Free Legal Aid & Lawyers Directory',
  'sos.publicContactsFooter': 'Public emergency & official directory contacts.',
  'sos.card.osc.title': 'One-Stop Crisis Centres (OSC)',
  'sos.card.osc.description':
    'Sakhi One-Stop Centres offer free emergency medical care, shelter, police assistance, counselling, and legal help under one roof. Call 181 to locate the nearest OSC.',
  'sos.card.dlsa.title': 'Nearest DLSA / TLSC Walk-In',
  'sos.card.dlsa.description':
    'Visit your District Legal Services Authority (DLSA) or Taluk Legal Services Committee (TLSC) court helpdesk for a free panel lawyer under Section 12, or call 15100.',
  'sos.card.online.title': 'File Online (SHe-Box / NALSA)',
  'sos.card.online.description':
    'Submit workplace sexual harassment complaints confidentially at SHe-Box (shebox.wcd.gov.in) or request free legal representation at nalsa.gov.in.',
  'sos.msg.urgent': 'URGENT: I need immediate help. Please check on me or call me right away.',
  'sos.msg.regionPrefix': 'Region / State:',
  'sos.msg.approxLocationPrefix': 'Approx. Location:',
  'sos.msg.missingLocation': 'Location: [Please add your current area/address before sending]',
  'sos.msg.fallbackCall': 'If you cannot reach me, please contact Emergency 112 or Women Helpline 181.',
  'faq.heading': 'Quick Legal Rights & FAQs',
  'faq.subheading': 'Grounded plain-language answers & free legal aid for formal & gig-sector women',
  'faq.showDirectoryLabel': 'View Free Legal Aid & Advocates Near You',
  'faq.hideDirectoryLabel': 'Hide Free Legal Aid Directory',
  'faq.ic.q': 'What if my company has fewer than 10 employees or no IC?',
  'faq.ic.a':
    'You are still protected under the POSH Act, 2013. If your workplace has under 10 staff, no Internal Committee, is informal/gig work, or the complaint is against the owner directly, file with the Local Committee (District Officer) or via SHe-Box.',
  'faq.ic.source': 'POSH Act, 2013',
  'faq.fnf.q': 'What if my employer refuses to pay my final settlement after I resign?',
  'faq.fnf.a':
    'Under the Code on Wages, 2019, earned wages must be paid within 2 working days of resignation, dismissal, or termination. Send a written demand requesting acknowledgment and, if unpaid, file a claim with the Labour Commissioner (3-year window).',
  'faq.fnf.source': 'Code on Wages, 2019',
  'faq.whatsapp.q': 'What if I only have WhatsApp chats and no formal written contract?',
  'faq.whatsapp.a':
    'Save clear screenshots showing phone numbers/names, dates, and timestamps before deleting anything or leaving groups. Pair them with UPI/bank payout proof, call logs, shift photos, app screens, and witness names.',
  'faq.whatsapp.source': 'Evidence Guide',
  'faq.retaliation.q': 'What if HR ignores my complaint or retaliates against me?',
  'faq.retaliation.a':
    'You can request interim relief under the POSH Act (transfer, up to 3 months paid leave, or blocking appraisal interference). Log every ignored message or shift cut and escalate to the Local Committee, SHe-Box, Labour Commissioner, or NCW (14490).',
  'faq.retaliation.source': 'POSH Act, 2013',
  'faq.section12.q': 'How do I get a free lawyer under Section 12 of the Legal Services Authorities Act, 1987?',
  'faq.section12.a':
    'Every woman in India is eligible for free legal aid regardless of income. Call NALSA toll-free on 15100 to connect with Panel Lawyers, apply online at nalsa.gov.in, or walk into your nearest District Legal Services Authority (DLSA) / Taluk Legal Services Committee (TLSC) helpdesk.',
  'faq.section12.source': 'Legal Services Authorities Act, 1987',
  'faq.helplines.q': 'When should I use SHe-Box, Labour Commissioner, NCW, NALSA (15100), or 112 / 181?',
  'faq.helplines.a':
    'Tap 112 for immediate danger; 181 for 24×7 women distress help; 15100 for free NALSA lawyers; 1930 for cyber crime/online harassment; SHe-Box for workplace harassment complaints; Labour Commissioner for wage/overtime (2×)/maternity claims; and NCW (14490) for severe inaction or retaliation.',
  'faq.helplines.source': 'Escalation Matrix',
} as const;

export type UiStringKey = keyof typeof UI_STRINGS_EN;
export type UiDictionary = Record<UiStringKey, string>;

/**
 * Priority UI keys rendered immediately on the visible screen (header,
 * disclaimer, hero, 3-step bar, Voice Intake, Upload Evidence, and Analysis
 * headings). Translated first via the fast string-array batch.
 */
export const UI_PRIORITY_KEYS: UiStringKey[] = (Object.keys(UI_STRINGS_EN) as UiStringKey[]).filter(
  (key) => key.startsWith('header.') || key.startsWith('ui.') || key === 'letter_language_label'
);

/**
 * Background UI keys for on-demand drawers (SOS drawer, Free Legal Aid
 * directory, and Quick Legal Rights & FAQs). Fetched in parallel and merged
 * silently into React state and `localStorage`.
 */
export const UI_BACKGROUND_KEYS: UiStringKey[] = (Object.keys(UI_STRINGS_EN) as UiStringKey[]).filter(
  (key) => !key.startsWith('header.') && !key.startsWith('ui.') && key !== 'letter_language_label'
);

/**
 * Static Hindi overrides for Results screen headings, incident log table
 * columns, saved counter, and emergency distress banner labels.
 */
export const UI_STRINGS_HI_RESULTS: Partial<UiDictionary> = {
  'ui.planTitle': 'आपकी कानूनी कार्य योजना',
  'ui.urgentSupportTitle': 'तत्काल सुरक्षा एवं सहायता',
  'ui.immediateSafetyTitle': 'तुरंत सुरक्षा सहायता',
  'ui.immediateSafetyMessage': 'यदि आप अभी असुरक्षित महसूस कर रही हैं, तो निःशुल्क सहायता के लिए हेल्पलाइन पर टैप करें।',
  'ui.helpline112': '112 आपातकालीन',
  'ui.helpline181': '181 महिला हेल्पलाइन',
  'ui.helplineNcw': 'NCW 14490',
  'ui.analyzedIntakeSummary': 'विश्लेषित विवरण का सारांश',
  'ui.detectedLabel': 'पहचानी गई भाषा:',
  'ui.logDateTime': 'दिनांक / समय',
  'ui.logEventDescription': 'घटना का विवरण',
  'ui.logSourceEvidence': 'स्रोत / प्रमाण',
  'ui.savedCountLabel': 'सहेजे गए',
  'ui.groundedInLabel': 'आधारित कानून:',
  'ui.continueToAction': 'वन-टैप एक्शन पर जाएँ →',
  'ui.translatingResults': 'परिणाम अनुवाद हो रहे हैं...',
  'letter_language_label': 'पत्र की भाषा:',
  'ui.translatingLetter': 'पत्र का अनुवाद हो रहा है...',
  'ui.letterTranslateError': 'पत्र का अनुवाद नहीं हो सका। कृपया पुनः प्रयास करें।',
  'ui.retryBtn': 'पुनः प्रयास करें',
};

/**
 * Static Marathi overrides for Results screen headings, incident log table
 * columns, saved counter, and emergency distress banner labels.
 */
export const UI_STRINGS_MR_RESULTS: Partial<UiDictionary> = {
  'ui.planTitle': 'तुमची कायदेशीर कृती योजना',
  'ui.urgentSupportTitle': 'तात्काळ सुरक्षा आणि आपत्कालीन मदत',
  'ui.immediateSafetyTitle': 'त्वरित सुरक्षा मदत',
  'ui.immediateSafetyMessage': 'तुम्हाला सध्या असुरक्षित वाटत असल्यास, मोफत मदतीसाठी हेल्पलाइनवर टॅप करा.',
  'ui.helpline112': '112 आपत्कालीन',
  'ui.helpline181': '181 महिला हेल्पलाइन',
  'ui.helplineNcw': 'NCW 14490',
  'ui.analyzedIntakeSummary': 'विश्लेषण केलेल्या तक्रारीचा सारांश',
  'ui.detectedLabel': 'ओळखलेली भाषा:',
  'ui.logDateTime': 'दिनांक / वेळ',
  'ui.logEventDescription': 'घटनेचे वर्णन',
  'ui.logSourceEvidence': 'स्रोत / पुरावा',
  'ui.savedCountLabel': 'जतन केलेले',
  'ui.groundedInLabel': 'आधारित कायदे:',
  'ui.continueToAction': 'वन-टॅप कृतीकडे जा →',
  'ui.translatingResults': 'निकाल भाषांतरित होत आहेत...',
  'letter_language_label': 'पत्राची भाषा:',
  'ui.translatingLetter': 'पत्राचे भाषांतर होत आहे...',
  'ui.letterTranslateError': 'पत्राचे भाषांतर करता आले नाही. कृपया पुन्हा प्रयत्न करा.',
  'ui.retryBtn': 'पुन्हा प्रयत्न करा',
};
