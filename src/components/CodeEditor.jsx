import React, { useState, useEffect, useRef } from 'react';
import { playKeySound, playErrorSound } from '../utils/audioEngine';
import { FileCode, Focus, CheckCircle, RefreshCw } from 'lucide-react';

export default function CodeEditor({
  code,
  snippet,
  settings,
  onTestStart,
  onTestComplete,
  onUpdateMetrics,
  onRestartTest,
  isPaused
}) {
  const [userInput, setUserInput] = useState('');
  const [isFocused, setIsFocused] = useState(true);
  const [keystrokeLogs, setKeystrokeLogs] = useState([]);
  const [startTime, setStartTime] = useState(null);
  const hiddenInputRef = useRef(null);
  const editorRef = useRef(null);
  const lastKeyTimeRef = useRef(null);

  // Focus input automatically on mount or code change
  useEffect(() => {
    setUserInput('');
    setKeystrokeLogs([]);
    setStartTime(null);
    if (hiddenInputRef.current) {
      hiddenInputRef.current.focus();
    }
  }, [code]);

  // Keep focus on hidden input when clicking editor
  const handleEditorClick = () => {
    if (hiddenInputRef.current) {
      hiddenInputRef.current.focus();
      setIsFocused(true);
    }
  };

  // Convert target code into lines for clean line-numbered view
  const targetLines = code.split('\n');

  // Handle key input
  const handleKeyDown = (e) => {
    if (isPaused) return;

    // Ignore modifier keys
    if (['Shift', 'Control', 'Alt', 'Meta', 'CapsLock', 'Escape'].includes(e.key)) {
      if (e.key === 'Escape') {
        onRestartTest();
      }
      return;
    }

    // Shortcut: Tab + Enter to restart test
    if (e.key === 'Enter' && e.shiftKey) {
      onRestartTest();
      return;
    }

    const now = performance.now();

    // Start test on first keypress
    if (!startTime && e.key.length === 1 || e.key === 'Enter' || e.key === 'Tab') {
      const t = Date.now();
      setStartTime(t);
      onTestStart(t);
      lastKeyTimeRef.current = now;
    }

    const currentIndex = userInput.length;
    const targetChar = code[currentIndex];

    // BACKSPACE LOGIC
    if (e.key === 'Backspace') {
      e.preventDefault();
      if (userInput.length > 0) {
        setUserInput((prev) => prev.slice(0, -1));
        playKeySound(settings.soundProfile, 'normal');
      }
      return;
    }

    // ENTER LOGIC
    if (e.key === 'Enter') {
      e.preventDefault();
      if (currentIndex >= code.length) return;

      let added = '\n';

      // Smart Auto-Indent feature
      if (settings.autoIndent) {
        // Find leading indentation of the NEXT line in target code
        const remainingTarget = code.slice(currentIndex);
        if (remainingTarget.startsWith('\n')) {
          const afterNewline = remainingTarget.slice(1);
          const leadingSpacesMatch = afterNewline.match(/^[ \t]+/);
          if (leadingSpacesMatch) {
            added += leadingSpacesMatch[0];
          }
        }
      }

      const newInput = userInput + added;
      const isError = code[currentIndex] !== '\n';

      if (isError) {
        playErrorSound();
      } else {
        playKeySound(settings.soundProfile, 'enter');
      }

      logKeystroke('\n', targetChar, isError, now);
      setUserInput(newInput);
      checkCompletion(newInput);
      return;
    }

    // TAB LOGIC
    if (e.key === 'Tab') {
      e.preventDefault();
      if (currentIndex >= code.length) return;

      const tabSpaces = ' '.repeat(settings.tabSize || 4);
      const isError = targetChar !== ' ' && targetChar !== '\t';

      if (isError) playErrorSound();
      else playKeySound(settings.soundProfile, 'space');

      logKeystroke('Tab', targetChar, isError, now);
      const newInput = userInput + (targetChar === '\t' ? '\t' : tabSpaces);
      setUserInput(newInput);
      checkCompletion(newInput);
      return;
    }

    // SINGLE CHARACTER INPUT
    if (e.key.length === 1) {
      e.preventDefault();
      if (currentIndex >= code.length) return;

      const typedChar = e.key;
      const isCorrect = typedChar === targetChar;

      if (isCorrect) {
        playKeySound(settings.soundProfile, typedChar === ' ' ? 'space' : 'normal');
      } else {
        playErrorSound();
      }

      logKeystroke(typedChar, targetChar, !isCorrect, now);

      const newInput = userInput + typedChar;
      setUserInput(newInput);
      checkCompletion(newInput);
    }
  };

  const logKeystroke = (typedChar, expectedChar, isError, now) => {
    const duration = lastKeyTimeRef.current ? Math.round(now - lastKeyTimeRef.current) : 0;
    lastKeyTimeRef.current = now;

    const log = {
      typedChar,
      expectedChar: expectedChar || typedChar,
      isError,
      timestamp: Date.now(),
      duration
    };

    setKeystrokeLogs((prev) => {
      const updated = [...prev, log];
      setTimeout(() => {
        onUpdateMetrics(userInput.length + 1, updated);
      }, 0);
      return updated;
    });
  };

  const checkCompletion = (input) => {
    if (input.length >= code.length) {
      onTestComplete(input, keystrokeLogs);
    }
  };

  // Render character matrix with syntax highlighting & position cursor
  const renderCodeMatrix = () => {
    let globalCharIndex = 0;

    return targetLines.map((line, lineIndex) => {
      const lineChars = line.split('');

      const renderedChars = lineChars.map((char, charInLineIndex) => {
        const charIdx = globalCharIndex;
        globalCharIndex++;

        const isTyped = charIdx < userInput.length;
        const isCurrentCaret = charIdx === userInput.length;
        const typedChar = userInput[charIdx];
        const isCorrect = isTyped && typedChar === char;
        const isError = isTyped && !isCorrect;

        let charStyle = 'text-[var(--text-untyped)] opacity-70';
        if (isCorrect) charStyle = 'text-[var(--color-correct)] font-semibold';
        if (isError) charStyle = 'bg-[var(--color-error)]/25 text-[var(--color-error)] underline font-bold rounded-[2px]';

        return (
          <span key={charInLineIndex} className="relative inline-block">
            {isCurrentCaret && (
              <span className="animate-caret absolute left-0 top-0 bottom-0 w-0.5 bg-[var(--caret-color)] rounded-full shadow-sm shadow-[var(--caret-color)]" />
            )}
            <span className={charStyle}>
              {char === ' ' ? (
                settings.showWhitespace ? (
                  <span className="opacity-30">·</span>
                ) : (
                  ' '
                )
              ) : (
                char
              )}
            </span>
          </span>
        );
      });

      // Handle caret at end of line
      const isCaretAtLineEnd = globalCharIndex === userInput.length;
      const isLineTyped = globalCharIndex <= userInput.length;
      globalCharIndex++; // count \n character

      return (
        <div key={lineIndex} className="flex items-center leading-relaxed font-code text-sm sm:text-base">
          {/* Line number */}
          <span className="w-10 select-none text-right pr-4 text-xs font-mono text-[var(--text-subtle)]">
            {lineIndex + 1}
          </span>

          {/* Line Content */}
          <div className="flex-1 whitespace-pre relative">
            {renderedChars}
            {isCaretAtLineEnd && (
              <span className="animate-caret inline-block w-0.5 h-5 bg-[var(--caret-color)] align-middle ml-0.5" />
            )}
          </div>
        </div>
      );
    });
  };

  return (
    <div
      ref={editorRef}
      onClick={handleEditorClick}
      className="relative w-full max-w-4xl mx-auto rounded-2xl bg-[var(--bg-editor)] border border-[var(--border-color)] shadow-2xl overflow-hidden cursor-text transition-all duration-200"
    >
      {/* Hidden Textarea for focused input */}
      <textarea
        ref={hiddenInputRef}
        value=""
        onChange={() => {}}
        onKeyDown={handleKeyDown}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        className="absolute opacity-0 pointer-events-none -left-9999px"
        aria-label="Code Input Area"
        autoFocus
      />

      {/* Editor Titlebar (VS Code style) */}
      <div className="flex items-center justify-between px-4 py-2.5 bg-[var(--bg-secondary)] border-b border-[var(--border-color)] select-none">
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 mr-2">
            <div className="w-3 h-3 rounded-full bg-red-500/80" />
            <div className="w-3 h-3 rounded-full bg-yellow-500/80" />
            <div className="w-3 h-3 rounded-full bg-green-500/80" />
          </div>
          <div className="flex items-center gap-2 px-3 py-1 rounded-t-lg bg-[var(--bg-editor)] border-t border-x border-[var(--border-color)] text-xs text-[var(--color-accent)] font-mono">
            <FileCode className="w-3.5 h-3.5 text-[var(--color-cyan)]" />
            <span>{snippet?.title || 'snippet.code'}</span>
          </div>
        </div>

        <div className="flex items-center gap-3 text-xs text-[var(--text-muted)] font-mono">
          <span>Tab Size: {settings.tabSize || 4}</span>
          <span>{settings.autoIndent ? 'Auto-Indent: ON' : 'Auto-Indent: OFF'}</span>
        </div>
      </div>

      {/* Code Editor Matrix Window */}
      <div className="p-6 overflow-x-auto min-h-[240px] max-h-[460px]">
        {renderCodeMatrix()}
      </div>

      {/* Blur Focus Overlay */}
      {!isFocused && (
        <div className="absolute inset-0 bg-[var(--bg-primary)]/80 backdrop-blur-sm flex items-center justify-center z-20 transition-opacity">
          <div className="flex flex-col items-center gap-2 p-6 rounded-2xl bg-[var(--bg-secondary)] border border-[var(--border-color)] text-center shadow-xl">
            <Focus className="w-8 h-8 text-[var(--color-accent)] animate-pulse" />
            <span className="text-sm font-semibold text-[var(--text-main)]">Click to Focus Editor</span>
            <span className="text-xs text-[var(--text-muted)] font-mono">Press any key or click to resume typing</span>
          </div>
        </div>
      )}
    </div>
  );
}
