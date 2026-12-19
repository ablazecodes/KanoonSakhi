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
import { getSafetyDisclaimer } from '../safety_guardrails';
import type { SelectedLanguage } from '../types';

interface HeaderProps {
  selectedLanguage: SelectedLanguage;
  autoBadgeText: string | null;
  detectedState: string | null;
  onSelectLanguage: (lang: SelectedLanguage, fromAuto?: boolean) => void;
  onLogoClick: () => void;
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
}: HeaderProps) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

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
      <div className="max-w-5xl mx-auto px-md md:px-xl py-sm md:py-md flex flex-wrap items-center justify-between gap-sm md:gap-md">
        <button
          type="button"
          onClick={onLogoClick}
          className="flex items-center gap-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm min-w-0 cursor-pointer"
        >
          <span
            className="w-9 h-9 md:w-10 md:h-10 rounded bg-primary flex items-center justify-center shrink-0"
            aria-hidden="true"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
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
          <span className="font-headline text-title-lg text-on-surface tracking-tight whitespace-nowrap">
            {CONFIG.app.name}
          </span>
        </button>

        {/* Segmented Language Selector Pill */}
        <div className="relative shrink-0" ref={dropdownRef}>
          <div
            role="group"
            aria-label="Select language"
            className="inline-flex items-center p-xs rounded-full bg-surface-container border border-outline-variant gap-xs"
          >
            <button
              type="button"
              onClick={() => handleLanguagePick({ code: 'en', label: 'English' })}
              className={`min-h-[32px] md:min-h-[36px] px-sm md:px-md rounded-full font-label text-label-md transition-colors duration-state-change whitespace-nowrap cursor-pointer ${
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
              className={`min-h-[32px] md:min-h-[36px] px-sm md:px-md rounded-full font-vernacular text-label-md transition-colors duration-state-change whitespace-nowrap cursor-pointer ${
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
              className={`min-h-[32px] md:min-h-[36px] px-sm md:px-md rounded-full font-vernacular text-label-md transition-colors duration-state-change whitespace-nowrap cursor-pointer ${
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
              className={`min-h-[32px] md:min-h-[36px] px-sm md:px-md rounded-full font-label text-label-md transition-colors duration-state-change inline-flex items-center gap-xs whitespace-nowrap cursor-pointer ${
                !isPrimary
                  ? 'bg-primary text-on-primary'
                  : 'bg-transparent text-on-surface hover:bg-surface-container-low'
              }`}
            >
              <span>
                {!isPrimary
                  ? `${selectedLanguage.label} ▾`
                  : `More (${CONFIG.app.totalSupportedLanguagesCount} languages ▾)`}
              </span>
            </button>
            {autoBadgeText && (
              <span
                title={detectedState ? `Detected region: ${detectedState}` : 'Auto-detected language'}
                className="hidden sm:inline-flex items-center gap-xs px-sm py-xs rounded-full bg-verified-container text-on-verified-container font-vernacular text-label-sm whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-[13px]" aria-hidden="true">
                  location_on
                </span>
                <span>Auto: {autoBadgeText}</span>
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

      {/* Inline Safety Disclaimer Strip */}
      <div
        role="region"
        aria-label="Legal disclaimer"
        className="flex items-center justify-center gap-xs md:gap-sm px-md md:px-xl py-xs md:py-sm bg-surface-container border-t border-outline-variant text-on-surface-variant"
      >
        <span className="material-symbols-outlined text-[15px] md:text-[16px] text-primary shrink-0" aria-hidden="true">
          info
        </span>
        <p className="font-body text-label-md text-center">
          {getSafetyDisclaimer(selectedLanguage.code)}
        </p>
      </div>
    </header>
  );
}
