/**
 * @file src/components/DistressBanner.tsx
 * @description Emergency Distress Support Banner Component.
 *
 * Surfaces tap-to-call Indian emergency helplines sourced from the centralized
 * registry in `src/safety_guardrails.ts` (`112 Emergency`, `181 Women Helpline`,
 * and `NCW`) whenever client-side keyword screening or Gemini analysis detects
 * harassment, retaliation, threats, or unsafe conditions.
 *
 * Use Cases:
 * - Dismissible safety banner during intake (`IntakeView`).
 * - Persistent high-visibility banner during grounded analysis (`AnalysisView`).
 */

import { getEmergencyHelplines } from '../safety_guardrails';

interface DistressBannerProps {
  title?: string;
  message?: string;
  dismissible?: boolean;
  onDismiss?: () => void;
  className?: string;
}

/**
 * Renders the emergency distress alert strip with verified tap-to-call chips.
 *
 * @param props - Heading copy, contextual message, and optional dismiss callback.
 * @returns Rendered Stitch-styled emergency banner.
 */
export function DistressBanner({
  title = 'Immediate Safety Support',
  message = 'If you feel unsafe right now, tap a helpline for immediate free support.',
  dismissible = false,
  onDismiss,
  className = '',
}: DistressBannerProps) {
  const helplines = getEmergencyHelplines();

  return (
    <div className={`max-w-5xl w-full mx-auto px-md md:px-xl mt-md md:mt-lg ${className}`}>
      <div
        role="region"
        aria-label="Emergency distress support"
        className="p-md bg-emergency-container border border-emergency rounded flex flex-col md:flex-row md:items-center justify-between gap-sm md:gap-md"
      >
        <div className="flex items-start md:items-center justify-between gap-sm">
          <div className="flex items-start md:items-center gap-sm">
            <span
              className="material-symbols-outlined text-[20px] md:text-[22px] text-emergency shrink-0 mt-0.5 md:mt-0"
              aria-hidden="true"
            >
              emergency
            </span>
            <div>
              <h2 className="font-title text-label-lg text-emergency">{title}</h2>
              <p className="font-body text-label-md text-on-emergency-container">{message}</p>
            </div>
          </div>
          {dismissible && onDismiss && (
            <button
              type="button"
              onClick={onDismiss}
              aria-label="Dismiss emergency banner"
              className="md:hidden text-emergency p-xs cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                close
              </span>
            </button>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-xs md:gap-sm">
          {helplines.map((hl) => (
            <a
              key={hl.id}
              href={hl.href}
              className={`inline-flex items-center gap-xs min-h-[36px] px-md py-xs rounded-full font-label text-label-md whitespace-nowrap ${
                hl.primary
                  ? 'bg-emergency text-on-emergency hover:opacity-90'
                  : 'bg-surface-container-low border border-emergency text-emergency hover:bg-emergency/5'
              }`}
            >
              <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                call
              </span>
              <span>{hl.label}</span>
            </a>
          ))}
          {dismissible && onDismiss && (
            <button
              type="button"
              onClick={onDismiss}
              aria-label="Dismiss emergency banner"
              className="hidden md:inline-flex text-emergency p-xs cursor-pointer hover:opacity-75"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                close
              </span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
