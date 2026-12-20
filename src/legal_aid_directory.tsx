/**
 * @file src/legal_aid_directory.tsx
 * @description Location-Matched Free Legal Aid & Pro-Bono Advocate Directory.
 *
 * Renders KanoonSakhi's **"Free Legal Aid & Advocates Near You"** card powered
 * by the user's detected Indian state and centralized `CONFIG.legalAid` entries.
 * Clearly highlights that under Section 12 of the Legal Services Authorities
 * Act, 1987, every woman in India is eligible for free legal aid regardless of
 * income.
 *
 * Use Cases:
 * - Displayed prominently on Screen 2 (`AnalysisView`) alongside the Grounded
 *   Action Plan so users can immediately call, email, or copy verified help.
 * - Displayed in compact mode inside the collapsible FAQ drawer (`src/faq_drawer.tsx`)
 *   so users can reach free legal aid even before uploading evidence.
 * - Matches all 15 state/High Court directories from `CONFIG.legalAid`, with a
 *   clean DLSA/TLSC walk-in fallback for unmapped states.
 */

import { useEffect, useState } from 'react';
import {
  CONFIG,
  type AdvocateContact,
  type NationalLegalAidContact,
  type StateLegalAidDirectory,
} from './config';
import { translateFeeType } from './drawer_i18n';
import { copyPlanToClipboard } from './export_service';
import { logFunctionCall } from './logger';
import { useUiTranslations } from './ui_translator';

/**
 * Matches a detected Indian state string to the corresponding High Court-level
 * advocate directory stored in `CONFIG.legalAid.stateDirectories`.
 *
 * @param stateName - Detected Indian state or UT name (e.g., `'Maharashtra'`, `'West Bengal'`).
 * @returns Matched {@link StateLegalAidDirectory} or `null` for fallback states.
 */
export function getStateLegalAidDirectory(
  stateName?: string | null
): StateLegalAidDirectory | null {
  logFunctionCall('legal_aid_directory.getStateLegalAidDirectory', { stateName });
  if (!stateName) return null;
  const normalized = stateName.trim().toLowerCase();
  return (
    CONFIG.legalAid.stateDirectories.find((dir) =>
      dir.matchStates.some((candidate) => normalized.includes(candidate.toLowerCase()))
    ) || null
  );
}

/**
 * Builds a clean plain-text block of national and state-matched legal aid
 * contacts for inclusion in PDF or `.txt` action plan exports.
 *
 * @param stateName - Detected Indian state or UT name.
 * @returns Formatted multi-line plain-text summary of free legal aid contacts.
 */
export function formatLegalAidContactsAsText(stateName?: string | null): string {
  logFunctionCall('legal_aid_directory.formatLegalAidContactsAsText', { stateName });
  const lines: string[] = [];
  lines.push(CONFIG.legalAid.eligibilityHeading.toUpperCase());
  lines.push(CONFIG.legalAid.eligibilityNote);
  lines.push('');

  lines.push('National Free Legal Aid & Women Helplines:');
  CONFIG.legalAid.nationalContacts.forEach((contact) => {
    const extras: string[] = [];
    if (contact.emails?.length) {
      extras.push(contact.emails.map((e) => `${e.label}: ${e.address}`).join(', '));
    }
    if (contact.website) {
      extras.push(contact.website.label);
    }
    lines.push(
      `• ${contact.name}: ${contact.phone}${extras.length ? ` (${extras.join(' | ')})` : ''}`
    );
  });

  lines.push('');
  const stateDir = getStateLegalAidDirectory(stateName);
  if (stateDir) {
    lines.push(`State / High Court Counsels — ${stateDir.displayRegion} (${stateDir.highCourt}):`);
    stateDir.advocates.forEach((adv) => {
      lines.push(
        `• ${adv.name}${adv.note ? ` (${adv.note})` : ''} — ${adv.feeType}: ${adv.phone}`
      );
    });
  } else {
    lines.push('Local Walk-In Free Legal Aid:');
    lines.push(`• ${CONFIG.legalAid.fallbackGuidance}`);
  }

  lines.push('');
  lines.push(`Note: ${CONFIG.legalAid.sourceDisclaimer}`);
  return lines.join('\n');
}

interface LegalAidDirectoryCardProps {
  stateName?: string | null;
  compact?: boolean;
  allowStateFilter?: boolean;
  langCode?: string;
}

/**
 * Renders the **"Free Legal Aid & Advocates Near You"** card with one-tap
 * Call, Email, Website, and Copy actions styled strictly with Stitch tokens,
 * translated dynamically to `langCode`.
 *
 * @param props - Detected Indian state name, optional compact toggle, optional state filter dropdown, and active language code.
 * @returns Rendered legal aid directory UI component.
 */
export function LegalAidDirectoryCard({
  stateName,
  compact = false,
  allowStateFilter = false,
  langCode = 'en',
}: LegalAidDirectoryCardProps) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const { drawers: t, isTranslating } = useUiTranslations(langCode);
  const detectedDirectory = getStateLegalAidDirectory(stateName);
  const [selectedDirectoryId, setSelectedDirectoryId] = useState<string>(
    detectedDirectory?.id || 'fallback'
  );

  useEffect(() => {
    setSelectedDirectoryId(detectedDirectory?.id || 'fallback');
  }, [detectedDirectory?.id]);

  const stateDirectory = allowStateFilter
    ? selectedDirectoryId === 'fallback'
      ? null
      : CONFIG.legalAid.stateDirectories.find((dir) => dir.id === selectedDirectoryId) ||
        null
    : detectedDirectory;

  const activeRegionLabel = stateDirectory
    ? `${stateDirectory.displayRegion} (${stateDirectory.highCourt})`
    : stateName && !allowStateFilter
    ? `${stateName} (DLSA / TLSC)`
    : 'All-India DLSA / TLSC Fallback';

  const handleCopy = async (key: string, value: string) => {
    logFunctionCall('LegalAidDirectoryCard.handleCopy', { key });
    const ok = await copyPlanToClipboard(value);
    if (ok) {
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey((curr) => (curr === key ? null : curr)), 1600);
    }
  };

  return (
    <section
      aria-label={t.legalAid.title}
      className={`bg-surface-container-low border border-outline-variant rounded-md shadow-sm flex flex-col gap-md ${
        compact ? 'p-md' : 'p-lg'
      }`}
    >
      {/* Header + Section 12 Eligibility Note */}
      <header className="flex flex-col gap-sm">
        <div className="flex flex-wrap items-start justify-between gap-sm">
          <div className="flex items-center gap-sm">
            <span className="w-9 h-9 rounded-sm bg-verified-container text-verified flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                balance
              </span>
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className={`font-title text-on-surface ${compact ? 'text-title-md' : 'text-title-lg'}`}>
                  {t.legalAid.title}
                </h2>
                {isTranslating && (
                  <span className="font-label text-label-sm text-on-surface-variant">
                    {t.translatingLabel}
                  </span>
                )}
              </div>
              <p className="font-body text-label-md text-on-surface-variant">
                {t.legalAid.showingPrefix} {activeRegionLabel} {t.legalAid.showingSuffix}
              </p>
            </div>
          </div>
          {stateName && (
            <span className="inline-flex items-center gap-xs px-sm py-xs rounded-full bg-primary-container text-on-primary-container font-label text-label-sm whitespace-nowrap">
              <span className="material-symbols-outlined text-[13px]" aria-hidden="true">
                location_on
              </span>
              <span>{stateName}</span>
            </span>
          )}
        </div>

        {/* Optional State Filter Dropdown (used in the global Lawyers modal) */}
        {allowStateFilter && (
          <div className="flex flex-wrap items-center gap-2 p-3 rounded-xl bg-surface-container border border-outline-variant">
            <label
              htmlFor="legal-aid-state-filter"
              className="font-label text-label-md text-on-surface whitespace-nowrap"
            >
              {t.legalAid.filterLabel}
            </label>
            <select
              id="legal-aid-state-filter"
              value={selectedDirectoryId}
              onChange={(e) => {
                logFunctionCall('LegalAidDirectoryCard.onStateFilterChange', {
                  directoryId: e.target.value,
                });
                setSelectedDirectoryId(e.target.value);
              }}
              className="flex-1 min-w-[200px] min-h-[38px] px-3 py-1.5 rounded-lg bg-surface-container-low border border-outline-variant font-body text-body-md text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
            >
              {detectedDirectory && (
                <option value={detectedDirectory.id}>
                  ★ {detectedDirectory.displayRegion} — {detectedDirectory.highCourt} ({t.legalAid.detectedTag})
                </option>
              )}
              {CONFIG.legalAid.stateDirectories
                .filter((dir) => dir.id !== detectedDirectory?.id)
                .map((dir) => (
                  <option key={dir.id} value={dir.id}>
                    {dir.displayRegion} — {dir.highCourt}
                  </option>
                ))}
              <option value="fallback">{t.legalAid.fallbackOption}</option>
            </select>
          </div>
        )}

        <div className="p-sm rounded bg-verified-container border border-verified/20 flex items-start gap-xs">
          <span
            className="material-symbols-outlined text-[18px] text-verified shrink-0 mt-0.5"
            aria-hidden="true"
          >
            verified
          </span>
          <p className="font-body text-label-md text-on-verified-container">
            <strong>{t.legalAid.section12Label}</strong> {t.legalAid.section12Note}
          </p>
        </div>
      </header>

      {/* Two-Column Directory on Desktop: National + State/High Court */}
      <div className={`grid grid-cols-1 ${compact ? 'gap-md' : 'lg:grid-cols-2 gap-lg'}`}>
        {/* National Free Legal Aid & Women's Help */}
        <div className="flex flex-col gap-sm">
          <h3 className="font-title text-label-lg text-on-surface">
            {t.legalAid.nationalHeading}
          </h3>
          <div className="flex flex-col divide-y divide-outline-variant/70 border border-outline-variant rounded bg-surface">
            {CONFIG.legalAid.nationalContacts.map((contact: NationalLegalAidContact) => {
              const localized = t.legalAid.nationalContacts[contact.id] || {
                name: contact.name,
                details: contact.details,
                shortTag: contact.name,
              };
              const isEmergency = contact.phone === '112' || contact.phone === '14490';
              return (
                <div
                  key={contact.id}
                  className="p-sm flex flex-col gap-xs"
                >
                  <div className="flex items-start justify-between gap-sm">
                    <div className="min-w-0">
                      <p className="font-label text-label-lg text-on-surface">{localized.name}</p>
                      <p className="font-body text-label-md text-on-surface-variant">
                        {localized.details}
                      </p>
                    </div>
                    <span
                      className={`font-label text-label-lg tabular-nums shrink-0 ${
                        isEmergency ? 'text-emergency' : 'text-primary'
                      }`}
                    >
                      {contact.phone}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-xs pt-0.5">
                    <a
                      href={contact.phoneHref}
                      className={`inline-flex items-center gap-xs min-h-[32px] px-sm py-xs rounded-full font-label text-label-sm whitespace-nowrap ${
                        isEmergency
                          ? 'bg-emergency text-on-emergency hover:opacity-90'
                          : 'bg-primary text-on-primary hover:opacity-90'
                      }`}
                    >
                      <span className="material-symbols-outlined text-[13px]" aria-hidden="true">
                        call
                      </span>
                      <span>
                        {t.legalAid.callPrefix} {contact.phone}
                      </span>
                    </a>
                    <button
                      type="button"
                      onClick={() => handleCopy(contact.id, contact.phone)}
                      className="inline-flex items-center gap-xs min-h-[32px] px-sm py-xs rounded-full bg-surface-container-low border border-outline-variant text-on-surface font-label text-label-sm hover:bg-surface-container cursor-pointer whitespace-nowrap"
                    >
                      <span className="material-symbols-outlined text-[13px]" aria-hidden="true">
                        {copiedKey === contact.id ? 'check' : 'content_copy'}
                      </span>
                      <span>{copiedKey === contact.id ? t.legalAid.copiedBtn : t.legalAid.copyBtn}</span>
                    </button>
                    {contact.emails?.map((email) => {
                      const emailCopyKey = `${contact.id}-${email.address}`;
                      const emailLabel = email.address.includes('chairperson')
                        ? t.legalAid.chairperson
                        : email.address.includes('complaintcell')
                        ? t.legalAid.complaintCell
                        : email.label;
                      return (
                        <div key={email.address} className="inline-flex items-center gap-1">
                          <a
                            href={`mailto:${email.address}`}
                            className="inline-flex items-center gap-xs min-h-[32px] px-sm py-xs rounded-full bg-surface-container-low border border-outline-variant text-on-surface font-label text-label-sm hover:bg-primary-container whitespace-nowrap"
                          >
                            <span className="material-symbols-outlined text-[13px]" aria-hidden="true">
                              mail
                            </span>
                            <span>{emailLabel}</span>
                          </a>
                          <button
                            type="button"
                            onClick={() => handleCopy(emailCopyKey, email.address)}
                            title={`${t.legalAid.copyBtn} ${email.address}`}
                            className="inline-flex items-center justify-center min-h-[32px] px-2 rounded-full bg-surface-container-low border border-outline-variant text-on-surface-variant hover:bg-surface-container cursor-pointer"
                          >
                            <span className="material-symbols-outlined text-[13px]" aria-hidden="true">
                              {copiedKey === emailCopyKey ? 'check' : 'content_copy'}
                            </span>
                          </button>
                        </div>
                      );
                    })}
                    {contact.website && (
                      <a
                        href={contact.website.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-xs min-h-[32px] px-sm py-xs rounded-full bg-verified-container text-on-verified-container font-label text-label-sm hover:opacity-90 whitespace-nowrap"
                      >
                        <span className="material-symbols-outlined text-[13px]" aria-hidden="true">
                          open_in_new
                        </span>
                        <span>{contact.website.label}</span>
                      </a>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* State / High Court-Level Legal Counsels & Pro-Bono Contacts */}
        <div className="flex flex-col gap-sm">
          <h3 className="font-title text-label-lg text-on-surface">
            {stateDirectory
              ? `${stateDirectory.displayRegion} ${t.legalAid.localHeadingSuffix} (${stateDirectory.highCourt})`
              : t.legalAid.fallbackHeading}
          </h3>

          {stateDirectory ? (
            <div className="flex flex-col divide-y divide-outline-variant/70 border border-outline-variant rounded bg-surface">
              {stateDirectory.advocates.map((adv: AdvocateContact) => {
                const copyId = `${stateDirectory.id}-${adv.phone}`;
                const telHref = `tel:${adv.phone.replace(/\s+/g, '')}`;
                return (
                  <div
                    key={copyId}
                    className="p-sm flex flex-wrap items-center justify-between gap-sm"
                  >
                    <div className="min-w-0">
                      <p className="font-label text-label-lg text-on-surface">
                        {adv.name}
                        {adv.note ? (
                          <span className="text-on-surface-variant font-normal"> · {adv.note}</span>
                        ) : null}
                      </p>
                      <p className="font-body text-label-md text-on-surface-variant">
                        {translateFeeType(adv.feeType, t)} ·{' '}
                        <span className="tabular-nums font-medium">{adv.phone}</span>
                      </p>
                    </div>
                    <div className="flex items-center gap-xs shrink-0">
                      <a
                        href={telHref}
                        className="inline-flex items-center gap-xs min-h-[32px] px-sm py-xs rounded-full bg-primary text-on-primary font-label text-label-sm hover:opacity-90 whitespace-nowrap"
                      >
                        <span className="material-symbols-outlined text-[13px]" aria-hidden="true">
                          call
                        </span>
                        <span>{t.legalAid.callBtn}</span>
                      </a>
                      <button
                        type="button"
                        onClick={() => handleCopy(copyId, `${adv.name}: ${adv.phone}`)}
                        className="inline-flex items-center gap-xs min-h-[32px] px-sm py-xs rounded-full bg-surface-container-low border border-outline-variant text-on-surface font-label text-label-sm hover:bg-surface-container cursor-pointer whitespace-nowrap"
                      >
                        <span className="material-symbols-outlined text-[13px]" aria-hidden="true">
                          {copiedKey === copyId ? 'check' : 'content_copy'}
                        </span>
                        <span>{copiedKey === copyId ? t.legalAid.copiedBtn : t.legalAid.copyBtn}</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="p-md rounded border border-outline-variant bg-surface flex flex-col gap-sm">
              <p className="font-body text-body-md text-on-surface">
                {t.legalAid.fallbackGuidance}
              </p>
              <div className="flex flex-wrap gap-xs">
                <a
                  href="tel:15100"
                  className="inline-flex items-center gap-xs min-h-[36px] px-md py-xs rounded-full bg-primary text-on-primary font-label text-label-md hover:opacity-90 whitespace-nowrap"
                >
                  <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                    call
                  </span>
                  <span>{t.legalAid.callNalsaBtn}</span>
                </a>
                <a
                  href="tel:14490"
                  className="inline-flex items-center gap-xs min-h-[36px] px-md py-xs rounded-full bg-surface-container-low border border-emergency text-emergency font-label text-label-md hover:bg-emergency/5 whitespace-nowrap"
                >
                  <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                    call
                  </span>
                  <span>NCW 14490</span>
                </a>
              </div>
            </div>
          )}

          {/* Walk-in note even when state counsel is shown */}
          {stateDirectory && (
            <p className="font-body text-label-sm text-on-surface-variant px-xs">
              {t.legalAid.tipPrefix} <strong className="tabular-nums">15100</strong>
              {t.legalAid.tipSuffix ? ` ${t.legalAid.tipSuffix}` : '.'}
            </p>
          )}
        </div>
      </div>

      {/* Public Directory Disclaimer */}
      <p className="font-body text-label-sm text-on-surface-variant border-t border-outline-variant/60 pt-sm">
        {t.legalAid.sourceDisclaimer}
      </p>
    </section>
  );
}

interface LegalAidModalProps {
  isOpen: boolean;
  onClose: () => void;
  stateName?: string | null;
  langCode?: string;
}

/**
 * Global modal wrapper rendering the **Free Legal Aid & Advocates Directory**
 * directly from any KanoonSakhi screen without completing Step 1 Intake.
 * Pins the detected state at the top when available, provides a full state
 * filter dropdown, and translates automatically to `langCode`.
 *
 * @param props - Visibility state, close handler, optional detected Indian state, and active language code.
 * @returns Rendered modal dialog or `null` when closed.
 */
export function LegalAidModal({
  isOpen,
  onClose,
  stateName,
  langCode = 'en',
}: LegalAidModalProps) {
  const { drawers: t, isTranslating } = useUiTranslations(langCode);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t.legalAid.title}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-on-surface/50 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-surface rounded-2xl shadow-xl border border-outline-variant p-4 md:p-6 flex flex-col gap-3"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-2 pb-1">
          <div className="flex items-center gap-2">
            <span className="font-label text-label-md text-verified">
              {t.legalAid.modalEyebrow}
            </span>
            {isTranslating && (
              <span className="font-label text-label-sm text-on-surface-variant">
                {t.translatingLabel}
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.legalAid.closeAria}
            className="w-9 h-9 rounded-full bg-surface-container border border-outline-variant text-on-surface flex items-center justify-center hover:bg-surface-container-high cursor-pointer shrink-0"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              close
            </span>
          </button>
        </div>
        <LegalAidDirectoryCard
          stateName={stateName}
          allowStateFilter
          langCode={langCode}
        />
      </div>
    </div>
  );
}
