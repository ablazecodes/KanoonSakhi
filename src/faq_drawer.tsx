/**
 * @file src/faq_drawer.tsx
 * @description Compact Collapsible Quick Legal Rights & FAQs Accordion/Drawer.
 *
 * Surfaces everyday workplace legal Q&As derived directly from the grounded
 * knowledge base (`src/knowledge/quick_legal_faqs.md`) plus an embedded compact
 * view of the location-matched **Free Legal Aid & Advocates Near You** card
 * (`src/legal_aid_directory.tsx`) so users can browse trustworthy rights
 * information and reach free lawyers in `EN`, `HI`, or `MR` even before
 * uploading evidence.
 *
 * Use Cases:
 * - Answering urgent questions on workplaces with <10 employees / no IC,
 *   final settlement deadlines, WhatsApp-only proof, HR retaliation,
 *   Section 12 free legal aid eligibility, and when to contact SHe-Box,
 *   Labour Commissioner, NCW (`14490`), NALSA (`15100`), Cyber Crime (`1930`),
 *   `181`, or `112`.
 * - Matches exact Stitch surface, border, typography, and verified-teal tokens.
 */

import { useState } from 'react';
import { LegalAidDirectoryCard } from './legal_aid_directory';
import { logFunctionCall } from './logger';
import { useUiTranslations } from './ui_translator';

interface FaqDrawerProps {
  langCode: string;
  stateName?: string | null;
  defaultOpen?: boolean;
}

/**
 * Collapsible Quick Legal Rights & FAQs accordion styled with Stitch tokens,
 * synchronized with the currently selected language toggle, and embedding
 * quick access to the location-matched free legal aid directory.
 *
 * @param props - Active language code, optional detected state, and initial state.
 * @returns Rendered collapsible FAQ drawer component.
 */
export function FaqDrawer({ langCode, stateName, defaultOpen = false }: FaqDrawerProps) {
  const [isDrawerOpen, setIsDrawerOpen] = useState(defaultOpen);
  const [openItemId, setOpenItemId] = useState<string | null>(null);
  const [showLegalAid, setShowLegalAid] = useState(false);

  const bundleKey = langCode || 'en';
  const { faq: bundle } = useUiTranslations(bundleKey);

  const handleToggleDrawer = () => {
    logFunctionCall('FaqDrawer.handleToggleDrawer', { nextOpen: !isDrawerOpen });
    setIsDrawerOpen((prev) => !prev);
  };

  const handleToggleItem = (id: string) => {
    logFunctionCall('FaqDrawer.handleToggleItem', { id, wasOpen: openItemId === id });
    setOpenItemId((prev) => (prev === id ? null : id));
  };

  return (
    <section
      aria-label={bundle.heading}
      className="bg-surface-container-low border border-outline-variant rounded-md shadow-sm overflow-hidden"
    >
      <button
        type="button"
        aria-expanded={isDrawerOpen}
        onClick={handleToggleDrawer}
        className="w-full px-lg py-md flex items-center justify-between gap-md text-left hover:bg-surface-container/60 transition-colors cursor-pointer"
      >
        <div className="flex items-center gap-sm min-w-0">
          <span className="w-9 h-9 rounded-sm bg-verified-container text-verified flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              menu_book
            </span>
          </span>
          <div className="min-w-0">
            <h2
              className={`font-title text-title-md text-on-surface truncate ${
                bundleKey !== 'en' ? 'font-vernacular' : ''
              }`}
            >
              {bundle.heading}
            </h2>
            <p className="font-body text-label-md text-on-surface-variant truncate">
              {bundle.subheading}
            </p>
          </div>
        </div>
        <span
          className={`material-symbols-outlined text-[22px] text-on-surface-variant transition-transform duration-state-change shrink-0 ${
            isDrawerOpen ? 'rotate-180' : ''
          }`}
          aria-hidden="true"
        >
          expand_more
        </span>
      </button>

      {isDrawerOpen && (
        <div className="border-t border-outline-variant divide-y divide-outline-variant/70">
          {bundle.items.map((item) => {
            const expanded = openItemId === item.id;
            return (
              <div key={item.id} className="bg-surface-container-low">
                <button
                  type="button"
                  aria-expanded={expanded}
                  onClick={() => handleToggleItem(item.id)}
                  className="w-full px-lg py-sm min-h-[48px] flex items-center justify-between gap-sm text-left hover:bg-surface transition-colors cursor-pointer"
                >
                  <span
                    className={`font-label text-label-lg text-on-surface ${
                      bundleKey !== 'en' ? 'font-vernacular' : ''
                    }`}
                  >
                    {item.question}
                  </span>
                  <span
                    className="material-symbols-outlined text-[18px] text-primary shrink-0"
                    aria-hidden="true"
                  >
                    {expanded ? 'remove' : 'add'}
                  </span>
                </button>
                {expanded && (
                  <div className="px-lg pb-md pt-xs flex flex-col gap-xs bg-surface/60">
                    <p
                      className={`font-body text-body-md text-on-surface-variant ${
                        bundleKey !== 'en' ? 'font-vernacular' : ''
                      }`}
                    >
                      {item.answer}
                    </p>
                    <span className="text-label-sm font-label text-verified">
                      Source: {item.source}
                    </span>
                  </div>
                )}
              </div>
            );
          })}

          {/* Embedded Toggle for Location-Matched Free Legal Aid Directory */}
          <div className="p-md bg-surface flex flex-col gap-md">
            <button
              type="button"
              onClick={() => {
                logFunctionCall('FaqDrawer.toggleLegalAid', { next: !showLegalAid });
                setShowLegalAid((prev) => !prev);
              }}
              className="self-start inline-flex items-center gap-xs min-h-[38px] px-md py-xs rounded-full bg-verified-container border border-verified/30 text-on-verified-container font-label text-label-md hover:opacity-90 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[16px] text-verified" aria-hidden="true">
                balance
              </span>
              <span>
                {showLegalAid ? bundle.hideDirectoryLabel : bundle.showDirectoryLabel}
              </span>
            </button>
            {showLegalAid && (
              <LegalAidDirectoryCard stateName={stateName} compact langCode={langCode} />
            )}
          </div>
        </div>
      )}
    </section>
  );
}
