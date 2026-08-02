import React from 'react';
import { Gauge, CheckCircle2, AlertTriangle, Timer, Activity } from 'lucide-react';

export default function LiveHUD({
  wpm,
  rawWpm,
  accuracy,
  timeLeft,
  totalTime,
  errorCount,
  testActive,
  snippetTitle,
  languageName
}) {
  const progressPercent = totalTime > 0 ? ((totalTime - timeLeft) / totalTime) * 100 : 0;

  return (
    <div className="w-full max-w-4xl mx-auto mb-4 flex flex-col gap-2">
      {/* Top Metadata Bar */}
      <div className="flex items-center justify-between px-2 text-xs text-[var(--text-muted)] font-mono">
        <div className="flex items-center gap-2">
          <span className="px-2 py-0.5 rounded bg-[var(--bg-secondary)] border border-[var(--border-color)] text-[var(--color-cyan)] font-semibold">
            {languageName}
          </span>
          <span className="truncate max-w-xs">{snippetTitle}</span>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5">
            <Timer className="w-3.5 h-3.5 text-[var(--color-yellow)]" />
            <span className="font-bold text-[var(--text-main)]">{timeLeft}s</span>
          </div>
        </div>
      </div>

      {/* Progress Line */}
      <div className="w-full h-1 bg-[var(--bg-secondary)] rounded-full overflow-hidden border border-[var(--border-color)]">
        <div 
          className="h-full bg-gradient-to-r from-[var(--color-cyan)] to-[var(--color-accent)] transition-all duration-300 ease-out"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      {/* Main Stats Cards */}
      <div className="grid grid-cols-4 gap-3 py-2">
        <div className="bg-[var(--bg-secondary)] p-3 rounded-xl border border-[var(--border-color)] flex items-center justify-between">
          <div>
            <div className="text-[10px] uppercase font-bold tracking-wider text-[var(--text-muted)]">Net WPM</div>
            <div className="text-2xl font-extrabold text-[var(--color-accent)] font-mono">{wpm}</div>
          </div>
          <Gauge className="w-5 h-5 text-[var(--color-accent)] opacity-50" />
        </div>

        <div className="bg-[var(--bg-secondary)] p-3 rounded-xl border border-[var(--border-color)] flex items-center justify-between">
          <div>
            <div className="text-[10px] uppercase font-bold tracking-wider text-[var(--text-muted)]">Raw Speed</div>
            <div className="text-2xl font-extrabold text-[var(--color-cyan)] font-mono">{rawWpm}</div>
          </div>
          <Activity className="w-5 h-5 text-[var(--color-cyan)] opacity-50" />
        </div>

        <div className="bg-[var(--bg-secondary)] p-3 rounded-xl border border-[var(--border-color)] flex items-center justify-between">
          <div>
            <div className="text-[10px] uppercase font-bold tracking-wider text-[var(--text-muted)]">Accuracy</div>
            <div className="text-2xl font-extrabold text-[var(--color-correct)] font-mono">{accuracy}%</div>
          </div>
          <CheckCircle2 className="w-5 h-5 text-[var(--color-correct)] opacity-50" />
        </div>

        <div className="bg-[var(--bg-secondary)] p-3 rounded-xl border border-[var(--border-color)] flex items-center justify-between">
          <div>
            <div className="text-[10px] uppercase font-bold tracking-wider text-[var(--text-muted)]">Errors</div>
            <div className={`text-2xl font-extrabold font-mono ${errorCount > 0 ? 'text-[var(--color-error)]' : 'text-[var(--text-muted)]'}`}>
              {errorCount}
            </div>
          </div>
          <AlertTriangle className="w-5 h-5 text-[var(--color-error)] opacity-50" />
        </div>
      </div>
    </div>
  );
}
