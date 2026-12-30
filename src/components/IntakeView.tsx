/**
 * @file src/components/IntakeView.tsx
 * @description Screen 1 — Frictionless One-Shot Multimodal Intake View.
 *
 * Faithfully reproduces the Stitch Laptop (1440px) and Mobile intake screens
 * while wiring live one-shot multimodal capture:
 * - Voice Intake card using `startVoiceRecording()` from `src/voice_capture.ts`
 *   to capture a raw browser audio blob sent natively to Gemini in ONE call.
 * - Optional typed/editable statement box and 3 quick example prompt chips.
 * - Upload Evidence card using `packageEvidenceFile()` from `src/image_upload.ts`
 *   for WhatsApp screenshots, notices, and PDFs (up to 10 MB).
 * - Compact collapsible **Quick Legal Rights & FAQs** drawer (`src/faq_drawer.tsx`).
 * - Primary "Analyze My Situation" button disabled until audio, text, or evidence
 *   is supplied.
 */

import { useEffect, useRef, useState, type ChangeEvent, type DragEvent } from 'react';
import { CONFIG } from '../config';
import { QUICK_PROMPTS, type QuickPromptKey } from '../data/locales';
import { useUiTranslations } from '../ui_translator';
import { FaqDrawer } from '../faq_drawer';
import { formatFileSize, packageEvidenceFile } from '../image_upload';
import { logFunctionCall } from '../logger';
import type { EvidenceFile, RecordedAudioPayload, SelectedLanguage } from '../types';
import {
  formatRecordingTimer,
  startVoiceRecording,
  type VoiceRecordingSession,
} from '../voice_capture';

interface IntakeViewProps {
  selectedLanguage: SelectedLanguage;
  detectedState?: string | null;
  transcript: string;
  recordedAudio: RecordedAudioPayload | null;
  evidenceFile: EvidenceFile | null;
  isAnalyzing: boolean;
  errorMessage: string | null;
  onTranscriptChange: (value: string) => void;
  onRecordedAudioChange: (audio: RecordedAudioPayload | null) => void;
  onQuickPrompt: (key: QuickPromptKey) => void;
  onEvidenceChange: (file: EvidenceFile | null) => void;
  onAnalyze: () => void;
  onClearError: () => void;
}

/**
 * Renders Screen 1 (Speak or Upload) with live one-shot audio recording,
 * screenshot/PDF dropzone, quick prompts, and the collapsible FAQ drawer.
 *
 * @param props - Controlled intake state and action callbacks.
 * @returns Rendered Stitch-faithful Intake screen.
 */
export function IntakeView({
  selectedLanguage,
  detectedState,
  transcript,
  recordedAudio,
  evidenceFile,
  isAnalyzing,
  errorMessage,
  onTranscriptChange,
  onRecordedAudioChange,
  onQuickPrompt,
  onEvidenceChange,
  onAnalyze,
  onClearError,
}: IntakeViewProps) {
  const { ui: t } = useUiTranslations(selectedLanguage.code);

  const [isRecording, setIsRecording] = useState(false);
  const [recStatus, setRecStatus] = useState<string>(t.tapToSpeak);
  const [seconds, setSeconds] = useState(0);
  const [showTranscriptEditor, setShowTranscriptEditor] = useState(Boolean(transcript));
  const [localError, setLocalError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const timerRef = useRef<number | null>(null);
  const sessionRef = useRef<VoiceRecordingSession | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isRecording && !recordedAudio && !transcript) {
      setRecStatus(t.tapToSpeak);
    }
  }, [t.tapToSpeak, isRecording, recordedAudio, transcript]);

  useEffect(() => {
    if (transcript) {
      setShowTranscriptEditor(true);
    }
  }, [transcript]);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearInterval(timerRef.current);
      sessionRef.current?.cancel();
    };
  }, []);

  const stopTimer = () => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  // Reads only refs, so the recording timer can call it without a stale `isRecording`.
  const stopRecording = async () => {
    const session = sessionRef.current;
    if (!session) return;
    sessionRef.current = null;
    stopTimer();
    setIsRecording(false);
    try {
      const audioPayload = await session.stop();
      if (audioPayload) {
        onRecordedAudioChange(audioPayload);
        setSeconds(audioPayload.durationSeconds);
        setRecStatus(t.voiceReady);
      } else {
        setRecStatus(t.tapToSpeak);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to save recorded audio.';
      setLocalError(msg);
      setRecStatus(t.tapToSpeak);
    }
  };

  const handleToggleRecording = async () => {
    logFunctionCall('IntakeView.handleToggleRecording', { isRecording });
    if (isAnalyzing) return;
    setLocalError(null);
    onClearError();

    if (isRecording) {
      await stopRecording();
      return;
    }

    try {
      const session = await startVoiceRecording();
      sessionRef.current = session;
      setIsRecording(true);
      setSeconds(0);
      setRecStatus(t.listening);
      onRecordedAudioChange(null);

      let elapsed = 0;
      timerRef.current = window.setInterval(() => {
        elapsed += 1;
        setSeconds(elapsed);
        if (elapsed >= CONFIG.media.maxRecordingSeconds) {
          void stopRecording();
        }
      }, 1000);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Microphone permission was denied or unavailable. You can type your situation below or choose a quick example.';
      setLocalError(message);
      setShowTranscriptEditor(true);
      setRecStatus(t.tapToSpeak);
    }
  };

  const handleQuickChip = (key: QuickPromptKey) => {
    logFunctionCall('IntakeView.handleQuickChip', { key });
    setLocalError(null);
    onClearError();
    onRecordedAudioChange(null);
    onQuickPrompt(key);
    setShowTranscriptEditor(true);
    setRecStatus(t.sampleLoaded);
    setSeconds(18);
  };

  const handleSelectedFile = async (file: File) => {
    logFunctionCall('IntakeView.handleSelectedFile', { name: file.name, size: file.size });
    setLocalError(null);
    onClearError();
    try {
      const packaged = await packageEvidenceFile(file);
      onEvidenceChange(packaged);
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : 'Could not load uploaded file.');
    }
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      void handleSelectedFile(file);
    }
    event.target.value = '';
  };

  const handleDrop = (event: DragEvent<HTMLButtonElement>) => {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer.files?.[0];
    if (file) {
      void handleSelectedFile(file);
    }
  };

  const canAnalyze =
    (transcript.trim().length > 0 || recordedAudio !== null || evidenceFile !== null) &&
    !isRecording &&
    !isAnalyzing;
  const activeError = errorMessage || localError;

  return (
    <main className="flex-1 max-w-5xl w-full mx-auto px-md md:px-xl py-lg md:py-2xl flex flex-col gap-lg md:gap-xl">
      {/* Hero & 3-Step Progress */}
      <section className="flex flex-col md:items-center md:text-center gap-md md:gap-lg">
        <h1 className="font-display text-display-lg-mobile md:text-display-lg text-on-surface max-w-2xl text-balance">
          {t.hero}
        </h1>

        <nav
          aria-label="Case progress"
          className="w-full max-w-4xl grid grid-cols-3 gap-1.5 md:gap-2 bg-surface-container p-1.5 rounded border border-outline-variant"
        >
          <div className="flex items-center justify-center gap-1.5 md:gap-2 px-2.5 md:px-4 py-1.5 md:py-2 rounded-sm bg-primary text-on-primary min-w-0">
            <span className="w-5 h-5 md:w-6 md:h-6 rounded-full bg-accent text-on-accent font-label text-label-sm md:text-label-md flex items-center justify-center shrink-0 tabular-nums">
              1
            </span>
            <span className="font-label text-xs md:text-sm leading-snug text-center">
              {t.step1}
            </span>
          </div>
          <div className="flex items-center justify-center gap-1.5 md:gap-2 px-2.5 md:px-4 py-1.5 md:py-2 rounded-sm text-on-surface-variant min-w-0">
            <span className="w-5 h-5 md:w-6 md:h-6 rounded-full bg-surface-container-high text-on-surface-variant font-label text-label-sm md:text-label-md flex items-center justify-center shrink-0 tabular-nums">
              2
            </span>
            <span className="font-label text-xs md:text-sm leading-snug text-center">
              {t.step2}
            </span>
          </div>
          <div className="flex items-center justify-center gap-1.5 md:gap-2 px-2.5 md:px-4 py-1.5 md:py-2 rounded-sm text-on-surface-variant min-w-0">
            <span className="w-5 h-5 md:w-6 md:h-6 rounded-full bg-surface-container-high text-on-surface-variant font-label text-label-sm md:text-label-md flex items-center justify-center shrink-0 tabular-nums">
              3
            </span>
            <span className="font-label text-xs md:text-sm leading-snug text-center">
              {t.step3}
            </span>
          </div>
        </nav>
      </section>

      {/* Side-by-Side Intake Cards */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-md md:gap-lg items-stretch">
        {/* Card 1: Voice Intake Card */}
        <article className="h-full bg-surface-container-low border border-outline-variant rounded-md p-lg md:p-xl shadow-sm flex flex-col items-center text-center justify-between gap-md md:gap-lg">
          <header className="flex flex-col gap-xs">
            <h2 className="font-title text-title-lg text-on-surface">{t.voiceTitle}</h2>
            <p className="font-body text-body-md text-on-surface-variant">{t.voiceSub}</p>
          </header>

          {/* Large Animated Microphone Button */}
          <div className="relative flex items-center justify-center my-sm">
            <span
              className={`absolute w-24 h-24 md:w-28 md:h-28 rounded-full bg-accent pointer-events-none ${
                isRecording ? 'mic-pulse-ring-active' : 'mic-pulse-ring'
              }`}
              aria-hidden="true"
            />
            <button
              type="button"
              onClick={handleToggleRecording}
              disabled={isAnalyzing}
              aria-label={isRecording ? 'Stop voice recording' : 'Start voice recording'}
              className={`relative z-10 w-24 h-24 md:w-28 md:h-28 rounded-full flex items-center justify-center shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 transition-transform duration-state-change active:scale-95 cursor-pointer ${
                isRecording
                  ? 'bg-emergency text-on-emergency'
                  : 'bg-accent text-on-accent hover:opacity-95'
              } disabled:opacity-70 disabled:cursor-wait`}
            >
              <span className="material-symbols-outlined text-[36px] md:text-[42px]" aria-hidden="true">
                {isRecording ? 'stop' : 'mic'}
              </span>
            </button>
          </div>

          {/* Live Waveform Visualizer + Recording Timer */}
          <div
            className={`w-full flex items-center justify-between gap-md px-md py-sm rounded bg-surface-container border border-outline-variant ${
              isRecording ? 'recording' : ''
            }`}
          >
            <div className="flex items-center gap-1 h-6" aria-hidden="true">
              {[
                { h: 'h-3', delay: '0.0s' },
                { h: 'h-5', delay: '0.15s' },
                { h: 'h-4', delay: '0.3s' },
                { h: 'h-6', delay: '0.45s' },
                { h: 'h-3', delay: '0.2s' },
                { h: 'h-5', delay: '0.35s' },
                { h: 'h-4', delay: '0.5s' },
                { h: 'h-3', delay: '0.1s' },
              ].map((bar, idx) => (
                <span
                  key={idx}
                  className={`wave-bar w-1 ${bar.h} rounded-full bg-accent`}
                  style={{ animationDelay: bar.delay }}
                />
              ))}
            </div>
            <span className="font-label text-label-md text-on-surface-variant">{recStatus}</span>
            <span className="font-label text-label-md text-on-surface tabular-nums">
              {formatRecordingTimer(seconds)}
            </span>
          </div>

          {/* Recorded One-Shot Audio Blob Ready Pill */}
          {recordedAudio && (
            <div className="w-full flex items-center justify-between gap-sm p-sm rounded bg-verified-container border border-verified/30 text-left">
              <div className="flex items-center gap-sm min-w-0">
                <span className="material-symbols-outlined text-[20px] text-verified shrink-0" aria-hidden="true">
                  graphic_eq
                </span>
                <div className="min-w-0">
                  <p className="font-label text-label-md text-on-verified-container truncate">
                    One-shot voice recording ready
                  </p>
                  <p className="font-body text-label-sm text-on-verified-container/80 tabular-nums">
                    {formatRecordingTimer(recordedAudio.durationSeconds)} •{' '}
                    {formatFileSize(recordedAudio.byteSize)} • Sent natively to analyzer
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  onRecordedAudioChange(null);
                  setSeconds(0);
                  setRecStatus(t.tapToSpeak);
                }}
                aria-label="Remove recorded audio"
                className="inline-flex items-center justify-center w-8 h-8 rounded-full text-on-verified-container hover:bg-verified/10 cursor-pointer shrink-0"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  close
                </span>
              </button>
            </div>
          )}

          {/* Optional Written / Sample Statement Box */}
          {showTranscriptEditor ? (
            <div className="w-full text-left p-md rounded bg-primary-container border border-primary/20 flex flex-col gap-xs">
              <div className="flex items-center justify-between gap-xs">
                <label
                  htmlFor="transcript-editor"
                  className="font-label text-label-md text-on-primary-container"
                >
                  {t.capturedLabel}
                </label>
                {transcript && (
                  <button
                    type="button"
                    onClick={() => {
                      onTranscriptChange('');
                      if (!recordedAudio) {
                        setRecStatus(t.tapToSpeak);
                        setSeconds(0);
                      }
                    }}
                    className="font-label text-label-sm text-primary hover:underline cursor-pointer"
                  >
                    Clear
                  </button>
                )}
              </div>
              <textarea
                id="transcript-editor"
                rows={3}
                value={transcript}
                onChange={(e) => onTranscriptChange(e.target.value)}
                placeholder={t.typePlaceholder}
                className="w-full bg-surface-container-low/80 border border-primary/20 rounded-sm p-sm font-body text-body-md text-on-primary-container focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary resize-none"
              />
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setShowTranscriptEditor(true)}
              className="w-full text-left font-label text-label-sm text-on-surface-variant hover:text-primary transition-colors cursor-pointer"
            >
              {t.orTypeHint}
            </button>
          )}

          {/* Quick Example Prompts */}
          <div className="w-full flex flex-col gap-xs text-left">
            <span className="font-label text-label-md text-on-surface-variant">
              {t.quickPromptsLabel}
            </span>
            <div className="flex flex-wrap gap-xs">
              {(
                [
                  { key: 'wages', label: t.promptWages },
                  { key: 'harassment', label: t.promptHarassment },
                  { key: 'maternity', label: t.promptMaternity },
                ] as const
              ).map((chip) => {
                const isSelected = transcript === QUICK_PROMPTS[chip.key].text;
                return (
                  <button
                    key={chip.key}
                    type="button"
                    onClick={() => handleQuickChip(chip.key)}
                    className={`min-h-[36px] px-md py-xs rounded-full border font-label text-label-md transition-colors duration-state-change cursor-pointer ${
                      isSelected
                        ? 'bg-primary-container border-primary text-on-primary-container'
                        : 'bg-surface-container border-outline-variant text-on-surface hover:border-primary hover:bg-primary-container'
                    }`}
                  >
                    {chip.label}
                  </button>
                );
              })}
            </div>
          </div>
        </article>

        {/* Card 2: Upload Evidence Card */}
        <article className="h-full bg-surface-container-low border border-outline-variant rounded-md p-lg md:p-xl shadow-sm flex flex-col justify-between gap-md md:gap-lg">
          <header className="flex items-start justify-between gap-sm">
            <div>
              <h2 className="font-title text-title-lg text-on-surface">{t.uploadTitle}</h2>
              <p className="font-body text-body-md text-on-surface-variant">{t.uploadSub}</p>
            </div>
            <span className="material-symbols-outlined text-[24px] text-primary shrink-0" aria-hidden="true">
              upload_file
            </span>
          </header>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp,application/pdf"
            onChange={handleFileChange}
            className="hidden"
          />

          {/* Dashed Dropzone */}
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            className={`flex-1 w-full min-h-[140px] md:min-h-[200px] p-lg md:p-xl rounded border-2 border-dashed flex flex-col items-center justify-center text-center gap-sm transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary cursor-pointer ${
              isDragging
                ? 'border-primary bg-primary-container/60'
                : 'border-outline-variant bg-surface hover:border-primary hover:bg-primary-container/40'
            }`}
          >
            <span className="material-symbols-outlined text-[32px] md:text-[36px] text-primary" aria-hidden="true">
              add_photo_alternate
            </span>
            <span className="font-body text-body-md text-on-surface-variant max-w-xs">
              {t.dropzoneText}
            </span>
            <span className="font-label text-label-sm text-on-surface-variant">
              {t.dropzoneHint}
            </span>
          </button>

          {/* Thumbnail Preview Area */}
          {evidenceFile && (
            <div className="flex items-center justify-between gap-sm p-sm rounded bg-surface-container border border-outline-variant">
              <div className="flex items-center gap-sm min-w-0">
                {evidenceFile.previewUrl ? (
                  <img
                    src={evidenceFile.previewUrl}
                    alt={evidenceFile.name}
                    className="w-11 h-11 rounded-sm object-cover border border-outline-variant shrink-0"
                  />
                ) : (
                  <div className="w-11 h-11 rounded-sm bg-verified-container border border-verified/20 flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-[22px] text-verified" aria-hidden="true">
                      picture_as_pdf
                    </span>
                  </div>
                )}
                <div className="min-w-0">
                  <p className="font-label text-label-md text-on-surface truncate">
                    {evidenceFile.name}
                  </p>
                  <p className="font-body text-label-sm text-on-surface-variant tabular-nums">
                    {evidenceFile.mimeType === 'application/pdf' ? 'PDF ready' : 'Screenshot ready'} •{' '}
                    {formatFileSize(evidenceFile.size)}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onEvidenceChange(null)}
                aria-label="Remove uploaded file"
                className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-surface-container-low border border-outline-variant text-on-surface-variant hover:text-on-surface shrink-0 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  close
                </span>
              </button>
            </div>
          )}
        </article>
      </section>

      {/* Inline Error Banner */}
      {activeError && (
        <div
          role="alert"
          className="max-w-2xl w-full mx-auto p-md rounded bg-emergency-container border border-emergency/40 flex items-start justify-between gap-sm"
        >
          <div className="flex items-start gap-sm">
            <span className="material-symbols-outlined text-[18px] text-emergency shrink-0 mt-0.5" aria-hidden="true">
              error
            </span>
            <p className="font-body text-body-md text-on-emergency-container">{activeError}</p>
          </div>
          <button
            type="button"
            onClick={() => {
              setLocalError(null);
              onClearError();
            }}
            aria-label="Dismiss error"
            className="text-emergency p-xs cursor-pointer shrink-0"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              close
            </span>
          </button>
        </div>
      )}

      {/* Bottom Primary CTA */}
      <div className="flex justify-center pt-xs md:pt-sm">
        <button
          type="button"
          disabled={!canAnalyze}
          onClick={onAnalyze}
          className={`w-full max-w-md inline-flex items-center justify-center gap-sm min-h-[52px] px-lg md:px-xl py-sm rounded font-label text-label-lg transition-colors duration-state-change ${
            canAnalyze
              ? 'bg-primary text-on-primary hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary cursor-pointer'
              : isAnalyzing
              ? 'bg-primary text-on-primary opacity-90 cursor-wait'
              : 'bg-surface-container-high text-on-surface-variant opacity-60 cursor-not-allowed'
          }`}
        >
          <span
            className={`material-symbols-outlined text-[20px] ${isAnalyzing ? 'animate-spin' : ''}`}
            aria-hidden="true"
          >
            {isAnalyzing ? 'progress_activity' : 'auto_awesome'}
          </span>
          <span>{isAnalyzing ? t.analyzing : t.analyze}</span>
        </button>
      </div>

      {/* Collapsible Quick Legal Rights & FAQs Drawer */}
      <div className="pt-sm pb-lg md:pb-0">
        <FaqDrawer langCode={selectedLanguage.code} stateName={detectedState} />
      </div>
    </main>
  );
}
