import React, { useState, useRef, useEffect } from 'react';
import { 
  Terminal, 
  Clock, 
  Code, 
  Volume2, 
  Palette, 
  PlusCircle, 
  Command, 
  RotateCcw,
  Sparkles,
  ChevronDown
} from 'lucide-react';
import { LANGUAGES } from '../data/snippets';
import { SOUND_PROFILES } from '../utils/audioEngine';

export default function Header({
  settings,
  onUpdateSettings,
  currentLanguage,
  onSelectLanguage,
  onOpenCustomModal,
  onOpenCommandPalette,
  onRestartTest,
  testActive
}) {
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [themeMenuOpen, setThemeMenuOpen] = useState(false);
  const [soundMenuOpen, setSoundMenuOpen] = useState(false);

  const langRef = useRef(null);
  const themeRef = useRef(null);
  const soundRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(e) {
      if (langRef.current && !langRef.current.contains(e.target)) setLangMenuOpen(false);
      if (themeRef.current && !themeRef.current.contains(e.target)) setThemeMenuOpen(false);
      if (soundRef.current && !soundRef.current.contains(e.target)) setSoundMenuOpen(false);
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const THEMES = [
    { id: 'dracula', name: 'Dracula' },
    { id: 'one_dark', name: 'One Dark Pro' },
    { id: 'monokai', name: 'Monokai' },
    { id: 'cyberpunk', name: 'Cyberpunk 2077' },
    { id: 'nord', name: 'Nord Ice' },
    { id: 'tokyo_night', name: 'Tokyo Night' }
  ];

  const currentLangObj = LANGUAGES.find(l => l.id === currentLanguage) || LANGUAGES[0];
  const currentThemeObj = THEMES.find(t => t.id === settings.theme) || THEMES[0];
  const currentSoundObj = SOUND_PROFILES.find(s => s.id === settings.soundProfile) || SOUND_PROFILES[0];

  return (
    <header className="w-full max-w-6xl mx-auto px-4 py-4 flex flex-col md:flex-row items-center justify-between gap-4 border-b border-[var(--border-color)]">
      {/* Brand Logo */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[var(--color-accent)] to-[var(--color-cyan)] flex items-center justify-center shadow-lg shadow-[var(--color-accent)]/20">
          <Terminal className="w-6 h-6 text-[var(--bg-primary)] font-bold" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold tracking-tight text-[var(--text-main)] font-code">
              Dev<span className="text-[var(--color-accent)]">Type</span>
            </h1>
            <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-[var(--color-accent)]/15 text-[var(--color-accent)] border border-[var(--color-accent)]/30">
              Coder Edition
            </span>
          </div>
          <p className="text-xs text-[var(--text-muted)] font-mono">Monkeytype for Developers</p>
        </div>
      </div>

      {/* Mode Controls */}
      <div className="flex flex-wrap items-center justify-center gap-2 bg-[var(--bg-secondary)] p-1.5 rounded-xl border border-[var(--border-color)]">
        {/* Language Selector */}
        <div className="relative" ref={langRef}>
          <button
            onClick={() => setLangMenuOpen(!langMenuOpen)}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium text-[var(--text-main)] hover:bg-[var(--bg-primary)] transition-colors"
          >
            <Code className="w-3.5 h-3.5 text-[var(--color-cyan)]" />
            <span>{currentLangObj.name}</span>
            <ChevronDown className="w-3 h-3 text-[var(--text-muted)]" />
          </button>

          {langMenuOpen && (
            <div className="absolute left-0 mt-2 w-48 bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded-xl shadow-xl z-50 py-1 max-h-64 overflow-y-auto">
              {LANGUAGES.map((lang) => (
                <button
                  key={lang.id}
                  onClick={() => {
                    onSelectLanguage(lang.id);
                    setLangMenuOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2 text-xs text-left transition-colors ${
                    currentLanguage === lang.id
                      ? 'bg-[var(--color-accent)]/20 text-[var(--color-accent)] font-semibold'
                      : 'text-[var(--text-main)] hover:bg-[var(--bg-editor)]'
                  }`}
                >
                  <span>{lang.name}</span>
                  {lang.extension && <span className="font-mono text-[10px] opacity-60">.{lang.extension}</span>}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="h-4 w-px bg-[var(--border-color)]" />

        {/* Time Selector */}
        <div className="flex items-center gap-1">
          <Clock className="w-3.5 h-3.5 text-[var(--color-yellow)] ml-1" />
          {[15, 30, 60, 120].map((seconds) => (
            <button
              key={seconds}
              onClick={() => onUpdateSettings({ testDuration: seconds, testMode: 'time' })}
              className={`px-2.5 py-1 rounded-md text-xs font-mono font-medium transition-all ${
                settings.testDuration === seconds && settings.testMode === 'time'
                  ? 'bg-[var(--color-yellow)]/20 text-[var(--color-yellow)] font-bold shadow-sm'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
              }`}
            >
              {seconds}s
            </button>
          ))}
        </div>

        <div className="h-4 w-px bg-[var(--border-color)]" />

        {/* Custom Code Button */}
        <button
          onClick={onOpenCustomModal}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-[var(--color-pink)] hover:bg-[var(--color-pink)]/15 transition-colors"
          title="Paste custom code snippet"
        >
          <PlusCircle className="w-3.5 h-3.5" />
          <span>Paste Code</span>
        </button>
      </div>

      {/* Settings & Tools */}
      <div className="flex items-center gap-2">
        {/* Theme Selector */}
        <div className="relative" ref={themeRef}>
          <button
            onClick={() => setThemeMenuOpen(!themeMenuOpen)}
            className="p-2 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-color)] text-[var(--text-muted)] hover:text-[var(--text-main)] transition-colors"
            title="Change IDE Theme"
          >
            <Palette className="w-4 h-4 text-[var(--color-accent)]" />
          </button>

          {themeMenuOpen && (
            <div className="absolute right-0 mt-2 w-44 bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded-xl shadow-xl z-50 py-1">
              <div className="px-3 py-1 text-[10px] uppercase font-bold tracking-wider text-[var(--text-muted)]">
                Editor Theme
              </div>
              {THEMES.map((t) => (
                <button
                  key={t.id}
                  onClick={() => {
                    onUpdateSettings({ theme: t.id });
                    setThemeMenuOpen(false);
                  }}
                  className={`w-full text-left px-3 py-1.5 text-xs transition-colors ${
                    settings.theme === t.id
                      ? 'bg-[var(--color-accent)]/20 text-[var(--color-accent)] font-semibold'
                      : 'text-[var(--text-main)] hover:bg-[var(--bg-editor)]'
                  }`}
                >
                  {t.name}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Sound Selector */}
        <div className="relative" ref={soundRef}>
          <button
            onClick={() => setSoundMenuOpen(!soundMenuOpen)}
            className="p-2 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-color)] text-[var(--text-muted)] hover:text-[var(--text-main)] transition-colors"
            title="Keyboard Sound Effects"
          >
            <Volume2 className="w-4 h-4 text-[var(--color-cyan)]" />
          </button>

          {soundMenuOpen && (
            <div className="absolute right-0 mt-2 w-48 bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded-xl shadow-xl z-50 py-1">
              <div className="px-3 py-1 text-[10px] uppercase font-bold tracking-wider text-[var(--text-muted)]">
                Key Switch Audio
              </div>
              {SOUND_PROFILES.map((s) => (
                <button
                  key={s.id}
                  onClick={() => {
                    onUpdateSettings({ soundProfile: s.id });
                    setSoundMenuOpen(false);
                  }}
                  className={`w-full text-left px-3 py-1.5 text-xs transition-colors ${
                    settings.soundProfile === s.id
                      ? 'bg-[var(--color-cyan)]/20 text-[var(--color-cyan)] font-semibold'
                      : 'text-[var(--text-main)] hover:bg-[var(--bg-editor)]'
                  }`}
                >
                  {s.name}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Command Palette Button */}
        <button
          onClick={onOpenCommandPalette}
          className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-color)] text-xs text-[var(--text-muted)] hover:text-[var(--text-main)] transition-colors"
          title="Command Palette (Ctrl + K)"
        >
          <Command className="w-3.5 h-3.5" />
          <span className="font-mono text-[10px]">K</span>
        </button>

        {/* Restart Button */}
        <button
          onClick={onRestartTest}
          className="p-2 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-color)] text-[var(--text-muted)] hover:text-[var(--color-accent)] hover:border-[var(--color-accent)]/40 transition-all"
          title="Restart Test (Tab + Enter)"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
}
