/**
 * @file src/location_language.ts
 * @description Geolocation Gate Logic, Reverse-Geocoding & State-to-Language Mapper.
 *
 * Manages mandatory location detection on initial load so KanoonSakhi can:
 * 1. Prepare region-aware emergency and Local Committee / Labour Commissioner context.
 * 2. Instantly switch the app language to the user's regional Indian language
 *    (e.g., Maharashtra → Marathi, West Bengal → Bengali, Tamil Nadu → Tamil).
 *
 * Use Cases:
 * - Triggering `navigator.geolocation.getCurrentPosition` from the blocking
 *   first-screen Location Gate button ("Enable Location & Continue").
 * - Reverse-geocoding GPS coordinates into an Indian state/UT using the
 *   centralized bounding rules in `CONFIG.stateLanguageMap` (zero fragile
 *   external API failures).
 * - Returning clear, actionable error states (`permission_denied`, `unavailable`,
 *   `timeout`) so the UI can show a helpful browser-settings retry screen.
 */

import { CONFIG } from './config';
import { logFunctionCall, logInfo } from './logger';
import type { LocationContext } from './types';

/**
 * Error codes returned when mandatory location detection cannot complete.
 */
export type LocationErrorCode = 'unsupported' | 'permission_denied' | 'unavailable' | 'timeout';

/**
 * Result union returned by {@link requestMandatoryLocation}.
 */
export interface LocationRequestResult {
  ok: boolean;
  location?: LocationContext;
  errorCode?: LocationErrorCode;
  errorMessage?: string;
}

/**
 * Reverse-geocodes GPS latitude/longitude coordinates into an Indian state/UT
 * and its recommended regional language using `CONFIG.stateLanguageMap`.
 *
 * @param latitude - Decimal latitude returned by the browser Geolocation API.
 * @param longitude - Decimal longitude returned by the browser Geolocation API.
 * @returns Structured {@link LocationContext} with state name and language metadata.
 */
export function reverseGeocodeIndianState(
  latitude: number,
  longitude: number
): LocationContext {
  logFunctionCall('location_language.reverseGeocodeIndianState', { latitude, longitude });

  const sortedRules = [...CONFIG.stateLanguageMap].sort((a, b) => b.priority - a.priority);
  const matched =
    sortedRules.find(
      (rule) =>
        latitude >= rule.latMin &&
        latitude <= rule.latMax &&
        longitude >= rule.lngMin &&
        longitude <= rule.lngMax
    ) || sortedRules[sortedRules.length - 1];

  const context: LocationContext = {
    latitude,
    longitude,
    state: matched.state,
    recommendedLangCode: matched.code,
    recommendedLangLabel: matched.languageLabel,
    recommendedNativeLabel: matched.nativeLabel,
    detectedAt: new Date().toISOString(),
  };

  logInfo('location_language.reverseGeocodeIndianState', 'state_resolved', context);
  return context;
}

/**
 * Converts a browser `GeolocationPositionError` into a friendly error state
 * with clear instructions for re-enabling location access.
 *
 * @param error - Browser geolocation error object.
 * @returns Normalized error code and human-readable guidance string.
 */
export function mapGeolocationError(error: GeolocationPositionError): {
  errorCode: LocationErrorCode;
  errorMessage: string;
} {
  logFunctionCall('location_language.mapGeolocationError', {
    code: error.code,
    message: error.message,
  });

  if (error.code === error.PERMISSION_DENIED) {
    return {
      errorCode: 'permission_denied',
      errorMessage:
        'Location permission is blocked in your browser. Please allow Location access in site settings and tap Retry.',
    };
  }
  if (error.code === error.TIMEOUT) {
    return {
      errorCode: 'timeout',
      errorMessage:
        'Location detection timed out. Please ensure GPS/Location services are switched on and tap Retry.',
    };
  }
  return {
    errorCode: 'unavailable',
    errorMessage:
      'Your device could not determine your location right now. Please check Location settings and tap Retry.',
  };
}

/**
 * Requests the user's current position via `navigator.geolocation`, reverse-
 * geocodes their Indian state, and returns the recommended regional language.
 *
 * @param timeoutMs - Maximum milliseconds to wait for GPS coordinates (default 10000).
 * @returns Promise resolving to {@link LocationRequestResult}.
 */
export function requestMandatoryLocation(timeoutMs = 10000): Promise<LocationRequestResult> {
  logFunctionCall('location_language.requestMandatoryLocation', { timeoutMs });

  return new Promise((resolve) => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      const result: LocationRequestResult = {
        ok: false,
        errorCode: 'unsupported',
        errorMessage:
          'Geolocation is not supported in this browser. Please open KanoonSakhi in a modern browser with location enabled.',
      };
      logInfo('location_language.requestMandatoryLocation', 'unsupported', result);
      resolve(result);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        const location = reverseGeocodeIndianState(latitude, longitude);
        try {
          localStorage.setItem(CONFIG.app.geoStorageKey, JSON.stringify(location));
        } catch {
          // Ignore storage quota / sandbox restrictions cleanly.
        }
        const result: LocationRequestResult = { ok: true, location };
        logInfo('location_language.requestMandatoryLocation', 'granted', {
          state: location.state,
          recommendedLangCode: location.recommendedLangCode,
        });
        resolve(result);
      },
      (geoError) => {
        const mapped = mapGeolocationError(geoError);
        const result: LocationRequestResult = { ok: false, ...mapped };
        logInfo('location_language.requestMandatoryLocation', 'denied_or_failed', result);
        resolve(result);
      },
      {
        enableHighAccuracy: false,
        timeout: timeoutMs,
        maximumAge: 60000,
      }
    );
  });
}

/**
 * Option entry presented in the manual Indian state fallback dropdown when
 * browser geolocation is blocked or sandboxed (e.g., inside preview iframes).
 */
export interface ManualStateOption {
  value: string;
  label: string;
  recommendedLangCode: string;
  recommendedLangLabel: string;
  recommendedNativeLabel: string;
}

/**
 * Ordered list of Indian states offered in the manual fallback selector.
 * Matches every High Court directory in `CONFIG.legalAid.stateDirectories`
 * plus an `Other` pan-India DLSA/TLSC fallback.
 */
const MANUAL_STATE_ORDER: ReadonlyArray<{
  value: string;
  lookupState: string;
  label: string;
}> = [
  { value: 'Maharashtra', lookupState: 'Maharashtra', label: 'Maharashtra' },
  { value: 'Delhi', lookupState: 'Delhi', label: 'Delhi' },
  { value: 'Karnataka', lookupState: 'Karnataka', label: 'Karnataka' },
  { value: 'Tamil Nadu', lookupState: 'Tamil Nadu', label: 'Tamil Nadu' },
  { value: 'West Bengal', lookupState: 'West Bengal', label: 'West Bengal' },
  { value: 'Uttar Pradesh', lookupState: 'Uttar Pradesh', label: 'Uttar Pradesh' },
  { value: 'Gujarat', lookupState: 'Gujarat', label: 'Gujarat' },
  { value: 'Telangana', lookupState: 'Telangana', label: 'Telangana' },
  { value: 'Andhra Pradesh', lookupState: 'Andhra Pradesh', label: 'Andhra Pradesh' },
  { value: 'Kerala', lookupState: 'Kerala', label: 'Kerala' },
  { value: 'Bihar', lookupState: 'Bihar', label: 'Bihar' },
  { value: 'Punjab & Haryana', lookupState: 'Punjab', label: 'Punjab & Haryana' },
  { value: 'Rajasthan', lookupState: 'Rajasthan', label: 'Rajasthan' },
  { value: 'Assam', lookupState: 'Assam', label: 'Assam' },
  { value: 'Madhya Pradesh', lookupState: 'Madhya Pradesh', label: 'Madhya Pradesh' },
  { value: 'Other', lookupState: 'India (Default Region)', label: 'Other' },
];

/**
 * Returns the ordered list of manual Indian state fallback options enriched
 * with each state's regional language mapping from `CONFIG.stateLanguageMap`.
 *
 * @returns Array of {@link ManualStateOption} records for the fallback dropdown.
 */
export function getManualStateOptions(): ManualStateOption[] {
  logFunctionCall('location_language.getManualStateOptions', {});
  const defaultRule =
    CONFIG.stateLanguageMap[CONFIG.stateLanguageMap.length - 1];

  return MANUAL_STATE_ORDER.map((entry) => {
    const rule =
      CONFIG.stateLanguageMap.find((r) => r.state === entry.lookupState) ||
      defaultRule;
    return {
      value: entry.value,
      label: entry.label,
      recommendedLangCode: rule.code,
      recommendedLangLabel: rule.languageLabel,
      recommendedNativeLabel: rule.nativeLabel,
    };
  });
}

/**
 * Builds a {@link LocationContext} from a manually selected Indian state so
 * users in sandboxed preview iframes (where `navigator.geolocation` is blocked
 * by Permissions Policy) receive the exact same regional language and local
 * free legal aid contacts as GPS detection.
 *
 * @param selectedState - State label chosen from {@link getManualStateOptions}.
 * @returns Structured {@link LocationContext} matching the GPS contract.
 */
export function buildManualLocationContext(selectedState: string): LocationContext {
  logFunctionCall('location_language.buildManualLocationContext', { selectedState });

  const options = getManualStateOptions();
  const matched =
    options.find((opt) => opt.value === selectedState) ||
    options[options.length - 1];

  const ruleLookup =
    MANUAL_STATE_ORDER.find((entry) => entry.value === matched.value)?.lookupState ||
    'India (Default Region)';
  const rule = CONFIG.stateLanguageMap.find((r) => r.state === ruleLookup);

  const latitude = rule ? Number(((rule.latMin + rule.latMax) / 2).toFixed(4)) : 20.5937;
  const longitude = rule ? Number(((rule.lngMin + rule.lngMax) / 2).toFixed(4)) : 78.9629;

  const context: LocationContext = {
    latitude,
    longitude,
    state: matched.value === 'Other' ? 'India (Default Region)' : matched.value,
    recommendedLangCode: matched.recommendedLangCode,
    recommendedLangLabel: matched.recommendedLangLabel,
    recommendedNativeLabel: matched.recommendedNativeLabel,
    detectedAt: new Date().toISOString(),
  };

  try {
    localStorage.setItem(CONFIG.app.geoStorageKey, JSON.stringify(context));
  } catch {
    // Ignore storage quota / sandbox restrictions cleanly.
  }

  logInfo('location_language.buildManualLocationContext', 'manual_state_selected', {
    state: context.state,
    recommendedLangCode: context.recommendedLangCode,
  });
  return context;
}
