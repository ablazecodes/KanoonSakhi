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
  },

  /**
   * Gemini model orchestration and generation settings.
   * Primary reasoning model stays on quota-safe `gemini-helium` by default.
   */
  models: {
    primary: 'gemini-helium',
    thinkingLevel: 'low' as const,
    store: false,
    userAgent: 'aistudio-build',
  },

  /**
   * Backend API endpoints exposed by Express (`server.ts`).
   */
  api: {
    analyzeEndpoint: '/api/analyze',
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
    'उत्पीड़न',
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
