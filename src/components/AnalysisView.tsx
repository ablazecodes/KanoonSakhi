/**
 * @file src/components/AnalysisView.tsx
 * @description Screen 2 — Grounded Legal Analysis & One-Tap Action Plan View.
 *
 * Faithfully reproduces the Stitch Laptop (1440px) and Mobile analysis layouts
 * wired directly to the strict structured JSON response:
 * - `plain_language_summary` (rendered in the selected language)
 * - `applicable_law_mapping` (strictly grounded statute chips & mappings)
 * - `evidence_checklist` (interactive preservation checklist with live count)
 * - `escalation_path` (ordered 1-2-3 steps tailored to formal / gig / <10 staff)
 * - `incident_log` (timestamped entries normalized via `src/incident_log.ts`)
 * - `formal_draft_letter` (bilingual toggle via `src/draft_generator.ts`)
 * - Step 3 sticky export bar powered by `src/export_service.ts` (PDF, Copy, TXT, New Case).
 */

import { useState } from 'react';
import { getUiStrings } from '../data/locales';
import {
  getFormattedDraftLetter,
  type DraftLanguageMode,
} from '../draft_generator';
import {
  buildActionPlanText,
  copyPlanToClipboard,
  downloadPlainTextFile,
  exportActionPlanPdf,
} from '../export_service';
import { FaqDrawer } from '../faq_drawer';
import { normalizeIncidentLog } from '../incident_log';
import { LegalAidDirectoryCard } from '../legal_aid_directory';
import { logFunctionCall } from '../logger';
import type { LegalAnalysis, LocationContext, SelectedLanguage } from '../types';

interface AnalysisViewProps {
  analysis: LegalAnalysis;
  selectedLanguage: SelectedLanguage;
  location: LocationContext | null;
  onToggleChecklist: (id: string) => void;
  onStartNewCase: () => void;
}

/**
 * Renders Screen 2 (Grounded Analysis & One-Tap Action) with interactive
 * evidence checklist, incident log table, bilingual draft letter, FAQ drawer,
 * and floating Step 3 export bar.
 *
 * @param props - Grounded analysis payload, active language/location, and handlers.
 * @returns Rendered Stitch-faithful Analysis screen.
 */
export function AnalysisView({
  analysis,
  selectedLanguage,
  location,
  onToggleChecklist,
  onStartNewCase,
}: AnalysisViewProps) {
  const t = getUiStrings(selectedLanguage.code);
  const [activeTab, setActiveTab] = useState<'log' | 'letter'>('log');
  const [draftMode, setDraftMode] = useState<DraftLanguageMode>(
    selectedLanguage.code === 'en' ? 'english' : 'vernacular'
  );
  const [copied, setCopied] = useState(false);

  const checklist = analysis.evidence_checklist || [];
  const totalChecklist = checklist.length;
  const savedCount = checklist.filter((item) => item.checked).length;

  const lawMappings = analysis.applicable_law_mapping || [];
  const groundedBadgeText = lawMappings
    .map((law) => law.citation_label || law.act)
    .filter(Boolean)
    .join(' • ');

  const incidentRows = normalizeIncidentLog(analysis.incident_log);
  const activeLetter = getFormattedDraftLetter(analysis, draftMode);
  const vernacularLabel =
    analysis.formal_draft_letter?.vernacular?.language_label || 'हिन्दी';

  const handleCopy = async () => {
    logFunctionCall('AnalysisView.handleCopy', { draftMode });
    const text = buildActionPlanText(analysis, draftMode, location);
    const ok = await copyPlanToClipboard(text);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } else {
      downloadPlainTextFile(text);
    }
  };

  const handleDownloadText = () => {
    logFunctionCall('AnalysisView.handleDownloadText', { draftMode });
    const text = buildActionPlanText(analysis, draftMode, location);
    downloadPlainTextFile(text);
  };

  const handleDownloadPdf = () => {
    logFunctionCall('AnalysisView.handleDownloadPdf', {});
    exportActionPlanPdf(analysis, location);
  };

  return (
    <>
      <main className="flex-1 max-w-5xl w-full mx-auto px-md md:px-xl py-lg md:py-xl flex flex-col gap-lg pb-28">
        {/* Progress & Grounded Badge */}
        <section className="flex flex-col gap-md">
          <nav
            aria-label="Case progress"
            className="grid grid-cols-3 gap-xs md:gap-sm bg-surface-container p-xs rounded border border-outline-variant"
          >
            <div className="flex items-center justify-center gap-xs md:gap-sm px-sm md:px-md py-xs md:py-sm rounded-sm text-on-surface-variant min-w-0">
              <span className="w-5 h-5 md:w-6 md:h-6 rounded-full bg-verified text-on-verified font-label text-label-sm md:text-label-md flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[13px] md:text-[14px]" aria-hidden="true">
                  check
                </span>
              </span>
              <span className="font-label text-label-sm md:text-label-lg leading-tight truncate">
                {t.step1}
              </span>
            </div>
            <div className="flex items-center justify-center gap-xs md:gap-sm px-sm md:px-md py-xs md:py-sm rounded-sm bg-primary text-on-primary min-w-0">
              <span className="w-5 h-5 md:w-6 md:h-6 rounded-full bg-accent text-on-accent font-label text-label-sm md:text-label-md flex items-center justify-center shrink-0 tabular-nums">
                2
              </span>
              <span className="font-label text-label-sm md:text-label-lg leading-tight truncate">
                {t.step2}
              </span>
            </div>
            <div className="flex items-center justify-center gap-xs md:gap-sm px-sm md:px-md py-xs md:py-sm rounded-sm bg-primary-container text-on-primary-container min-w-0">
              <span className="w-5 h-5 md:w-6 md:h-6 rounded-full bg-primary text-on-primary font-label text-label-sm md:text-label-md flex items-center justify-center shrink-0 tabular-nums">
                3
              </span>
              <span className="font-label text-label-sm md:text-label-lg leading-tight truncate">
                {t.step3}
              </span>
            </div>
          </nav>

          <div className="flex flex-col md:flex-row md:flex-wrap md:items-center justify-between gap-xs md:gap-md">
            <h1 className="font-headline text-headline-md-mobile md:text-headline-md text-on-surface">
              {analysis.title || t.planTitle}
            </h1>
            {groundedBadgeText && (
              <div
                role="status"
                className="inline-flex items-start md:items-center gap-xs px-md py-sm md:py-xs rounded bg-verified-container text-on-verified-container border border-verified/20"
              >
                <span
                  className="material-symbols-outlined text-[18px] md:text-[16px] text-verified shrink-0 mt-0.5 md:mt-0"
                  aria-hidden="true"
                >
                  verified
                </span>
                <span className="font-label text-label-md leading-snug">
                  Grounded in: {groundedBadgeText}
                </span>
              </div>
            )}
          </div>

          {/* Concise summary of heard audio / multimodal intake */}
          {analysis.heard_statement && (
            <div className="p-md rounded bg-primary-container/70 border border-primary/15 flex flex-col gap-xs">
              <div className="flex flex-wrap items-center justify-between gap-xs text-label-sm font-label text-on-primary-container/80">
                <span>Analyzed Intake Summary</span>
                <span>
                  Detected: {analysis.detected_language}
                  {location?.state ? ` · ${location.state}` : ''}
                </span>
              </div>
              <p className="font-body text-body-md text-on-primary-container">
                {analysis.heard_statement}
              </p>
            </div>
          )}
        </section>

        {/* Top Grid: 1. Rights Summary + 2. Evidence Checklist */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-lg items-stretch">
          {/* Card 1: Plain-Language Rights Summary & Applicable Law Mapping */}
          <article className="h-full bg-surface-container-low border border-outline-variant rounded-md p-lg shadow-sm flex flex-col justify-between gap-md">
            <div className="flex flex-col gap-md">
              <header className="flex items-center justify-between gap-sm">
                <h2 className="font-title text-title-lg text-on-surface">{t.rightsTitle}</h2>
                <span className="material-symbols-outlined text-[22px] text-verified shrink-0" aria-hidden="true">
                  gavel
                </span>
              </header>
              <ul
                className={`flex flex-col gap-sm font-body text-body-md text-on-surface list-disc pl-5 ${
                  selectedLanguage.code !== 'en' ? 'font-vernacular' : ''
                }`}
              >
                {(analysis.plain_language_summary || []).map((point, idx) => (
                  <li key={idx}>{point}</li>
                ))}
              </ul>
            </div>
            {lawMappings.length > 0 && (
              <div className="flex flex-col gap-xs pt-xs border-t border-outline-variant/60">
                <div className="flex flex-wrap gap-xs">
                  {lawMappings.map((law, idx) => (
                    <span
                      key={idx}
                      title={law.relevance}
                      className="inline-flex items-center gap-xs px-sm py-xs rounded-full bg-verified-container text-on-verified-container font-label text-label-sm"
                    >
                      {law.citation_label || law.act}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </article>

          {/* Card 2: Evidence Checklist */}
          <article className="h-full bg-surface-container-low border border-outline-variant rounded-md p-lg shadow-sm flex flex-col gap-md">
            <header className="flex items-center justify-between gap-sm">
              <div>
                <h2 className="font-title text-title-lg text-on-surface">{t.checklistTitle}</h2>
                <p className="font-body text-body-md text-on-surface-variant">{t.checklistSub}</p>
              </div>
              <span className="font-label text-label-md text-verified tabular-nums shrink-0">
                {savedCount} / {totalChecklist} saved
              </span>
            </header>
            <div className="flex flex-col gap-sm">
              {checklist.map((item) => (
                <label
                  key={item.id}
                  className="flex items-center gap-sm p-sm rounded bg-surface-container border border-outline-variant cursor-pointer min-h-[44px] hover:border-primary/50 transition-colors"
                >
                  <input
                    type="checkbox"
                    checked={item.checked}
                    onChange={() => onToggleChecklist(item.id)}
                    className="w-5 h-5 rounded-sm text-primary accent-primary focus:ring-primary border-outline-variant shrink-0 cursor-pointer"
                  />
                  <span className="font-body text-body-md text-on-surface">{item.label}</span>
                </label>
              ))}
            </div>
          </article>
        </section>

        {/* Bottom Grid: 3. Escalation Path + 4. Action Outputs */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-lg items-stretch">
          {/* Card 3: Escalation Path */}
          <article className="h-full bg-surface-container-low border border-outline-variant rounded-md p-lg shadow-sm flex flex-col gap-md">
            <header>
              <h2 className="font-title text-title-lg text-on-surface">{t.escalationTitle}</h2>
              <p className="font-body text-body-md text-on-surface-variant">{t.escalationSub}</p>
            </header>
            <ol className="flex flex-col gap-md">
              {(analysis.escalation_path || []).map((step, idx) => {
                const isLast = idx === analysis.escalation_path.length - 1;
                const badgeClass =
                  idx === 0
                    ? 'bg-primary text-on-primary'
                    : idx === 1
                    ? 'bg-primary-container text-on-primary-container'
                    : 'bg-surface-container text-on-surface-variant';
                return (
                  <li key={step.step} className="flex items-start gap-sm">
                    <span
                      className={`w-7 h-7 rounded-full ${badgeClass} font-label text-label-md flex items-center justify-center shrink-0 tabular-nums`}
                    >
                      {step.step}
                    </span>
                    <div className={`flex-1 ${isLast ? '' : 'pb-sm border-b border-outline-variant'}`}>
                      <p className="font-title text-title-md text-on-surface text-balance">
                        {step.title}
                      </p>
                      <p className="font-body text-body-md text-on-surface-variant">
                        {step.description}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ol>
          </article>

          {/* Card 4: Action Outputs */}
          <article className="h-full bg-surface-container-low border border-outline-variant rounded-md p-lg shadow-sm flex flex-col gap-md">
            <header className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center justify-between gap-sm">
              <h2 className="font-title text-title-lg text-on-surface">{t.outputsTitle}</h2>
              <div
                role="tablist"
                aria-label="Action outputs"
                className="grid grid-cols-2 sm:inline-flex p-xs rounded bg-surface-container border border-outline-variant gap-xs"
              >
                <button
                  role="tab"
                  type="button"
                  id="tab-log"
                  aria-selected={activeTab === 'log'}
                  aria-controls="panel-log"
                  onClick={() => setActiveTab('log')}
                  className={`min-h-[40px] md:min-h-[36px] px-sm md:px-md py-xs rounded-sm font-label text-label-md transition-colors duration-state-change whitespace-nowrap cursor-pointer ${
                    activeTab === 'log'
                      ? 'bg-surface-container-low text-on-surface shadow-sm'
                      : 'bg-transparent text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  {t.tabLog}
                </button>
                <button
                  role="tab"
                  type="button"
                  id="tab-letter"
                  aria-selected={activeTab === 'letter'}
                  aria-controls="panel-letter"
                  onClick={() => setActiveTab('letter')}
                  className={`min-h-[40px] md:min-h-[36px] px-sm md:px-md py-xs rounded-sm font-label text-label-md transition-colors duration-state-change whitespace-nowrap cursor-pointer ${
                    activeTab === 'letter'
                      ? 'bg-surface-container-low text-on-surface shadow-sm'
                      : 'bg-transparent text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  {t.tabLetter}
                </button>
              </div>
            </header>

            {activeTab === 'log' ? (
              <div role="tabpanel" id="panel-log" aria-labelledby="tab-log" className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-outline-variant text-on-surface-variant">
                      <th className="py-sm pr-sm md:pr-md font-label text-label-md whitespace-nowrap">
                        Date / Time
                      </th>
                      <th className="py-sm pr-sm md:pr-md font-label text-label-md">
                        Event Description
                      </th>
                      <th className="py-sm font-label text-label-md whitespace-nowrap">
                        Source / Evidence
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline-variant font-body text-body-md">
                    {incidentRows.map((row, idx) => (
                      <tr key={idx}>
                        <td className="py-sm pr-sm md:pr-md text-on-surface-variant tabular-nums whitespace-nowrap align-top">
                          {row.date_time}
                        </td>
                        <td className="py-sm pr-sm md:pr-md text-on-surface align-top">
                          {row.event}
                        </td>
                        <td className="py-sm align-top">
                          <span
                            className={`inline-block px-sm py-0.5 rounded-full font-label text-label-sm whitespace-nowrap ${
                              row.source_variant === 'primary'
                                ? 'bg-primary-container text-on-primary-container'
                                : 'bg-verified-container text-on-verified-container'
                            }`}
                          >
                            {row.source}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div
                role="tabpanel"
                id="panel-letter"
                aria-labelledby="tab-letter"
                className="flex flex-col gap-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-sm">
                  <span className="font-label text-label-md text-on-surface-variant">
                    Letter Language:
                  </span>
                  <div className="inline-flex p-xs rounded-full bg-surface-container border border-outline-variant gap-xs">
                    <button
                      type="button"
                      onClick={() => setDraftMode('english')}
                      className={`px-sm md:px-md py-xs rounded-full font-label text-label-sm cursor-pointer transition-colors ${
                        draftMode === 'english'
                          ? 'bg-primary text-on-primary'
                          : 'bg-transparent text-on-surface-variant hover:text-on-surface'
                      }`}
                    >
                      English
                    </button>
                    <button
                      type="button"
                      onClick={() => setDraftMode('vernacular')}
                      className={`px-sm md:px-md py-xs rounded-full font-vernacular text-label-sm cursor-pointer transition-colors ${
                        draftMode === 'vernacular'
                          ? 'bg-primary text-on-primary'
                          : 'bg-transparent text-on-surface-variant hover:text-on-surface'
                      }`}
                    >
                      {vernacularLabel}
                    </button>
                  </div>
                </div>
                <div
                  className={`p-md rounded bg-surface border border-outline-variant font-body text-body-md text-on-surface space-y-sm ${
                    draftMode === 'vernacular' ? 'font-vernacular' : ''
                  }`}
                >
                  <p className="font-title text-title-md">{activeLetter.to}</p>
                  <p className="font-medium">{activeLetter.subject}</p>
                  {activeLetter.body.map((paragraph, idx) => (
                    <p key={idx}>{paragraph}</p>
                  ))}
                </div>
              </div>
            )}
          </article>
        </section>

        {/* Location-Based Free Legal Aid & Pro-Bono Advocate Directory */}
        <LegalAidDirectoryCard stateName={location?.state} />

        {/* Grounded Quick Legal Rights & FAQs */}
        <FaqDrawer langCode={selectedLanguage.code} stateName={location?.state} />
      </main>

      {/* Floating Bottom Export Bar (Step 3) */}
      <footer className="fixed bottom-0 inset-x-0 z-30 bg-surface-container-low border-t border-outline-variant px-md md:px-xl py-sm shadow-sm">
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-xs sm:gap-sm">
          <div className="flex flex-1 md:flex-none items-center gap-xs sm:gap-sm">
            <button
              type="button"
              onClick={handleDownloadPdf}
              className="flex-1 md:flex-none inline-flex items-center justify-center gap-xs min-h-[44px] px-md md:px-lg py-sm rounded bg-primary text-on-primary font-label text-label-md md:text-label-lg hover:opacity-90 whitespace-nowrap cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                download
              </span>
              <span>{t.downloadPdf}</span>
            </button>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center justify-center gap-xs min-h-[44px] px-md md:px-lg py-sm rounded bg-surface-container-low border border-outline-variant text-on-surface font-label text-label-md md:text-label-lg hover:bg-surface-container whitespace-nowrap cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                {copied ? 'check' : 'content_copy'}
              </span>
              <span className="hidden sm:inline">{copied ? t.copied : t.copyText}</span>
              <span className="sm:hidden">{copied ? 'Copied!' : 'Copy Text'}</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadText}
              aria-label="Download plain text summary"
              title="Download .txt"
              className="hidden sm:inline-flex items-center justify-center w-[44px] h-[44px] rounded bg-surface-container-low border border-outline-variant text-on-surface-variant hover:text-on-surface hover:bg-surface-container cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                description
              </span>
            </button>
          </div>
          <button
            type="button"
            onClick={onStartNewCase}
            className="inline-flex items-center justify-center min-h-[44px] px-sm md:px-md py-sm rounded bg-transparent text-on-surface-variant font-label text-label-md md:text-label-lg hover:bg-surface-container hover:text-on-surface whitespace-nowrap cursor-pointer"
          >
            <span className="hidden sm:inline">{t.startNew}</span>
            <span className="sm:hidden">New Case</span>
          </button>
        </div>
      </footer>
    </>
  );
}
