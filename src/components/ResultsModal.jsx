import React, { useEffect, useState, useRef } from 'react';
import confetti from 'canvas-confetti';
import { 
  Trophy, 
  RotateCcw, 
  ArrowRight, 
  Play, 
  Share2, 
  Check, 
  Activity, 
  Target, 
  Zap, 
  AlertCircle 
} from 'lucide-react';
import { getKeyAnalysis } from '../utils/metrics';

export default function ResultsModal({
  results,
  snippet,
  onRestartTest,
  onNextSnippet,
  onOpenReplay
}) {
  const [copied, setCopied] = useState(false);
  const chartRef = useRef(null);

  useEffect(() => {
    // Launch festive confetti celebration
    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 }
      });
    } catch (e) {
      console.warn('Confetti unavailable');
    }
  }, []);

  // Key accuracy breakdown
  const { slowestKeys } = getKeyAnalysis(results.keystrokeLogs || []);

  // Interactive Canvas WPM Graph
  useEffect(() => {
    if (!chartRef.current || !results.wpmHistory || results.wpmHistory.length === 0) return;

    const canvas = chartRef.current;
    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;

    ctx.clearRect(0, 0, width, height);

    const history = results.wpmHistory;
    const maxWpm = Math.max(...history.map((h) => h.wpm), 60);

    // Padding
    const padding = 30;
    const graphWidth = width - padding * 2;
    const graphHeight = height - padding * 2;

    // Draw Grid Lines
    ctx.strokeStyle = '#313244';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      const y = padding + (graphHeight / 4) * i;
      ctx.beginPath();
      ctx.moveTo(padding, y);
      ctx.lineTo(width - padding, y);
      ctx.stroke();

      // Label WPM
      const labelWpm = Math.round(maxWpm - (maxWpm / 4) * i);
      ctx.fillStyle = '#6c7086';
      ctx.font = '10px monospace';
      ctx.fillText(`${labelWpm}`, 5, y + 3);
    }

    // Draw Smooth WPM Line
    ctx.beginPath();
    ctx.strokeStyle = '#cba6f7';
    ctx.lineWidth = 3;

    history.forEach((point, idx) => {
      const x = padding + (idx / Math.max(history.length - 1, 1)) * graphWidth;
      const y = height - padding - (point.wpm / maxWpm) * graphHeight;
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();

    // Draw Gradient Area under WPM curve
    const lastX = padding + graphWidth;
    const firstX = padding;
    const bottomY = height - padding;

    const gradient = ctx.createLinearGradient(0, padding, 0, bottomY);
    gradient.addColorStop(0, 'rgba(203, 166, 247, 0.3)');
    gradient.addColorStop(1, 'rgba(203, 166, 247, 0.0)');

    ctx.lineTo(lastX, bottomY);
    ctx.lineTo(firstX, bottomY);
    ctx.closePath();
    ctx.fillStyle = gradient;
    ctx.fill();

    // Draw Error Dots
    history.forEach((point, idx) => {
      if (point.errors > 0) {
        const x = padding + (idx / Math.max(history.length - 1, 1)) * graphWidth;
        const y = height - padding - (point.wpm / maxWpm) * graphHeight;
        ctx.beginPath();
        ctx.arc(x, y, 4, 0, Math.PI * 2);
        ctx.fillStyle = '#f38ba8';
        ctx.fill();
      }
    });
  }, [results]);

  const copyShareCard = () => {
    const cardText = `🚀 DevType Speed Test Result:
━━━━━━━━━━━━━━━━━━━━
💻 Language: ${snippet.language?.toUpperCase()} (${snippet.title})
⚡ Speed: ${results.wpm} WPM (Net) | ${results.rawWpm} WPM (Raw)
🎯 Accuracy: ${results.accuracy}%
⏱️ Time: ${results.duration}s
🔥 Practice code syntax at DevType!`;

    navigator.clipboard.writeText(cardText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="w-full max-w-4xl mx-auto my-6 p-6 rounded-2xl bg-[var(--bg-secondary)] border border-[var(--border-color)] shadow-2xl animate-fade-in">
      {/* Modal Titlebar */}
      <div className="flex items-center justify-between border-b border-[var(--border-color)] pb-4 mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[var(--color-accent)]/20 flex items-center justify-center text-[var(--color-accent)]">
            <Trophy className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-[var(--text-main)]">Test Completed!</h2>
            <p className="text-xs text-[var(--text-muted)] font-mono">{snippet?.title}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onOpenReplay}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--color-cyan)]/15 text-[var(--color-cyan)] hover:bg-[var(--color-cyan)]/25 text-xs font-semibold transition-colors"
          >
            <Play className="w-3.5 h-3.5" />
            <span>Replay Session</span>
          </button>
        </div>
      </div>

      {/* Main Metric Cards Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-[var(--bg-editor)] p-4 rounded-xl border border-[var(--border-color)]">
          <div className="text-xs text-[var(--text-muted)] font-mono">Net WPM</div>
          <div className="text-4xl font-extrabold text-[var(--color-accent)] font-mono mt-1">
            {results.wpm}
          </div>
          <div className="text-[10px] text-[var(--text-muted)] mt-1">Net Words Per Min</div>
        </div>

        <div className="bg-[var(--bg-editor)] p-4 rounded-xl border border-[var(--border-color)]">
          <div className="text-xs text-[var(--text-muted)] font-mono">Accuracy</div>
          <div className="text-4xl font-extrabold text-[var(--color-correct)] font-mono mt-1">
            {results.accuracy}%
          </div>
          <div className="text-[10px] text-[var(--text-muted)] mt-1">{results.errorCount} Errors Total</div>
        </div>

        <div className="bg-[var(--bg-editor)] p-4 rounded-xl border border-[var(--border-color)]">
          <div className="text-xs text-[var(--text-muted)] font-mono">Raw WPM</div>
          <div className="text-4xl font-extrabold text-[var(--color-cyan)] font-mono mt-1">
            {results.rawWpm}
          </div>
          <div className="text-[10px] text-[var(--text-muted)] mt-1">Keystroke Velocity</div>
        </div>

        <div className="bg-[var(--bg-editor)] p-4 rounded-xl border border-[var(--border-color)]">
          <div className="text-xs text-[var(--text-muted)] font-mono">Consistency</div>
          <div className="text-4xl font-extrabold text-[var(--color-yellow)] font-mono mt-1">
            {results.consistency}%
          </div>
          <div className="text-[10px] text-[var(--text-muted)] mt-1">Pacing Stability</div>
        </div>
      </div>

      {/* Performance Graph */}
      <div className="bg-[var(--bg-editor)] p-4 rounded-xl border border-[var(--border-color)] mb-6">
        <div className="flex items-center justify-between mb-2 text-xs font-mono text-[var(--text-muted)]">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-[var(--color-accent)]" />
            <span className="font-semibold text-[var(--text-main)]">Speed & Error Graph</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-[var(--color-accent)] inline-block" /> WPM
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-[var(--color-error)] inline-block" /> Error Spike
            </span>
          </div>
        </div>
        <canvas ref={chartRef} width={760} height={180} className="w-full h-44 rounded" />
      </div>

      {/* Bottleneck Keys Analysis */}
      {slowestKeys && slowestKeys.length > 0 && (
        <div className="bg-[var(--bg-editor)] p-4 rounded-xl border border-[var(--border-color)] mb-6">
          <div className="flex items-center gap-2 text-xs font-mono text-[var(--text-main)] mb-3">
            <AlertCircle className="w-4 h-4 text-[var(--color-yellow)]" />
            <span className="font-semibold">Key Bottlenecks & Mistakes Heatmap</span>
          </div>

          <div className="flex flex-wrap gap-2">
            {slowestKeys.map((item, idx) => (
              <div key={idx} className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-color)]">
                <span className="px-2 py-0.5 rounded bg-[var(--color-accent)]/20 text-[var(--color-accent)] font-mono font-bold text-xs">
                  {item.char}
                </span>
                <div className="text-[11px] font-mono text-[var(--text-muted)]">
                  <span>{item.errors} errors</span>
                  <span className="mx-1">•</span>
                  <span>{item.accuracy}% acc</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <button
          onClick={copyShareCard}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--bg-editor)] border border-[var(--border-color)] text-xs font-semibold text-[var(--text-main)] hover:bg-[var(--bg-primary)] transition-colors"
        >
          {copied ? <Check className="w-4 h-4 text-green-400" /> : <Share2 className="w-4 h-4 text-[var(--color-cyan)]" />}
          <span>{copied ? 'Copied Card!' : 'Copy Share Card'}</span>
        </button>

        <div className="flex items-center gap-3">
          <button
            onClick={onRestartTest}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[var(--bg-editor)] border border-[var(--border-color)] text-xs font-bold text-[var(--text-main)] hover:border-[var(--color-accent)] transition-all"
          >
            <RotateCcw className="w-4 h-4 text-[var(--color-accent)]" />
            <span>Repeat Test (Tab+Enter)</span>
          </button>

          <button
            onClick={onNextSnippet}
            className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-[var(--color-accent)] to-[var(--color-cyan)] text-[var(--bg-primary)] text-xs font-extrabold hover:opacity-90 transition-opacity shadow-lg shadow-[var(--color-accent)]/20"
          >
            <span>Next Snippet</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
