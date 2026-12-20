# KanoonSakhi — Architecture & Design Documentation

## 1. Overview
**KanoonSakhi** is a vernacular, voice-first AI co-pilot for workplace legal rights designed for Indian women across both formal and gig/platform sectors. It converts spoken concerns (in any of 88 languages via one-shot multimodal audio capture) and uploaded evidence (WhatsApp screenshots, notices, PDFs) into a structured, grounded legal action plan with zero unverified citations.

## 2. Core Design Principles
- **Faithful Stitch UI System:** Preserves the exact surface palette (`#FAF9F6`), deep navy primary (`#1E2A4A`), terracotta voice accent (`#D96B43`), verified teal (`#2A7B76`), emergency red (`#B91C1C`), `Inter` + `Noto Sans Devanagari` typography, and responsive laptop (1440px) & mobile layouts.
- **Zero Hallucinations (Strict Grounding):** Every legal analysis is strictly grounded against the local Markdown knowledge base stored in `src/knowledge/`. The model is explicitly forbidden from inventing section numbers or legal rules outside the provided documents.
- **Quota-Safe Primary Model:** All reasoning, multimodal extraction, grounding, and bilingual draft generation run through the centrally configured primary model (`gemini-helium`) defined exclusively in `src/config.ts`.
- **One-Shot Multimodal Pipeline:** Browser `MediaRecorder` audio blobs, base64 screenshots/PDFs, and optional typed notes are transmitted in a single `POST /api/analyze` request directly to Gemini — no separate STT or OCR library dependency.
- **Mandatory Location Gate & Regional Language Auto-Switch:** Initial load presents a blocking gate explaining why location is needed (emergency routing for `112` / `181` / Local Committee / NCW + instant regional language auto-selection). Denying location displays a clear retry screen explaining browser settings. Users can manually override language anytime from the header.
- **Safety & Responsible AI Guardrails:** Persistent disclaimer (*"AI-assisted legal information, not formal legal representation."*) plus automatic distress keyword and AI-level distress detection surfacing one-tap emergency helpline buttons (`112`, `181`, `NCW`).
- **One File Per Feature & Full INFO Logging:** Every feature lives in its own focused module with detailed header comments, function docstrings, centralized config usage, and `INFO` logging that strips inline binary/base64 payloads.

## 3. File Responsibilities

### Documentation & Configuration
| File | Environment | Responsibility |
| --- | --- | --- |
| `Design.md` | Docs | Root architecture, data flow, JSON schema, config keys, logging format, and guardrails |
| `src/config.ts` | Shared | Single source of truth for model name, generation config, helplines, Indian state→language mapping, 88 supported languages, upload limits, and knowledge base paths |
| `src/logger.ts` | Shared | Structured `INFO` logger with recursive inline-media base64 stripping (`[INLINE_MEDIA_STRIPPED: <mime_type>, <size> bytes]`) |
| `src/types.ts` | Shared | TypeScript contracts for multimodal intake, location context, grounded analysis JSON, FAQs, and UI state |

### Grounded Legal Knowledge Base (`src/knowledge/`)
| File | Responsibility |
| --- | --- |
| `src/knowledge/posh_act_2013.md` | POSH Act 2013 rights, extended workplace, IC vs LC, 90-day inquiry timeline, confidentiality, interim relief, compensation, SHe-Box, annual reporting |
| `src/knowledge/payment_of_wages_2019.md` | Code on Wages 2019 payment deadlines, 2× overtime, authorized deductions, minimum wage floor, piece-work protection, 3-year claim limitation |
| `src/knowledge/maternity_benefit_2017.md` | Paid maternity leave, dismissal protection, nursing breaks, creche facility thresholds, work-from-home options |
| `src/knowledge/quick_legal_faqs.md` | Everyday plain-language Q&As for formal & gig-sector women in India |

### Server-Side Core Modules
| File | Responsibility |
| --- | --- |
| `src/knowledge_base.ts` | Automatically reads and concatenates all `.md` files in `src/knowledge/` with caching and structured metadata |
| `src/gemini_client.ts` | Server-only `@google/genai` Interactions API wrapper enforcing `CONFIG.models.primary` and full `INFO` logging (stripping inline media) |
| `src/case_analyzer.ts` | Combines grounded knowledge context + multimodal audio/image/PDF/text + location/language into strict structured JSON |
| `server.ts` | Express server mounting `/api/analyze` (one-shot multimodal), `/api/translate-ui` (ordered string-array UI translation), `/api/translate-result` (fast ordered-array analysis result translation routed to `gemini-3.5-flash-lite` with minimal/no thinking), `/api/health`, and Vite middleware (dev) or static `dist/` (prod) |

### Client-Side Feature Modules & UI Components
| File | Responsibility |
| --- | --- |
| `src/location_language.ts` | Geolocation request helper, Indian state reverse-geocoding (bounding coordinates), manual Indian state fallback selector/builder, and instant state→language resolver |
| `src/data/static_ui_languages.ts` | Zero-latency native-script static `UiDictionary` packs for Odia (`or`), Bengali (`bn`), Tamil (`ta`), and Telugu (`te`) covering every key in `UI_STRINGS_EN` |
| `src/ui_translator.ts` | Two-batch parallel translation cache (`priority` visible screen + silent `background` drawers/FAQs) using ordered `string[]` payloads, `localStorage['kanoonsakhi_ui_i18n_<langCode>']`, flat `t(key)` lookup, and loud `console.error` error logging |
| `src/analysis_translator.ts` | Fast on-demand translator for generated `LegalAnalysis` results (`analysisByLang` caching, checklist state sync across languages) calling `POST /api/translate-result` |
| `src/drawer_i18n.ts` | Static zero-latency `EN` / `हि` / `म` copy dictionaries and fee-tier helper for the SOS modal, Free Legal Aid directory, and header action buttons |
| `src/sos_help_drawer.tsx` | Always-accessible localized **SOS & Instant Help** modal/drawer with one-tap call chips (`112`, `181`, `14490`, `15100`, `1930`), localized SOS/location WhatsApp/SMS copy template, and OSC/DLSA/SHe-Box/NALSA guidance cards |
| `src/legal_aid_directory.tsx` | Localized, location-matched Free Legal Aid authorities (NALSA `15100`, NCW `14490`, `181`, `112`, Cyber Crime `1930`, DLSA/TLSC fallback) & High Court pro-bono/minimal-fee advocate contacts with one-tap Call / Email / Copy actions, optional state filter dropdown, and global `LegalAidModal` wrapper |
| `src/voice_capture.ts` | Browser `MediaRecorder` lifecycle, preferred MIME negotiation, duration tracking, and base64 audio blob packaging |
| `src/image_upload.ts` | WhatsApp screenshot / notice image / PDF validation, size formatting, and base64 encoding |
| `src/safety_guardrails.ts` | Distress keyword detector, localized disclaimer accessor, and verified emergency helpline registry (`112`, `181`, `NCW 14490`) |
| `src/incident_log.ts` | Timestamped incident log sanitizer, sorter, and plain-text formatter |
| `src/draft_generator.ts` | Bilingual formal complaint/notice normalizer, fallback-safe text builder, and language tab selector |
| `src/export_service.ts` | One-click PDF generation (`jsPDF`), iframe-safe clipboard copy, and `.txt` download helper (includes state-matched legal aid contacts) |
| `src/faq_drawer.tsx` | Collapsible Quick Legal Rights & FAQs accordion/drawer using Stitch tokens, active UI language, and embedded compact legal aid contacts |
| `src/data/locales.ts` | Localized UI strings (`EN`, `HI`, `MR`), quick example prompts, and language lookup helpers sourced from `src/config.ts` |
| `src/components/LocationGate.tsx` | Mandatory blocking first-screen gate with persistent **Lawyers / Free Legal Aid** + **SOS / Instant Help** buttons, "Enable Location & Continue", blocked-permission retry guide, and manual state fallback |
| `src/components/Header.tsx` | Sticky top bar with shield-scales emblem, persistent **Lawyers / Free Legal Aid** + **SOS / Instant Help** buttons, `EN | हि | म | More (88 languages ▾)` selector, auto-region badge, disclaimer strip, and live `"Translating to <Language>..."` indicator |
| `src/components/DistressBanner.tsx` | Emergency distress banner with `112 Emergency`, `181 Women Helpline`, and `NCW 14490` tap-to-call chips |
| `src/components/IntakeView.tsx` | Screen 1: Hero, 3-step progress bar, Voice Intake card (one-shot `MediaRecorder` blob), Upload Evidence card, collapsible FAQ drawer, and primary Analyze CTA |
| `src/components/AnalysisView.tsx` | Screen 2: Grounded Analysis 2×2 grid (`plain_language_summary`, `applicable_law_mapping`, `evidence_checklist`, `escalation_path`, `incident_log`, `formal_draft_letter`), **Free Legal Aid & Advocates Near You** card, heard-audio summary, FAQ drawer, and sticky Step 3 export bar |
| `src/App.tsx` | Root application orchestrator connecting LocationGate, Header, DistressBanner, IntakeView, and AnalysisView |

## 4. End-to-End Data Flow
1. **Location Gate (`LocationGate.tsx` → `location_language.ts`):** Blocks entry until `navigator.geolocation` succeeds, reverse-geocodes the Indian state (e.g. Maharashtra → Marathi, West Bengal → Bengali, Tamil Nadu → Tamil), and configures the initial UI language & regional context.
2. **One-Shot Intake (`IntakeView.tsx` → `voice_capture.ts` + `image_upload.ts`):** User records a voice blob (`MediaRecorder` → base64 audio), uploads an image/PDF (validated ≤ 10 MB → base64), types optional notes, or selects a quick example prompt.
3. **Multimodal Analysis (`POST /api/analyze` → `case_analyzer.ts` → `knowledge_base.ts` → `gemini_client.ts`):**
   - Server loads all Markdown docs from `src/knowledge/`.
   - Builds a single multimodal `ai.interactions.create` payload combining system grounding rules, knowledge base markdown, audio blob, evidence image/PDF, text statement, state/location, and target language.
   - Calls `CONFIG.models.primary` (`gemini-helium`) with strict JSON `response_format` and `store: false`.
   - Logs all parameters and output as `INFO` with binary data replaced by `"[INLINE_MEDIA_STRIPPED: <mime_type>, <size> bytes]"`.
4. **Action Plan & Export (`AnalysisView.tsx` → `incident_log.ts`, `draft_generator.ts`, `export_service.ts`):** Renders the grounded cards, interactive evidence checklist, timestamped incident log, and bilingual formal draft letter with one-click PDF download, clipboard copy, `.txt` download, and Start New Case reset.

## 5. Structured Output JSON Schema
```json
{
  "title": "Your Legal Action Plan",
  "detected_language": "Hinglish",
  "heard_statement": "Concise transcript/summary of what was heard in the voice note or read from notes",
  "distress_detected": false,
  "distress_reason": "",
  "plain_language_summary": ["Bullet 1 in selected language", "Bullet 2 in selected language"],
  "applicable_law_mapping": [
    {
      "act": "Code on Wages, 2019",
      "relevance": "Why this act applies strictly per grounded knowledge",
      "citation_label": "Code on Wages, 2019"
    }
  ],
  "evidence_checklist": [
    { "id": "ev-1", "label": "Evidence item", "checked": true }
  ],
  "escalation_path": [
    { "step": 1, "title": "Authority Name", "description": "Practical next action" }
  ],
  "incident_log": [
    {
      "date_time": "15 Dec, 11:15",
      "event": "Clear factual description",
      "source": "WhatsApp",
      "source_variant": "verified"
    }
  ],
  "formal_draft_letter": {
    "english": {
      "to": "To: ...",
      "subject": "Subject: ...",
      "body": ["Paragraph 1", "Paragraph 2"]
    },
    "vernacular": {
      "language_code": "hi",
      "language_label": "हिन्दी",
      "to": "सेवा में: ...",
      "subject": "विषय: ...",
      "body": ["अनुच्छेद 1", "अनुच्छेद 2"]
    }
  }
}
```

## 6. Centralized Configuration Keys (`src/config.ts`)
- `CONFIG.app`: App name, disclaimer copy keys, max upload size (10 MB), allowed MIME types.
- `CONFIG.models`: `primary` (`gemini-helium`, `thinkingLevel: 'low'`), `translationModel` (`gemini-3.5-flash-lite`, `translationThinkingLevel: 'minimal'`), `store` (`false`), `userAgent` (`aistudio-build`).
- `CONFIG.knowledgeBase`: Directory path (`src/knowledge`) and ordered manifest of Markdown files.
- `CONFIG.helplines`: Verified emergency helpline entries (`112`, `181`, `NCW 14490`).
- `CONFIG.legalAid`: Section 12 eligibility note, source disclaimer, DLSA/TLSC walk-in fallback, national contacts (`NALSA 15100`, `NCW 14490`, `181`, `112`, `Cyber Crime 1930`), and 15 Indian state/High Court advocate directories.
- `CONFIG.sos`: SHe-Box/NALSA online filing URLs and instant-action guidance cards (OSC, DLSA/TLSC, SHe-Box/NALSA).
- `CONFIG.location`: Indian state/UT bounding boxes mapping coordinates → state name & default regional language code/label.
- `CONFIG.languages`: Quick-select pills (`EN | हि | म`) + full 88-language supported list for the searchable dropdown.
- `CONFIG.api`: Backend endpoint routes (`/api/analyze`, `/api/translate-ui`, `/api/translate-result`, `/api/health`).
- `CONFIG.logging`: Enable/disable flags and inline-media placeholder template.

## 7. INFO Logging Format (`src/logger.ts`)
Every log line emits structured JSON prefixed with `[INFO][KanoonSakhi]`:
```json
{
  "timestamp": "2026-12-18T22:45:00.000Z",
  "level": "INFO",
  "scope": "gemini_client.generateStructuredAnalysis",
  "event": "call_start",
  "params": {
    "model": "gemini-helium",
    "prompt": "[system + user summary]",
    "config": { "thinking_level": "low", "store": false },
    "media": "[INLINE_MEDIA_STRIPPED: audio/webm, 48210 bytes]"
  }
}
```
All keys holding base64 audio/image/PDF payloads (e.g. `data`, `base64Data`, `audioBase64`, `dataUrl`) or large strings with media MIME prefixes are automatically replaced with `"[INLINE_MEDIA_STRIPPED: <mime_type>, <size> bytes]"`.

## 8. Safety Guardrails
- **Non-representation disclaimer:** Always rendered in the persistent header strip and exported PDF/TXT files.
- **Dual-layer distress detection:** Client-side keyword check (`src/safety_guardrails.ts`) plus Gemini-side `distress_detected` boolean trigger the high-contrast emergency banner with tap-to-call links (`tel:112`, `tel:181`, `tel:14490`), while `LegalAidDirectoryCard` provides one-tap access to `NALSA 15100` and `Cyber Crime 1930`.
- **Location-first safety:** Blocking initial gate ensures regional language and emergency routing awareness before intake begins.
- **No fabricated citations:** System instruction restricts legal mappings strictly to the loaded `src/knowledge/*.md` files.
- **Privacy & zero retention:** Every Gemini interaction sets `store: false` so user audio and screenshots are not persisted server-side.
