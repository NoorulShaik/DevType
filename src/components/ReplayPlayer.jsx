import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw, X, Activity, FastForward } from 'lucide-react';

export default function ReplayPlayer({ logs, code, snippetTitle, onClose }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [speedMultiplier, setSpeedMultiplier] = useState(1);
  const timerRef = useRef(null);

  useEffect(() => {
    if (!logs || logs.length === 0) return;

    if (isPlaying && currentIndex < logs.length) {
      const currentLog = logs[currentIndex];
      const nextLog = logs[currentIndex + 1];

      // Delay to next keystroke based on recorded duration
      const delay = nextLog ? Math.max(30, Math.min(600, nextLog.duration / speedMultiplier)) : 100;

      timerRef.current = setTimeout(() => {
        setCurrentIndex((prev) => prev + 1);
      }, delay);
    } else if (currentIndex >= logs.length) {
      setIsPlaying(false);
    }

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [isPlaying, currentIndex, logs, speedMultiplier]);

  const handleRestart = () => {
    setCurrentIndex(0);
    setIsPlaying(true);
  };

  const handleSeek = (e) => {
    const newIdx = parseInt(e.target.value, 10);
    setCurrentIndex(newIdx);
  };

  const typedText = logs.slice(0, currentIndex).map(l => l.typedChar).join('');

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center z-50 p-4 animate-fade-in">
      <div className="w-full max-w-3xl bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded-2xl shadow-2xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--border-color)]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[var(--color-cyan)]/20 text-[var(--color-cyan)] flex items-center justify-center">
              <Activity className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-[var(--text-main)]">Session Replay</h3>
              <p className="text-xs text-[var(--text-muted)] font-mono">{snippetTitle}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-main)] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Replay Code Display Area */}
        <div className="p-6 bg-[var(--bg-editor)] font-code text-sm min-h-[260px] max-h-[380px] overflow-y-auto whitespace-pre leading-relaxed">
          {code.split('').map((char, idx) => {
            const isTyped = idx < typedText.length;
            const isCurrentCaret = idx === typedText.length;
            const typedChar = typedText[idx];
            const isCorrect = isTyped && typedChar === char;
            const isError = isTyped && !isCorrect;

            let charStyle = 'text-[var(--text-untyped)] opacity-50';
            if (isCorrect) charStyle = 'text-[var(--color-correct)] font-semibold';
            if (isError) charStyle = 'bg-[var(--color-error)]/30 text-[var(--color-error)] font-bold';

            return (
              <span key={idx} className="relative inline-block">
                {isCurrentCaret && (
                  <span className="animate-caret absolute left-0 top-0 bottom-0 w-0.5 bg-[var(--caret-color)] rounded-full" />
                )}
                <span className={charStyle}>{char}</span>
              </span>
            );
          })}
        </div>

        {/* Playback Controls Footer */}
        <div className="flex flex-col gap-3 px-6 py-4 border-t border-[var(--border-color)] bg-[var(--bg-secondary)]">
          {/* Timeline Seek Slider */}
          <div className="flex items-center gap-3">
            <input
              type="range"
              min={0}
              max={logs.length}
              value={currentIndex}
              onChange={handleSeek}
              className="w-full accent-[var(--color-accent)] cursor-pointer"
            />
            <span className="text-xs font-mono text-[var(--text-muted)] min-w-[60px] text-right">
              {currentIndex} / {logs.length}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setIsPlaying(!isPlaying)}
                className="p-2.5 rounded-xl bg-[var(--color-accent)] text-[var(--bg-primary)] hover:opacity-90 transition-opacity"
              >
                {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
              </button>

              <button
                onClick={handleRestart}
                className="p-2.5 rounded-xl bg-[var(--bg-editor)] border border-[var(--border-color)] text-[var(--text-muted)] hover:text-[var(--text-main)] transition-colors"
                title="Restart Replay"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>

            {/* Speed Multiplier */}
            <div className="flex items-center gap-1 bg-[var(--bg-editor)] p-1 rounded-xl border border-[var(--border-color)]">
              <FastForward className="w-3.5 h-3.5 text-[var(--text-muted)] ml-2 mr-1" />
              {[0.5, 1, 1.5, 2].map((speed) => (
                <button
                  key={speed}
                  onClick={() => setSpeedMultiplier(speed)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-mono font-semibold transition-colors ${
                    speedMultiplier === speed
                      ? 'bg-[var(--color-cyan)]/20 text-[var(--color-cyan)]'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
                  }`}
                >
                  {speed}x
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
