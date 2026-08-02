import React, { useState } from 'react';
import { X, Code, Sparkles, Plus, Check } from 'lucide-react';
import { LANGUAGES } from '../data/snippets';

export default function CustomCodeModal({ onClose, onSaveCustomSnippet }) {
  const [title, setTitle] = useState('');
  const [language, setLanguage] = useState('javascript');
  const [code, setCode] = useState('');
  const [error, setError] = useState('');

  const handleSave = () => {
    const trimmed = code.trim();
    if (!trimmed) {
      setError('Please paste or type a valid code snippet.');
      return;
    }

    const newSnippet = {
      title: title.trim() || 'Custom Code Snippet',
      language,
      code: trimmed
    };

    onSaveCustomSnippet(newSnippet);
    onClose();
  };

  const handleTrimWhitespace = () => {
    const lines = code.split('\n');
    const cleaned = lines.map(line => line.trimEnd()).join('\n').trim();
    setCode(cleaned);
  };

  return (
    <div className="fixed inset-0 bg-black/75 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in">
      <div className="w-full max-w-2xl bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded-2xl shadow-2xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--border-color)]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[var(--color-pink)]/20 text-[var(--color-pink)] flex items-center justify-center">
              <Code className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-[var(--text-main)]">Paste Custom Code</h3>
              <p className="text-xs text-[var(--text-muted)] font-mono">Practice typing your own code snippets</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-main)] hover:bg-[var(--bg-editor)] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 flex flex-col gap-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-mono text-[var(--text-muted)] mb-1">Snippet Title</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. React Custom Hook"
                className="w-full px-3 py-2 rounded-xl bg-[var(--bg-editor)] border border-[var(--border-color)] text-xs text-[var(--text-main)] focus:outline-none focus:border-[var(--color-accent)] font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-mono text-[var(--text-muted)] mb-1">Language</label>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[var(--bg-editor)] border border-[var(--border-color)] text-xs text-[var(--text-main)] focus:outline-none focus:border-[var(--color-accent)] font-mono"
              >
                {LANGUAGES.filter(l => l.id !== 'all').map((lang) => (
                  <option key={lang.id} value={lang.id}>
                    {lang.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-mono text-[var(--text-muted)]">Code Snippet</label>
              <button
                onClick={handleTrimWhitespace}
                className="text-[11px] font-mono text-[var(--color-cyan)] hover:underline"
              >
                Auto-Trim Trailing Spaces
              </button>
            </div>
            <textarea
              rows={8}
              value={code}
              onChange={(e) => {
                setCode(e.target.value);
                setError('');
              }}
              placeholder={`// Paste your code here...\nfunction example() {\n    return "Hello World";\n}`}
              className="w-full p-4 rounded-xl bg-[var(--bg-editor)] border border-[var(--border-color)] text-xs font-code text-[var(--text-main)] focus:outline-none focus:border-[var(--color-accent)] resize-none"
            />
          </div>

          {error && <div className="text-xs text-[var(--color-error)] font-mono">{error}</div>}
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-[var(--border-color)] bg-[var(--bg-editor)]">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--text-main)] transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="flex items-center gap-2 px-5 py-2 rounded-xl bg-[var(--color-pink)] text-[var(--bg-primary)] text-xs font-bold hover:opacity-90 transition-opacity shadow-md"
          >
            <Plus className="w-4 h-4" />
            <span>Start Practice</span>
          </button>
        </div>
      </div>
    </div>
  );
}
