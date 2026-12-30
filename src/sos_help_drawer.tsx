/**
 * @file src/sos_help_drawer.tsx
 * @description Always-Accessible Localized SOS & Instant Help Drawer/Modal.
 *
 * Provides immediate, calm crisis support from any KanoonSakhi screen —
 * including the blocking Location Gate before entering, Step 1 Intake, and
 * the Step 2 Grounded Analysis view — automatically translated to the user's
 * active selected language (instant for EN/HI/MR, cached Gemini translation
 * for all other supported languages).
 *
 * Use Cases:
 * - One-tap calling for `112` (Emergency), `181` (Women Helpline), `14490`
 *   (NCW 24×7), `15100` (NALSA Free Legal Aid), and `1930` (Cyber Crime).
 * - One-tap copy of a localized SOS / Location WhatsApp/SMS help message
 *   (including detected Indian state and coordinates when available).
 * - Brief localized guidance cards for One-Stop Crisis Centres (OSC),
 *   DLSA / TLSC walk-in legal aid, and online filing via SHe-Box or `nalsa.gov.in`.
 */

import { useEffect, useState } from 'react';
import { CONFIG } from './config';
import {
  getStaticDrawerTranslations,
  type DrawerTranslations,
} from './drawer_i18n';
import { copyPlanToClipboard } from './export_service';
import { logFunctionCall } from './logger';
import { useUiTranslations } from './ui_translator';
import type { LocationContext } from './types';

/**
 * Generates a calm, ready-to-send localized SOS / location message template
 * suitable for WhatsApp or SMS, automatically including state and GPS coordinates
 * when known.
 *
 * @param location - Optional resolved user location from GPS or manual state selection.
 * @param translations - Optional active {@link DrawerTranslations} bundle.
 * @returns Plain-text SOS message template ready for clipboard copy.
 */
export function buildSosMessage(
  location?: LocationContext | null,
  translations?: DrawerTranslations
): string {
  logFunctionCall('sos_help_drawer.buildSosMessage', {
    hasLocation: Boolean(location),
    state: location?.state,
  });

  const t = translations || getStaticDrawerTranslations('en');
  const lines = [t.sos.messageTemplate.urgentLine];

  if (location) {
    lines.push(`${t.sos.messageTemplate.regionPrefix} ${location.state}`);
    if (
      typeof location.latitude === 'number' &&
      typeof location.longitude === 'number'
    ) {
      lines.push(
        `${t.sos.messageTemplate.approxLocationPrefix} https://maps.google.com/?q=${location.latitude},${location.longitude}`
      );
    } else {
      lines.push(t.sos.messageTemplate.missingLocationLine);
    }
  } else {
    lines.push(t.sos.messageTemplate.missingLocationLine);
  }

  lines.push(t.sos.messageTemplate.fallbackCallLine);
  return lines.join('\n');
}

interface SosHelpModalProps {
  isOpen: boolean;
  onClose: () => void;
  location?: LocationContext | null;
  langCode?: string;
  onOpenLegalAid: () => void;
}

/**
 * Renders the calm, high-contrast **SOS & Instant Help** modal/drawer accessible
 * from the persistent header on every screen, translated to `langCode`.
 *
 * @param props - Visibility state, close handler, optional location, active language, and legal-aid switch handler.
 * @returns Rendered modal dialog or `null` when closed.
 */
export function SosHelpModal({
  isOpen,
  onClose,
  location,
  langCode = 'en',
  onOpenLegalAid,
}: SosHelpModalProps) {
  const [copiedSos, setCopiedSos] = useState(false);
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

  const handleCopySos = async () => {
    logFunctionCall('SosHelpModal.handleCopySos', {
      hasLocation: Boolean(location),
      langCode,
    });
    const message = buildSosMessage(location, t);
    const ok = await copyPlanToClipboard(message);
    if (ok) {
      setCopiedSos(true);
      window.setTimeout(() => setCopiedSos(false), 2200);
    }
  };

  const handleSwitchToLegalAid = () => {
    logFunctionCall('SosHelpModal.handleSwitchToLegalAid', {});
    onClose();
    onOpenLegalAid();
  };

  const copyDescription = location && location.latitude !== null
    ? t.sos.copySectionWithLocation.replace('{state}', location.state)
    : t.sos.copySectionNoLocation;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="sos-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-on-surface/50 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-surface-container-low border border-outline-variant rounded-2xl shadow-xl p-6 flex flex-col gap-5"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Row */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-10 h-10 rounded-full bg-emergency-container border border-emergency/30 text-emergency flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
                emergency
              </span>
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 id="sos-modal-title" className="font-headline text-title-lg text-on-surface">
                  {t.sos.title}
                </h2>
                {isTranslating && (
                  <span className="text-label-sm text-on-surface-variant font-label">
                    {t.translatingLabel}
                  </span>
                )}
              </div>
              <p className="font-body text-label-md text-on-surface-variant">
                {t.sos.subtitle}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.sos.closeAria}
            className="w-9 h-9 rounded-full bg-surface-container border border-outline-variant text-on-surface flex items-center justify-center hover:bg-surface-container-high cursor-pointer shrink-0"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        {/* One-Tap Call Chips */}
        <section aria-label={t.sos.oneTapHeading} className="flex flex-col gap-2.5">
          <h3 className="font-title text-label-lg text-on-surface">
            {t.sos.oneTapHeading}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {CONFIG.legalAid.nationalContacts.map((contact) => {
              const localized = t.legalAid.nationalContacts[contact.id] || {
                name: contact.name,
                details: contact.details,
                shortTag: contact.name,
              };
              const isHighPriority =
                contact.phone === '112' ||
                contact.phone === '181' ||
                contact.phone === '14490';
              return (
                <a
                  key={contact.id}
                  href={contact.phoneHref}
                  className={`flex items-center justify-between gap-2 px-4 py-3 rounded-xl border transition-colors ${
                    isHighPriority
                      ? 'bg-emergency-container border-emergency/40 text-on-emergency-container hover:bg-emergency/10'
                      : 'bg-primary-container border-primary/20 text-on-primary-container hover:opacity-90'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={`material-symbols-outlined text-[20px] shrink-0 ${
                        isHighPriority ? 'text-emergency' : 'text-primary'
                      }`}
                      aria-hidden="true"
                    >
                      call
                    </span>
                    <div className="min-w-0">
                      <p className="font-label text-label-md text-on-surface truncate">
                        {localized.name}
                      </p>
                      <p className="font-body text-label-sm text-on-surface-variant truncate">
                        {localized.shortTag}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`font-headline text-title-md tabular-nums shrink-0 ${
                      isHighPriority ? 'text-emergency' : 'text-primary'
                    }`}
                  >
                    {contact.phone}
                  </span>
                </a>
              );
            })}
          </div>
        </section>

        {/* Copy Help / Location Message */}
        <section className="p-4 rounded-xl bg-surface-container border border-outline-variant flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-title text-label-lg text-on-surface">
                {t.sos.copySectionTitle}
              </h3>
              <p className="font-body text-label-md text-on-surface-variant">
                {copyDescription}
              </p>
            </div>
            <button
              type="button"
              onClick={handleCopySos}
              className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-4 py-2 rounded-full bg-primary text-on-primary font-label text-label-md hover:opacity-90 cursor-pointer whitespace-nowrap shrink-0"
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                {copiedSos ? 'check' : 'content_copy'}
              </span>
              <span>{copiedSos ? t.sos.copiedBtn : t.sos.copyBtn}</span>
            </button>
          </div>
        </section>

        {/* Instant-Action Guidance Cards */}
        <section aria-label={t.sos.optionsHeading} className="flex flex-col gap-2.5">
          <h3 className="font-title text-label-lg text-on-surface">
            {t.sos.optionsHeading}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {CONFIG.sos.instantHelpCards.map((card) => {
              const localizedCard =
                t.sos.cards[card.id as keyof typeof t.sos.cards] || {
                  title: card.title,
                  description: card.description,
                };
              return (
                <div
                  key={card.id}
                  className="p-3.5 rounded-xl bg-surface border border-outline-variant flex flex-col gap-2"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="material-symbols-outlined text-[20px] text-verified shrink-0"
                      aria-hidden="true"
                    >
                      {card.icon}
                    </span>
                    <h4 className="font-title text-label-md text-on-surface leading-snug">
                      {localizedCard.title}
                    </h4>
                  </div>
                  <p className="font-body text-label-sm text-on-surface-variant leading-relaxed flex-1">
                    {localizedCard.description}
                  </p>
                  {card.id === 'online-filing' && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      <a
                        href={CONFIG.sos.sheBoxUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-verified-container text-on-verified-container font-label text-label-sm hover:opacity-90 whitespace-nowrap"
                      >
                        <span>SHe-Box</span>
                        <span className="material-symbols-outlined text-[12px]" aria-hidden="true">
                          open_in_new
                        </span>
                      </a>
                      <a
                        href={CONFIG.sos.nalsaUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm hover:opacity-90 whitespace-nowrap"
                      >
                        <span>nalsa.gov.in</span>
                        <span className="material-symbols-outlined text-[12px]" aria-hidden="true">
                          open_in_new
                        </span>
                      </a>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Footer cross-link */}
        <div className="pt-3 border-t border-outline-variant flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={handleSwitchToLegalAid}
            className="inline-flex items-center gap-1.5 font-label text-label-md text-verified hover:underline cursor-pointer"
          >
            <span className="material-symbols-outlined text-[17px]" aria-hidden="true">
              balance
            </span>
            <span>{t.sos.browseDirectoryLink}</span>
          </button>
          <span className="font-body text-label-sm text-on-surface-variant">
            {t.sos.publicContactsFooter}
          </span>
        </div>
      </div>
    </div>
  );
}
