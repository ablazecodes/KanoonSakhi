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

import { useState } from 'react';
import {
  CONFIG,
  type AdvocateContact,
  type NationalLegalAidContact,
  type StateLegalAidDirectory,
} from './config';
import { copyPlanToClipboard } from './export_service';
import { logFunctionCall } from './logger';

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
}

/**
 * Renders the **"Free Legal Aid & Advocates Near You"** card with one-tap
 * Call, Email, Website, and Copy actions styled strictly with Stitch tokens.
 *
 * @param props - Detected Indian state name and optional compact layout toggle.
 * @returns Rendered legal aid directory UI component.
 */
export function LegalAidDirectoryCard({
  stateName,
  compact = false,
}: LegalAidDirectoryCardProps) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const stateDirectory = getStateLegalAidDirectory(stateName);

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
      aria-label="Free Legal Aid and Advocates Near You"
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
              <h2 className={`font-title text-on-surface ${compact ? 'text-title-md' : 'text-title-lg'}`}>
                Free Legal Aid &amp; Advocates Near You
              </h2>
              <p className="font-body text-label-md text-on-surface-variant">
                {stateName
                  ? `Showing National + ${stateDirectory ? `${stateDirectory.displayRegion} (${stateDirectory.highCourt})` : `${stateName} (DLSA / TLSC)`} contacts`
                  : 'Showing National Free Legal Aid & Women Helpline contacts'}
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

        <div className="p-sm rounded bg-verified-container border border-verified/20 flex items-start gap-xs">
          <span
            className="material-symbols-outlined text-[18px] text-verified shrink-0 mt-0.5"
            aria-hidden="true"
          >
            verified
          </span>
          <p className="font-body text-label-md text-on-verified-container">
            <strong>Section 12 Eligibility:</strong> {CONFIG.legalAid.eligibilityNote}
          </p>
        </div>
      </header>

      {/* Two-Column Directory on Desktop: National + State/High Court */}
      <div className={`grid grid-cols-1 ${compact ? 'gap-md' : 'lg:grid-cols-2 gap-lg'}`}>
        {/* National Free Legal Aid & Women's Help */}
        <div className="flex flex-col gap-sm">
          <h3 className="font-title text-label-lg text-on-surface">
            National Free Legal Aid &amp; Helplines
          </h3>
          <div className="flex flex-col divide-y divide-outline-variant/70 border border-outline-variant rounded bg-surface">
            {CONFIG.legalAid.nationalContacts.map((contact: NationalLegalAidContact) => {
              const isEmergency = contact.phone === '112' || contact.phone === '14490';
              return (
                <div
                  key={contact.id}
                  className="p-sm flex flex-col gap-xs"
                >
                  <div className="flex items-start justify-between gap-sm">
                    <div className="min-w-0">
                      <p className="font-label text-label-lg text-on-surface">{contact.name}</p>
                      <p className="font-body text-label-md text-on-surface-variant">
                        {contact.details}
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
                      <span>Call {contact.phone}</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => handleCopy(contact.id, contact.phone)}
                      className="inline-flex items-center gap-xs min-h-[32px] px-sm py-xs rounded-full bg-surface-container-low border border-outline-variant text-on-surface font-label text-label-sm hover:bg-surface-container cursor-pointer whitespace-nowrap"
                    >
                      <span className="material-symbols-outlined text-[13px]" aria-hidden="true">
                        {copiedKey === contact.id ? 'check' : 'content_copy'}
                      </span>
                      <span>{copiedKey === contact.id ? 'Copied' : 'Copy'}</span>
                    </button>
                    {contact.emails?.map((email) => (
                      <a
                        key={email.address}
                        href={`mailto:${email.address}`}
                        className="inline-flex items-center gap-xs min-h-[32px] px-sm py-xs rounded-full bg-surface-container-low border border-outline-variant text-on-surface font-label text-label-sm hover:bg-primary-container whitespace-nowrap"
                      >
                        <span className="material-symbols-outlined text-[13px]" aria-hidden="true">
                          mail
                        </span>
                        <span>{email.label}</span>
                      </a>
                    ))}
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
              ? `${stateDirectory.displayRegion} Counsels (${stateDirectory.highCourt})`
              : 'Local District Legal Services (DLSA / TLSC)'}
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
                        {adv.feeType} · <span className="tabular-nums font-medium">{adv.phone}</span>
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
                        <span>Call</span>
                      </a>
                      <button
                        type="button"
                        onClick={() => handleCopy(copyId, `${adv.name}: ${adv.phone}`)}
                        className="inline-flex items-center gap-xs min-h-[32px] px-sm py-xs rounded-full bg-surface-container-low border border-outline-variant text-on-surface font-label text-label-sm hover:bg-surface-container cursor-pointer whitespace-nowrap"
                      >
                        <span className="material-symbols-outlined text-[13px]" aria-hidden="true">
                          {copiedKey === copyId ? 'check' : 'content_copy'}
                        </span>
                        <span>{copiedKey === copyId ? 'Copied' : 'Copy'}</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="p-md rounded border border-outline-variant bg-surface flex flex-col gap-sm">
              <p className="font-body text-body-md text-on-surface">
                {CONFIG.legalAid.fallbackGuidance}
              </p>
              <div className="flex flex-wrap gap-xs">
                <a
                  href="tel:15100"
                  className="inline-flex items-center gap-xs min-h-[36px] px-md py-xs rounded-full bg-primary text-on-primary font-label text-label-md hover:opacity-90 whitespace-nowrap"
                >
                  <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                    call
                  </span>
                  <span>Call NALSA 15100</span>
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
              Tip: You can also request a free panel lawyer at your nearest DLSA / TLSC helpdesk or call NALSA on <strong className="tabular-nums">15100</strong>.
            </p>
          )}
        </div>
      </div>

      {/* Public Directory Disclaimer */}
      <p className="font-body text-label-sm text-on-surface-variant border-t border-outline-variant/60 pt-sm">
        {CONFIG.legalAid.sourceDisclaimer}
      </p>
    </section>
  );
}
