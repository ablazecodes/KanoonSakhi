/**
 * @file src/App.tsx
 * @description Root Application Orchestrator for KanoonSakhi.
 *
 * Connects the mandatory first-screen blocking Location Gate, persistent
 * header with 88-language manual override, dual-layer distress safety banners,
 * one-shot multimodal intake view, and grounded legal analysis action plan.
 *
 * Use Cases:
 * - Enforcing geolocation consent before intake so emergency routing and
 *   instant regional language switching are ready immediately.
 * - Submitting audio blobs, screenshots/PDFs, typed text, language, and state
 *   in a single `POST /api/analyze` call to the server.
 * - Emitting structured `INFO` logs for major app transitions while keeping
 *   binary media safely stripped.
 */

import { useEffect, useRef, useState } from 'react';
import { applyChecklistState, translateAnalysisResult } from './analysis_translator';
import { AnalysisView } from './components/AnalysisView';
import { DistressBanner } from './components/DistressBanner';
import { Header } from './components/Header';
import { IntakeView } from './components/IntakeView';
import { LocationGate } from './components/LocationGate';
import { CONFIG } from './config';
import { QUICK_PROMPTS, type QuickPromptKey } from './data/locales';
import { LegalAidModal } from './legal_aid_directory';
import { logFunctionCall, logInfo } from './logger';
import { detectDistressSignals } from './safety_guardrails';
import { SosHelpModal } from './sos_help_drawer';
import { useUiTranslations } from './ui_translator';
import type {
  EvidenceFile,
  LegalAnalysis,
  LocationContext,
  RecordedAudioPayload,
  SelectedLanguage,
} from './types';

/**
 * Root KanoonSakhi component controlling navigation between the mandatory
 * Location Gate, Screen 1 (Intake), and Screen 2 (Grounded Analysis).
 *
 * @returns Rendered KanoonSakhi application tree.
 */
export default function App() {
  const [location, setLocation] = useState<LocationContext | null>(null);
  const [selectedLanguage, setSelectedLanguage] = useState<SelectedLanguage>({
    code: 'en',
    label: 'English',
  });
  const [autoBadgeText, setAutoBadgeText] = useState<string | null>(null);

  const [view, setView] = useState<'intake' | 'analysis'>('intake');
  const [transcript, setTranscript] = useState('');
  const [recordedAudio, setRecordedAudio] = useState<RecordedAudioPayload | null>(null);
  const [evidenceFile, setEvidenceFile] = useState<EvidenceFile | null>(null);
  const [showIntakeDistress, setShowIntakeDistress] = useState(false);
  const [intakeDistressDismissed, setIntakeDistressDismissed] = useState(false);

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [analysisByLang, setAnalysisByLang] = useState<Record<string, LegalAnalysis>>({});
  const [baseAnalysisLang, setBaseAnalysisLang] = useState<string | null>(null);
  const [checkedChecklistIds, setCheckedChecklistIds] = useState<Record<string, boolean>>({});
  const [isTranslatingResult, setIsTranslatingResult] = useState(false);
  const [resultTranslationError, setResultTranslationError] = useState<string | null>(null);
  const [sosOpen, setSosOpen] = useState(false);
  const [legalAidOpen, setLegalAidOpen] = useState(false);

  const activeResultRequestRef = useRef(0);
  const analysisByLangRef = useRef<Record<string, LegalAnalysis>>({});
  analysisByLangRef.current = analysisByLang;

  const {
    t,
    isTranslating,
    translatingLanguage,
    translationError,
  } = useUiTranslations(selectedLanguage.code);

  const activeLangCode = selectedLanguage.code.trim().toLowerCase();
  const baseAnalysis = baseAnalysisLang ? analysisByLang[baseAnalysisLang] || null : null;
  const rawActiveAnalysis = analysisByLang[activeLangCode] || baseAnalysis;
  const analysis = rawActiveAnalysis
    ? applyChecklistState(rawActiveAnalysis, checkedChecklistIds)
    : null;

  useEffect(() => {
    if (view === 'intake' && !intakeDistressDismissed) {
      setShowIntakeDistress(detectDistressSignals(transcript));
    }
  }, [transcript, view, intakeDistressDismissed]);

  // Swap cached analysis immediately (0ms) or translate on demand when language changes on Results.
  useEffect(() => {
    if (view !== 'analysis' || !baseAnalysisLang) return;
    const sourceAnalysis = analysisByLangRef.current[baseAnalysisLang];
    if (!sourceAnalysis) return;

    if (analysisByLangRef.current[activeLangCode]) {
      setIsTranslatingResult(false);
      setResultTranslationError(null);
      return;
    }

    const requestId = activeResultRequestRef.current + 1;
    activeResultRequestRef.current = requestId;
    setIsTranslatingResult(true);
    setResultTranslationError(null);

    void translateAnalysisResult(sourceAnalysis, selectedLanguage)
      .then((translated) => {
        if (activeResultRequestRef.current !== requestId) return;
        setAnalysisByLang((prev) => ({
          ...prev,
          [activeLangCode]: translated,
        }));
      })
      .catch((err) => {
        if (activeResultRequestRef.current !== requestId) return;
        const message =
          err instanceof Error
            ? err.message
            : `Could not translate results to ${selectedLanguage.label}.`;
        setResultTranslationError(message);
      })
      .finally(() => {
        if (activeResultRequestRef.current !== requestId) return;
        setIsTranslatingResult(false);
      });
  }, [view, activeLangCode, baseAnalysisLang, selectedLanguage]);

  const handleLocationGranted = (resolvedLocation: LocationContext) => {
    logFunctionCall('App.handleLocationGranted', {
      state: resolvedLocation.state,
      lang: resolvedLocation.recommendedLangCode,
    });
    setLocation(resolvedLocation);
    setSelectedLanguage({
      code: resolvedLocation.recommendedLangCode,
      label: resolvedLocation.recommendedLangLabel,
      nativeLabel: resolvedLocation.recommendedNativeLabel,
    });
    setAutoBadgeText(resolvedLocation.recommendedNativeLabel);
  };

  const handleSelectLanguage = (lang: SelectedLanguage, fromAuto = false) => {
    logFunctionCall('App.handleSelectLanguage', { lang, fromAuto });
    setSelectedLanguage(lang);
    if (!fromAuto) {
      setAutoBadgeText(null);
    }
  };

  const handleTranscriptChange = (value: string) => {
    setTranscript(value);
    if (value.trim() === '') {
      setIntakeDistressDismissed(false);
      setShowIntakeDistress(false);
    }
  };

  const handleQuickPrompt = (key: QuickPromptKey) => {
    logFunctionCall('App.handleQuickPrompt', { key });
    const prompt = QUICK_PROMPTS[key];
    setTranscript(prompt.text);
    setIntakeDistressDismissed(false);
    setShowIntakeDistress(prompt.isDistress);
  };

  const handleAnalyze = async () => {
    if (!transcript.trim() && !recordedAudio && !evidenceFile) return;

    const payload = {
      transcript: transcript.trim(),
      audio: recordedAudio
        ? {
            mimeType: recordedAudio.mimeType,
            base64Data: recordedAudio.base64Data,
            durationSeconds: recordedAudio.durationSeconds,
          }
        : null,
      evidence: evidenceFile
        ? {
            name: evidenceFile.name,
            mimeType: evidenceFile.mimeType,
            base64Data: evidenceFile.base64Data,
          }
        : null,
      language: selectedLanguage,
      location,
    };

    logFunctionCall('App.handleAnalyze', {
      endpoint: CONFIG.api.analyzeEndpoint,
      payload,
    });

    setIsAnalyzing(true);
    setErrorMessage(null);

    try {
      const response = await fetch(CONFIG.api.analyzeEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || 'Could not complete legal analysis. Please try again.');
      }

      logInfo('App.handleAnalyze', 'analysis_received', {
        title: data?.title,
        distress_detected: data?.distress_detected,
      });

      const generatedAnalysis = data as LegalAnalysis;
      const generatedLang = selectedLanguage.code.trim().toLowerCase();
      const initialChecked: Record<string, boolean> = {};
      for (const item of generatedAnalysis.evidence_checklist || []) {
        initialChecked[item.id] = Boolean(item.checked);
      }

      activeResultRequestRef.current += 1;
      setAnalysisByLang({ [generatedLang]: generatedAnalysis });
      setBaseAnalysisLang(generatedLang);
      setCheckedChecklistIds(initialChecked);
      setIsTranslatingResult(false);
      setResultTranslationError(null);
      setView('analysis');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Unable to analyze your situation right now.';
      logInfo('App.handleAnalyze', 'analysis_error', { message });
      setErrorMessage(message);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleToggleChecklist = (id: string) => {
    logFunctionCall('App.handleToggleChecklist', { id });
    setCheckedChecklistIds((prev) => ({
      ...prev,
      [id]: !(prev[id] ?? false),
    }));
  };

  const handleStartNewCase = () => {
    logFunctionCall('App.handleStartNewCase', {});
    activeResultRequestRef.current += 1;
    setView('intake');
    setAnalysisByLang({});
    setBaseAnalysisLang(null);
    setCheckedChecklistIds({});
    setIsTranslatingResult(false);
    setResultTranslationError(null);
    setTranscript('');
    setRecordedAudio(null);
    setEvidenceFile(null);
    setErrorMessage(null);
    setShowIntakeDistress(false);
    setIntakeDistressDismissed(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLogoClick = () => {
    logFunctionCall('App.handleLogoClick', { view });
    if (view === 'analysis') {
      setView('intake');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Mandatory blocking first-screen gate until location permission succeeds.
  if (!location) {
    return (
      <>
        <LocationGate
          onLocationGranted={handleLocationGranted}
          onOpenSos={() => setSosOpen(true)}
          onOpenLegalAid={() => setLegalAidOpen(true)}
        />
        <SosHelpModal
          isOpen={sosOpen}
          onClose={() => setSosOpen(false)}
          location={null}
          langCode={selectedLanguage.code}
          onOpenLegalAid={() => setLegalAidOpen(true)}
        />
        <LegalAidModal
          isOpen={legalAidOpen}
          onClose={() => setLegalAidOpen(false)}
          stateName={null}
          langCode={selectedLanguage.code}
        />
      </>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface font-body">
      <Header
        selectedLanguage={selectedLanguage}
        autoBadgeText={autoBadgeText}
        detectedState={location.state}
        onSelectLanguage={handleSelectLanguage}
        onLogoClick={handleLogoClick}
        onOpenSos={() => setSosOpen(true)}
        onOpenLegalAid={() => setLegalAidOpen(true)}
      />

      {view === 'intake' && showIntakeDistress && !intakeDistressDismissed && (
        <DistressBanner
          title={t('ui.immediateSafetyTitle')}
          message={t('ui.immediateSafetyMessage')}
          langCode={selectedLanguage.code}
          dismissible
          onDismiss={() => setIntakeDistressDismissed(true)}
        />
      )}

      {view === 'analysis' && analysis?.distress_detected && (
        <DistressBanner
          title={t('ui.urgentSupportTitle')}
          message={analysis.distress_reason || t('ui.immediateSafetyMessage')}
          langCode={selectedLanguage.code}
        />
      )}

      {view === 'intake' || !analysis ? (
        <IntakeView
          selectedLanguage={selectedLanguage}
          detectedState={location.state}
          transcript={transcript}
          recordedAudio={recordedAudio}
          evidenceFile={evidenceFile}
          isAnalyzing={isAnalyzing}
          errorMessage={errorMessage}
          onTranscriptChange={handleTranscriptChange}
          onRecordedAudioChange={setRecordedAudio}
          onQuickPrompt={handleQuickPrompt}
          onEvidenceChange={setEvidenceFile}
          onAnalyze={handleAnalyze}
          onClearError={() => setErrorMessage(null)}
        />
      ) : (
        <AnalysisView
          analysis={analysis}
          selectedLanguage={selectedLanguage}
          location={location}
          isTranslatingResult={isTranslatingResult}
          resultTranslationError={resultTranslationError}
          onToggleChecklist={handleToggleChecklist}
          onStartNewCase={handleStartNewCase}
        />
      )}

      <SosHelpModal
        isOpen={sosOpen}
        onClose={() => setSosOpen(false)}
        location={location}
        langCode={selectedLanguage.code}
        onOpenLegalAid={() => setLegalAidOpen(true)}
      />
      <LegalAidModal
        isOpen={legalAidOpen}
        onClose={() => setLegalAidOpen(false)}
        stateName={location.state}
        langCode={selectedLanguage.code}
      />

      {isTranslating && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-4 right-4 z-50 inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-primary text-on-primary shadow-lg border border-outline-variant font-label text-label-md"
        >
          <span className="material-symbols-outlined text-[16px] animate-spin" aria-hidden="true">
            progress_activity
          </span>
          <span>{t('header.translatingTo').replace('{language}', translatingLanguage)}</span>
        </div>
      )}

      {!isTranslating && translationError && (
        <div
          role="alert"
          title={translationError}
          className="fixed bottom-4 right-4 z-50 max-w-sm inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-emergency-container text-emergency shadow-lg border border-emergency/40 font-label text-label-md"
        >
          <span className="material-symbols-outlined text-[16px] shrink-0" aria-hidden="true">
            error
          </span>
          <span>{t('header.translationFailed').replace('{language}', translatingLanguage)}</span>
        </div>
      )}
    </div>
  );
}
