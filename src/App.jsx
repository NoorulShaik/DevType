import React, { useState, useEffect, useRef } from 'react';
import Header from './components/Header';
import LiveHUD from './components/LiveHUD';
import CodeEditor from './components/CodeEditor';
import ResultsModal from './components/ResultsModal';
import CustomCodeModal from './components/CustomCodeModal';
import ReplayPlayer from './components/ReplayPlayer';
import CommandPalette from './components/CommandPalette';

import { SNIPPETS, LANGUAGES } from './data/snippets';
import { 
  getStoredSettings, 
  saveStoredSettings, 
  getCustomSnippets, 
  saveCustomSnippet, 
  saveTestResult 
} from './utils/storage';
import { 
  calculateNetWPM, 
  calculateRawWPM, 
  calculateAccuracy, 
  calculateConsistency 
} from './utils/metrics';

export default function App() {
  const [settings, setSettings] = useState(getStoredSettings);
  const [currentLanguage, setCurrentLanguage] = useState('all');
  const [activeSnippet, setActiveSnippet] = useState(null);

  // Test State: 'idle' | 'running' | 'completed'
  const [testState, setTestState] = useState('idle');
  const [timeLeft, setTimeLeft] = useState(settings.testDuration);
  const [wpmHistory, setWpmHistory] = useState([]);
  const [keystrokeLogs, setKeystrokeLogs] = useState([]);

  // Live Metrics
  const [currentKeystrokesCount, setCurrentKeystrokesCount] = useState(0);
  const [correctCharsCount, setCorrectCharsCount] = useState(0);
  const [errorCount, setErrorCount] = useState(0);

  // Modals
  const [showCustomModal, setShowCustomModal] = useState(false);
  const [showCommandPalette, setShowCommandPalette] = useState(false);
  const [showReplayPlayer, setShowReplayPlayer] = useState(false);
  const [finalResults, setFinalResults] = useState(null);

  const timerRef = useRef(null);
  const testStartTimeRef = useRef(null);

  // Initialize theme data attribute on body
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', settings.theme || 'dracula');
  }, [settings.theme]);

  // Pick random snippet on launch or language change
  useEffect(() => {
    pickRandomSnippet(currentLanguage);
  }, [currentLanguage]);

  // Reset timer on setting test duration change
  useEffect(() => {
    if (testState === 'idle') {
      setTimeLeft(settings.testDuration);
    }
  }, [settings.testDuration]);

  // Timer Tick Effect
  useEffect(() => {
    if (testState === 'running') {
      timerRef.current = setInterval(() => {
        setTimeLeft((prevTime) => {
          if (prevTime <= 1) {
            clearInterval(timerRef.current);
            finishTest();
            return 0;
          }
          return prevTime - 1;
        });

        // Record WPM snapshot for real-time chart
        if (testStartTimeRef.current) {
          const elapsedSecs = (Date.now() - testStartTimeRef.current) / 1000;
          const currentWpm = calculateNetWPM(correctCharsCount, elapsedSecs);
          setWpmHistory((prev) => [
            ...prev,
            { time: Math.round(elapsedSecs), wpm: currentWpm, errors: errorCount }
          ]);
        }
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [testState, correctCharsCount, errorCount]);

  // Global Keyboard Shortcuts
  useEffect(() => {
    function handleGlobalKeyDown(e) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setShowCommandPalette((prev) => !prev);
      }
    }
    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, []);

  const pickRandomSnippet = (langId) => {
    let pool = SNIPPETS;
    const customList = getCustomSnippets();

    if (langId !== 'all') {
      pool = SNIPPETS.filter((s) => s.language === langId);
    }

    if (customList.length > 0 && (langId === 'all' || langId === 'custom')) {
      pool = [...pool, ...customList];
    }

    if (pool.length === 0) pool = SNIPPETS;

    const randomIndex = Math.floor(Math.random() * pool.length);
    const chosen = pool[randomIndex];
    setActiveSnippet(chosen);
    resetTest();
  };

  const handleUpdateSettings = (newSettings) => {
    const updated = { ...settings, ...newSettings };
    setSettings(updated);
    saveStoredSettings(updated);
  };

  const handleTestStart = (startTime) => {
    setTestState('running');
    testStartTimeRef.current = startTime;
    setWpmHistory([]);
  };

  const handleUpdateMetrics = (totalCharsTyped, logs) => {
    setKeystrokeLogs(logs);
    setCurrentKeystrokesCount(logs.length);

    let correct = 0;
    let errors = 0;
    logs.forEach((l) => {
      if (l.isError) errors++;
      else correct++;
    });

    setCorrectCharsCount(correct);
    setErrorCount(errors);
  };

  const handleTestComplete = (finalInput, logs) => {
    finishTest(logs);
  };

  const finishTest = (finalLogs = keystrokeLogs) => {
    setTestState('completed');
    if (timerRef.current) clearInterval(timerRef.current);

    const elapsedSeconds = testStartTimeRef.current
      ? Math.max(1, Math.round((Date.now() - testStartTimeRef.current) / 1000))
      : settings.testDuration - timeLeft;

    let correct = 0;
    let errors = 0;
    const times = [];

    finalLogs.forEach((l) => {
      if (l.isError) errors++;
      else correct++;
      if (l.timestamp) times.push(l.timestamp);
    });

    const netWpm = calculateNetWPM(correct, elapsedSeconds);
    const rawWpm = calculateRawWPM(finalLogs.length, elapsedSeconds);
    const accuracy = calculateAccuracy(correct, finalLogs.length);
    const consistency = calculateConsistency(times);

    const summary = {
      wpm: netWpm,
      rawWpm,
      accuracy,
      consistency,
      duration: elapsedSeconds,
      errorCount: errors,
      keystrokeLogs: finalLogs,
      wpmHistory: wpmHistory.length > 0 ? wpmHistory : [{ time: elapsedSeconds, wpm: netWpm, errors }]
    };

    setFinalResults(summary);

    // Save to local storage history
    saveTestResult({
      snippetId: activeSnippet?.id,
      language: activeSnippet?.language,
      wpm: netWpm,
      accuracy
    });
  };

  const resetTest = () => {
    setTestState('idle');
    setTimeLeft(settings.testDuration);
    setWpmHistory([]);
    setKeystrokeLogs([]);
    setCurrentKeystrokesCount(0);
    setCorrectCharsCount(0);
    setErrorCount(0);
    setFinalResults(null);
    testStartTimeRef.current = null;
  };

  const handleNextSnippet = () => {
    pickRandomSnippet(currentLanguage);
  };

  const handleSaveCustomSnippet = (snippetData) => {
    const saved = saveCustomSnippet(snippetData);
    if (saved) {
      setActiveSnippet(saved);
      resetTest();
    }
  };

  // Calculate live HUD metrics
  const elapsedSecs = testStartTimeRef.current ? Math.max(1, (Date.now() - testStartTimeRef.current) / 1000) : 0;
  const liveWpm = calculateNetWPM(correctCharsCount, elapsedSecs);
  const liveRawWpm = calculateRawWPM(currentKeystrokesCount, elapsedSecs);
  const liveAccuracy = calculateAccuracy(correctCharsCount, currentKeystrokesCount);
  const currentLangObj = LANGUAGES.find((l) => l.id === activeSnippet?.language) || { name: 'Code' };

  return (
    <div className="min-h-screen flex flex-col justify-between selection:bg-[var(--color-accent)] selection:text-[var(--bg-primary)]">
      {/* Top Header */}
      <Header
        settings={settings}
        onUpdateSettings={handleUpdateSettings}
        currentLanguage={currentLanguage}
        onSelectLanguage={setCurrentLanguage}
        onOpenCustomModal={() => setShowCustomModal(true)}
        onOpenCommandPalette={() => setShowCommandPalette(true)}
        onRestartTest={resetTest}
        testActive={testState === 'running'}
      />

      {/* Main Practice Area */}
      <main className="flex-1 flex flex-col items-center justify-center p-4 md:p-6 w-full">
        {testState === 'completed' && finalResults ? (
          <ResultsModal
            results={finalResults}
            snippet={activeSnippet}
            onRestartTest={resetTest}
            onNextSnippet={handleNextSnippet}
            onOpenReplay={() => setShowReplayPlayer(true)}
          />
        ) : (
          <div className="w-full max-w-4xl flex flex-col items-center">
            {/* Live Performance HUD */}
            <LiveHUD
              wpm={liveWpm}
              rawWpm={liveRawWpm}
              accuracy={liveAccuracy}
              timeLeft={timeLeft}
              totalTime={settings.testDuration}
              errorCount={errorCount}
              testActive={testState === 'running'}
              snippetTitle={activeSnippet?.title || 'Snippet'}
              languageName={currentLangObj.name}
            />

            {/* Core Typing Code Editor */}
            {activeSnippet && (
              <CodeEditor
                code={activeSnippet.code}
                snippet={activeSnippet}
                settings={settings}
                onTestStart={handleTestStart}
                onTestComplete={handleTestComplete}
                onUpdateMetrics={handleUpdateMetrics}
                onRestartTest={resetTest}
                isPaused={false}
              />
            )}
          </div>
        )}
      </main>

      {/* Footer Shortcut Bar */}
      <footer className="w-full max-w-4xl mx-auto px-4 py-3 border-t border-[var(--border-color)] flex flex-wrap items-center justify-between text-xs text-[var(--text-muted)] font-mono gap-2">
        <div className="flex items-center gap-4">
          <span><kbd className="px-1.5 py-0.5 rounded bg-[var(--bg-secondary)] border border-[var(--border-color)] text-[var(--text-main)]">Tab</kbd> + <kbd className="px-1.5 py-0.5 rounded bg-[var(--bg-secondary)] border border-[var(--border-color)] text-[var(--text-main)]">Enter</kbd> restart</span>
          <span><kbd className="px-1.5 py-0.5 rounded bg-[var(--bg-secondary)] border border-[var(--border-color)] text-[var(--text-main)]">Ctrl</kbd> + <kbd className="px-1.5 py-0.5 rounded bg-[var(--bg-secondary)] border border-[var(--border-color)] text-[var(--text-main)]">K</kbd> command palette</span>
        </div>
        <div className="flex items-center gap-1">
          <span>DevType v1.0 • Syntax Speed Platform for Coders</span>
        </div>
      </footer>

      {/* Modals */}
      {showCustomModal && (
        <CustomCodeModal
          onClose={() => setShowCustomModal(false)}
          onSaveCustomSnippet={handleSaveCustomSnippet}
        />
      )}

      {showReplayPlayer && finalResults && (
        <ReplayPlayer
          logs={finalResults.keystrokeLogs}
          code={activeSnippet?.code || ''}
          snippetTitle={activeSnippet?.title || 'Replay'}
          onClose={() => setShowReplayPlayer(false)}
        />
      )}

      <CommandPalette
        isOpen={showCommandPalette}
        onClose={() => setShowCommandPalette(false)}
        onSelectLanguage={setCurrentLanguage}
        onUpdateSettings={handleUpdateSettings}
        onRestartTest={resetTest}
        onOpenCustomModal={() => setShowCustomModal(true)}
      />
    </div>
  );
}
