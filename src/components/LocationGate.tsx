/**
 * @file src/components/LocationGate.tsx
 * @description Mandatory Blocking First-Screen Location Gate Component.
 *
 * Displays on initial load before the user enters the KanoonSakhi workspace.
 * Clearly communicates the two reasons location access is required:
 * 1. Connecting emergency help and local authorities (`112`, `181`, Local
 *    Committee / NCW) rapidly if needed.
 * 2. Instantly switching the app into the user's regional Indian language
 *    (e.g., Maharashtra → Marathi, West Bengal → Bengali, Tamil Nadu → Tamil).
 *
 * Use Cases:
 * - Primary **"Enable Location & Continue"** action invoking
 *   `requestMandatoryLocation()` from `src/location_language.ts`.
 * - Helpful retry screen with step-by-step browser settings guidance if the
 *   user denies or blocks location access.
 * - Preserves the exact Stitch surface, primary navy, terracotta, and verified
 *   teal design tokens.
 */

import { useState } from 'react';
import { CONFIG } from '../config';
import { requestMandatoryLocation, type LocationErrorCode } from '../location_language';
import { logFunctionCall } from '../logger';
import { getEmergencyHelplines, getSafetyDisclaimer } from '../safety_guardrails';
import type { LocationContext } from '../types';

interface LocationGateProps {
  onLocationGranted: (location: LocationContext) => void;
}

/**
 * Full-screen mandatory geolocation gate blocking app intake until coordinates
 * are successfully resolved and reverse-geocoded to an Indian state.
 *
 * @param props - Callback triggered once location is granted and mapped.
 * @returns Rendered Stitch-styled blocking gate view.
 */
export function LocationGate({ onLocationGranted }: LocationGateProps) {
  const [isRequesting, setIsRequesting] = useState(false);
  const [errorCode, setErrorCode] = useState<LocationErrorCode | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const helplines = getEmergencyHelplines();

  const handleEnableLocation = async () => {
    logFunctionCall('LocationGate.handleEnableLocation', {});
    setIsRequesting(true);
    setErrorCode(null);
    setErrorMessage(null);

    const result = await requestMandatoryLocation();
    setIsRequesting(false);

    if (result.ok && result.location) {
      onLocationGranted(result.location);
      return;
    }

    setErrorCode(result.errorCode || 'unavailable');
    setErrorMessage(
      result.errorMessage || 'Unable to verify your location. Please enable location and retry.'
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface font-body">
      {/* Minimal Brand Header */}
      <header className="bg-surface-container-low border-b border-outline-variant">
        <div className="max-w-5xl mx-auto px-md md:px-xl py-sm md:py-md flex items-center justify-between gap-sm">
          <div className="flex items-center gap-sm">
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
            <span className="font-headline text-title-lg text-on-surface tracking-tight">
              {CONFIG.app.name}
            </span>
          </div>
          <span className="font-label text-label-sm text-on-surface-variant hidden sm:inline">
            {CONFIG.app.totalSupportedLanguagesCount} Languages Supported
          </span>
        </div>
        <div className="flex items-center justify-center gap-xs px-md py-xs bg-surface-container border-t border-outline-variant text-on-surface-variant">
          <span className="material-symbols-outlined text-[15px] text-primary shrink-0" aria-hidden="true">
            info
          </span>
          <p className="font-body text-label-md text-center">{getSafetyDisclaimer('en')}</p>
        </div>
      </header>

      {/* Centered Blocking Gate Card */}
      <main className="min-h-[calc(100vh-120px)] w-full flex items-center justify-center p-6">
        <section className="w-full max-w-lg mx-auto bg-white rounded-2xl shadow-lg border border-slate-200 p-8 text-center flex flex-col gap-6">
          <div className="flex flex-col items-center text-center gap-3">
            <span className="w-16 h-16 rounded-full bg-primary-container text-primary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[32px]" aria-hidden="true">
                {errorCode ? 'location_off' : 'location_on'}
              </span>
            </span>
            <h1 className="font-headline text-headline-md-mobile md:text-headline-md text-on-surface text-balance leading-tight">
              {errorCode ? 'Location Access Required to Continue' : 'Enable Location to Start KanoonSakhi'}
            </h1>
            <p className="font-body text-body-md text-on-surface-variant max-w-md mx-auto leading-relaxed">
              Location is required before entering so we can keep you safe, connect nearby help, and speak your language immediately.
            </p>
          </div>

          {/* Three Core Reasons */}
          <ul className="flex flex-col gap-3 text-left">
            <li className="flex items-start gap-3 p-4 rounded-xl bg-surface-container border border-outline-variant">
              <span className="material-symbols-outlined text-[22px] text-emergency shrink-0 mt-0.5" aria-hidden="true">
                emergency
              </span>
              <div className="min-w-0 flex-1">
                <h2 className="font-title text-title-md text-on-surface">
                  Immediate Emergency Help
                </h2>
                <p className="font-body text-body-md text-on-surface-variant mt-0.5">
                  Routes urgent support and local authorities ({helplines.map((h) => h.phone).join(', ')}, Local Committee / NCW) to your state right away.
                </p>
              </div>
            </li>

            <li className="flex items-start gap-3 p-4 rounded-xl bg-surface-container border border-outline-variant">
              <span className="material-symbols-outlined text-[22px] text-verified shrink-0 mt-0.5" aria-hidden="true">
                translate
              </span>
              <div className="min-w-0 flex-1">
                <h2 className="font-title text-title-md text-on-surface">
                  Instant Regional Language
                </h2>
                <p className="font-body text-body-md text-on-surface-variant mt-0.5">
                  Switches automatically to your Indian state language (e.g., Maharashtra → Marathi, West Bengal → Bengali, Tamil Nadu → Tamil). You can change it anytime in the header.
                </p>
              </div>
            </li>

            <li className="flex items-start gap-3 p-4 rounded-xl bg-surface-container border border-outline-variant">
              <span className="material-symbols-outlined text-[22px] text-primary shrink-0 mt-0.5" aria-hidden="true">
                balance
              </span>
              <div className="min-w-0 flex-1">
                <h2 className="font-title text-title-md text-on-surface">
                  Nearby Free Legal Aid
                </h2>
                <p className="font-body text-body-md text-on-surface-variant mt-0.5">
                  Matches you with NALSA ({CONFIG.legalAid.nationalContacts[0]?.phone || '15100'}), State Legal Services, and High Court pro-bono advocates near your state.
                </p>
              </div>
            </li>
          </ul>

          {/* Blocked / Denied Retry Instructions */}
          {errorCode && (
            <div
              role="alert"
              className="p-4 rounded-xl bg-emergency-container border border-emergency/50 flex flex-col gap-2 text-left"
            >
              <div className="flex items-start gap-2.5">
                <span className="material-symbols-outlined text-[20px] text-emergency shrink-0 mt-0.5" aria-hidden="true">
                  error
                </span>
                <p className="font-body text-body-md text-on-emergency-container font-medium">
                  {errorMessage}
                </p>
              </div>
              <div className="pl-7 text-label-md text-on-emergency-container/90 space-y-1">
                <p className="font-semibold">How to re-enable location:</p>
                <ol className="list-decimal pl-4 space-y-1 font-normal">
                  <li>Click the lock or site-info icon next to your browser address bar.</li>
                  <li>Find <strong>Location</strong> and switch it to <strong>Allow</strong>.</li>
                  <li>Also confirm your device GPS / Location Services are turned on, then tap <strong>Retry Location Access</strong> below.</li>
                </ol>
              </div>
            </div>
          )}

          {/* Primary Action Button */}
          <button
            type="button"
            disabled={isRequesting}
            onClick={handleEnableLocation}
            className="w-full inline-flex items-center justify-center gap-2 min-h-[52px] px-6 py-3 rounded-xl bg-primary text-on-primary font-label text-label-lg hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 transition-colors duration-state-change cursor-pointer disabled:opacity-75 disabled:cursor-wait"
          >
            <span
              className={`material-symbols-outlined text-[20px] ${isRequesting ? 'animate-spin' : ''}`}
              aria-hidden="true"
            >
              {isRequesting ? 'progress_activity' : errorCode ? 'refresh' : 'my_location'}
            </span>
            <span>
              {isRequesting
                ? 'Detecting location...'
                : errorCode
                ? 'Retry Location Access'
                : 'Enable Location & Continue'}
            </span>
          </button>

          {/* Always-Accessible Emergency Helplines Footer */}
          <div className="pt-4 border-t border-outline-variant flex flex-wrap items-center justify-center gap-2">
            <span className="font-label text-label-sm text-on-surface-variant">
              Need immediate help?
            </span>
            {helplines.map((hl) => (
              <a
                key={hl.id}
                href={hl.href}
                className="inline-flex items-center gap-1 min-h-[32px] px-3 py-1 rounded-full bg-emergency-container border border-emergency/40 text-emergency font-label text-label-sm hover:bg-emergency/10 whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-[13px]" aria-hidden="true">
                  call
                </span>
                <span>{hl.shortLabel}</span>
              </a>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
