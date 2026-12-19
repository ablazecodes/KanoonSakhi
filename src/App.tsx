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

import { useEffect, useState } from 'react';
import { AnalysisView } from './components/AnalysisView';
import { DistressBanner } from './components/DistressBanner';
import { Header } from './components/Header';
import { IntakeView } from './components/IntakeView';
import { LocationGate } from './components/LocationGate';
import { CONFIG } from './config';
import { QUICK_PROMPTS, type QuickPromptKey } from './data/locales';
import { logFunctionCall, logInfo } from './logger';
import { detectDistressSignals } from './safety_guardrails';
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
  const [analysis, setAnalysis] = useState<LegalAnalysis | null>(null);

  useEffect(() => {
    if (view === 'intake' && !intakeDistressDismissed) {
      setShowIntakeDistress(detectDistressSignals(transcript));
    }
  }, [transcript, view, intakeDistressDismissed]);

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

      setAnalysis(data as LegalAnalysis);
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
    setAnalysis((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        evidence_checklist: prev.evidence_checklist.map((item) =>
          item.id === id ? { ...item, checked: !item.checked } : item
        ),
      };
    });
  };

  const handleStartNewCase = () => {
    logFunctionCall('App.handleStartNewCase', {});
    setView('intake');
    setAnalysis(null);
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
    return <LocationGate onLocationGranted={handleLocationGranted} />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface font-body">
      <Header
        selectedLanguage={selectedLanguage}
        autoBadgeText={autoBadgeText}
        detectedState={location.state}
        onSelectLanguage={handleSelectLanguage}
        onLogoClick={handleLogoClick}
      />

      {view === 'intake' && showIntakeDistress && !intakeDistressDismissed && (
        <DistressBanner
          title="Immediate Safety Support"
          message="If you feel unsafe right now, tap a helpline for immediate free support."
          dismissible
          onDismiss={() => setIntakeDistressDismissed(true)}
        />
      )}

      {view === 'analysis' && analysis?.distress_detected && (
        <DistressBanner
          title="Urgent Safety & Distress Support"
          message={
            analysis.distress_reason ||
            'Harassment or retaliation detected. Tap a helpline for immediate free assistance.'
          }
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
          onToggleChecklist={handleToggleChecklist}
          onStartNewCase={handleStartNewCase}
        />
      )}
    </div>
  );
}
