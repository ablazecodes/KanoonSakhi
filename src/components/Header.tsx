/**
 * @file src/components/Header.tsx
 * @description Persistent Sticky Header with 88-Language Selector & Disclaimer Strip.
 *
 * Reproduces the Stitch header layout exactly:
 * - Shield-with-scales KanoonSakhi emblem + wordmark
 * - Segmented quick-select language pills (`EN | हि | म | More (88 languages ▾)`)
 * - Searchable dropdown powered directly by `CONFIG.supportedLanguages` (all 88)
 * - Auto-detected regional language badge (`Auto: <native>`)
 * - Persistent inline legal disclaimer strip
 *
 * Use Cases:
 * - Manual language override at any point after the mandatory location gate.
 * - Navigating back to Intake by clicking the KanoonSakhi brand mark.
 */

import { useEffect, useRef, useState } from 'react';
import { CONFIG } from '../config';
import { logFunctionCall } from '../logger';
import { useUiTranslations } from '../ui_translator';
import type { SelectedLanguage } from '../types';

interface HeaderProps {
  selectedLanguage: SelectedLanguage;
  autoBadgeText: string | null;
  detectedState: string | null;
  onSelectLanguage: (lang: SelectedLanguage, fromAuto?: boolean) => void;
  onLogoClick: () => void;
  onOpenSos: () => void;
  onOpenLegalAid: () => void;
}

/**
 * Sticky top bar containing brand identity, 88-language switcher, optional
 * auto-detected location badge, and persistent safety disclaimer strip.
 *
 * @param props - Language state, detected state name, and interaction handlers.
 * @returns Rendered persistent header element.
 */
export function Header({
  selectedLanguage,
  autoBadgeText,
  detectedState,
  onSelectLanguage,
  onLogoClick,
  onOpenSos,
  onOpenLegalAid,
}: HeaderProps) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const {
    ui,
    drawers: tDrawers,
    t,
    isTranslating,
    translatingLanguage,
    translationError,
  } = useUiTranslations(selectedLanguage.code);

  const isPrimary = (CONFIG.quickLanguageCodes as readonly string[]).includes(
    selectedLanguage.code
  );

  const filteredLanguages = CONFIG.supportedLanguages.filter((lang) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.trim().toLowerCase();
    return (
      lang.label.toLowerCase().includes(q) ||
      lang.native.toLowerCase().includes(q) ||
      lang.display.toLowerCase().includes(q) ||
      (lang.region || '').toLowerCase().includes(q)
    );
  });

  useEffect(() => {
    if (dropdownOpen) {
      searchInputRef.current?.focus();
    }
  }, [dropdownOpen]);

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const handleLanguagePick = (lang: SelectedLanguage) => {
    logFunctionCall('Header.handleLanguagePick', { lang });
    onSelectLanguage(lang, false);
    setDropdownOpen(false);
    setSearchQuery('');
  };

  return (
    <header className="sticky top-0 z-30 bg-surface-container-low border-b border-outline-variant">
      <div className="max-w-6xl mx-auto px-3 sm:px-6 py-2 sm:py-3 flex flex-wrap md:flex-nowrap items-center justify-between gap-2 md:gap-3">
        {/* Top Row on Mobile: Logo + Legal Aid + SOS always side by side; Desktop: inline */}
        <div className="w-full md:w-auto flex flex-nowrap items-center justify-between gap-2 min-w-0 md:flex-1">
          <button
            type="button"
            onClick={onLogoClick}
            className="shrink-0 flex items-center gap-2 sm:gap-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm cursor-pointer"
          >
            <span
              className="w-8 h-8 sm:w-10 sm:h-10 rounded bg-primary flex items-center justify-center shrink-0"
              aria-hidden="true"
            >
              <svg
                className="w-4 h-4 sm:w-5 sm:h-5"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M12 2.5L4.5 5.5V11.2C4.5 16.05 7.7 20.48 12 21.75C16.3 20.48 19.5 16.05 19.5 11.2V5.5L12 2.5Z"
                  stroke="#FFFFFF"
                  strokeWidth="1.6"
                  strokeLinejoin="round"
                />
                <path
                  d="M12 6.5V16M8.5 9.5H15.5M7 13L8.5 9.5L10 13H7ZM14 13L15.5 9.5L17 13H14Z"
                  stroke="#D96B43"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
            <span className="font-headline text-base sm:text-title-lg text-on-surface tracking-tight whitespace-nowrap">
              {CONFIG.app.name}
            </span>
          </button>

          {/* Persistent Action Buttons (always single row with logo on mobile) */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 min-w-0">
            <button
              type="button"
              title={tDrawers.header.legalAidFull}
              onClick={() => {
                logFunctionCall('Header.onOpenLegalAid', {});
                onOpenLegalAid();
              }}
              className="inline-flex items-center gap-1 sm:gap-1.5 min-h-[32px] sm:min-h-[34px] px-2.5 sm:px-3 py-1.5 rounded-full bg-verified-container border border-verified/30 text-on-verified-container font-label text-xs sm:text-sm leading-none hover:opacity-90 transition-colors cursor-pointer whitespace-nowrap shrink min-w-0 max-w-[120px] sm:max-w-[180px]"
            >
              <span className="material-symbols-outlined text-[15px] sm:text-[16px] text-verified shrink-0" aria-hidden="true">
                balance
              </span>
              {selectedLanguage.code === 'en' ? (
                <span className="truncate">
                  <span className="hidden sm:inline">Free </span>Legal Aid
                </span>
              ) : (
                <span className="truncate">{tDrawers.header.legalAidShort}</span>
              )}
            </button>

            <button
              type="button"
              title={tDrawers.header.sos}
              onClick={() => {
                logFunctionCall('Header.onOpenSos', {});
                onOpenSos();
              }}
              className="inline-flex items-center gap-1 sm:gap-1.5 min-h-[32px] sm:min-h-[34px] px-2.5 sm:px-3 py-1.5 rounded-full bg-emergency-container border border-emergency/50 text-emergency font-label text-xs sm:text-sm leading-none hover:bg-emergency hover:text-on-emergency transition-colors cursor-pointer whitespace-nowrap shrink min-w-0 max-w-[100px] sm:max-w-[180px]"
            >
              <span className="material-symbols-outlined text-[15px] sm:text-[16px] shrink-0" aria-hidden="true">
                emergency
              </span>
              {selectedLanguage.code === 'en' ? (
                <span className="truncate">
                  SOS<span className="hidden sm:inline"> / Instant Help</span>
                </span>
              ) : (
                <span className="truncate">{tDrawers.header.sos}</span>
              )}
            </button>
          </div>
        </div>

        {/* Language Selector (slim centered row on mobile, inline right on desktop) */}
        <div className="w-full md:w-auto flex items-center justify-center md:justify-end min-w-0">
          {/* Segmented Language Selector Pill */}
          <div className="relative shrink-0 flex items-center gap-1" ref={dropdownRef}>
            <div
              role="group"
              aria-label="Select language"
              className="inline-flex items-center p-1 rounded-full bg-surface-container border border-outline-variant gap-1 shrink-0"
            >
              <button
                type="button"
                onClick={() => handleLanguagePick({ code: 'en', label: 'English' })}
                className={`min-h-[30px] md:min-h-[32px] px-2.5 md:px-3 rounded-full font-label text-sm transition-colors duration-state-change whitespace-nowrap cursor-pointer ${
                  selectedLanguage.code === 'en'
                    ? 'bg-primary text-on-primary'
                    : 'bg-transparent text-on-surface-variant hover:text-on-surface'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() =>
                  handleLanguagePick({ code: 'hi', label: 'Hindi', nativeLabel: 'हिन्दी' })
                }
                className={`min-h-[30px] md:min-h-[32px] px-2.5 md:px-3 rounded-full font-vernacular text-sm transition-colors duration-state-change whitespace-nowrap cursor-pointer ${
                  selectedLanguage.code === 'hi'
                    ? 'bg-primary text-on-primary'
                    : 'bg-transparent text-on-surface-variant hover:text-on-surface'
                }`}
              >
                हि
              </button>
              <button
                type="button"
                onClick={() =>
                  handleLanguagePick({ code: 'mr', label: 'Marathi', nativeLabel: 'मराठी' })
                }
                className={`min-h-[30px] md:min-h-[32px] px-2.5 md:px-3 rounded-full font-vernacular text-sm transition-colors duration-state-change whitespace-nowrap cursor-pointer ${
                  selectedLanguage.code === 'mr'
                    ? 'bg-primary text-on-primary'
                    : 'bg-transparent text-on-surface-variant hover:text-on-surface'
                }`}
              >
                म
              </button>
              <button
                type="button"
                aria-expanded={dropdownOpen}
                aria-controls="lang-dropdown"
                onClick={() => setDropdownOpen((open) => !open)}
                className={`min-h-[30px] md:min-h-[32px] px-2.5 md:px-3 rounded-full font-label text-sm transition-colors duration-state-change inline-flex items-center gap-1 whitespace-nowrap cursor-pointer max-w-[175px] ${
                  !isPrimary
                    ? 'bg-primary text-on-primary'
                    : 'bg-transparent text-on-surface hover:bg-surface-container-low'
                }`}
              >
                <span className="truncate">
                  {!isPrimary
                    ? `${selectedLanguage.label} ▾`
                    : `More (${CONFIG.app.totalSupportedLanguagesCount}) ▾`}
                </span>
              </button>
              {autoBadgeText && (
                <span
                  title={detectedState ? `Detected region: ${detectedState}` : 'Auto-detected language'}
                  className="hidden xl:inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-verified-container text-on-verified-container font-vernacular text-label-sm whitespace-nowrap shrink-0 max-w-[130px]"
                >
                  <span className="material-symbols-outlined text-[13px] shrink-0" aria-hidden="true">
                    location_on
                  </span>
                  <span className="truncate">Auto: {autoBadgeText}</span>
                </span>
              )}
            </div>

          {dropdownOpen && (
            <div
              id="lang-dropdown"
              className="absolute right-0 mt-xs w-72 bg-surface-container-low border border-outline-variant rounded-md shadow-md p-sm z-40 flex flex-col gap-sm"
            >
              <div className="flex items-center justify-between gap-xs px-xs">
                <span className="font-label text-label-sm text-verified">
                  Live + Transcribe 1 • {CONFIG.app.totalSupportedLanguagesCount} languages
                </span>
                <span className="font-label text-label-sm text-on-surface-variant">Auto-detect</span>
              </div>
              <div className="relative">
                <span
                  className="material-symbols-outlined text-[16px] text-on-surface-variant absolute left-2.5 top-2.5"
                  aria-hidden="true"
                >
                  search
                </span>
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={`Search ${CONFIG.app.totalSupportedLanguagesCount} languages...`}
                  className="w-full pl-8 pr-sm py-xs rounded-sm bg-surface border border-outline-variant font-body text-body-md text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                />
              </div>
              <ul
                role="listbox"
                className="max-h-56 overflow-y-auto divide-y divide-outline-variant/50 font-body text-body-md"
              >
                {filteredLanguages.map((lang) => (
                  <li key={lang.code}>
                    <button
                      type="button"
                      onClick={() =>
                        handleLanguagePick({
                          code: lang.code,
                          label: lang.label,
                          nativeLabel: lang.native,
                        })
                      }
                      className={`w-full text-left px-sm py-xs rounded-sm cursor-pointer transition-colors ${
                        selectedLanguage.code === lang.code
                          ? 'bg-primary-container text-on-primary-container font-medium'
                          : 'hover:bg-primary-container text-on-surface'
                      }`}
                    >
                      {lang.display}
                    </button>
                  </li>
                ))}
                {filteredLanguages.length === 0 && (
                  <li className="px-sm py-sm text-label-md text-on-surface-variant text-center">
                    No matching language found
                  </li>
                )}
              </ul>
            </div>
          )}
          </div>
        </div>
      </div>

      {/* Inline Safety Disclaimer Strip */}
      <div
        role="region"
        aria-label="Legal disclaimer"
        className="flex flex-wrap items-center justify-center gap-1.5 px-3 py-1.5 sm:px-6 bg-surface-container border-t border-outline-variant text-on-surface-variant"
      >
        <span className="material-symbols-outlined text-[14px] sm:text-[15px] text-primary shrink-0" aria-hidden="true">
          info
        </span>
        <p className="font-body text-[11px] sm:text-xs text-center leading-tight">
          {ui.disclaimer}
        </p>
        {isTranslating && (
          <span
            role="status"
            aria-live="polite"
            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm whitespace-nowrap shrink-0"
          >
            <span className="material-symbols-outlined text-[13px] animate-spin" aria-hidden="true">
              progress_activity
            </span>
            <span>{t('header.translatingTo').replace('{language}', translatingLanguage)}</span>
          </span>
        )}
        {!isTranslating && translationError && (
          <span
            role="alert"
            title={translationError}
            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emergency-container text-emergency border border-emergency/30 font-label text-label-sm whitespace-nowrap shrink-0"
          >
            <span className="material-symbols-outlined text-[13px]" aria-hidden="true">
              error
            </span>
            <span>{t('header.translationFailed').replace('{language}', translatingLanguage)}</span>
          </span>
        )}
      </div>
    </header>
  );
}
