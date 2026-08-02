import React, { useState, useEffect, useRef } from 'react';
import { Search, Code, Palette, Volume2, RotateCcw, PlusCircle, X } from 'lucide-react';
import { LANGUAGES } from '../data/snippets';

export default function CommandPalette({
  isOpen,
  onClose,
  onSelectLanguage,
  onUpdateSettings,
  onRestartTest,
  onOpenCustomModal
}) {
  const [search, setSearch] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef(null);

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const COMMAND_ITEMS = [
    {
      category: 'Actions',
      items: [
        { id: 'action_restart', label: 'Restart Typing Test', icon: RotateCcw, action: onRestartTest },
        { id: 'action_custom', label: 'Paste Custom Code Snippet', icon: PlusCircle, action: onOpenCustomModal }
      ]
    },
    {
      category: 'Languages',
      items: LANGUAGES.map(lang => ({
        id: `lang_${lang.id}`,
        label: `Switch Language to ${lang.name}`,
        icon: Code,
        action: () => onSelectLanguage(lang.id)
      }))
    },
    {
      category: 'Themes',
      items: [
        { id: 'theme_dracula', label: 'Theme: Dracula', icon: Palette, action: () => onUpdateSettings({ theme: 'dracula' }) },
        { id: 'theme_one_dark', label: 'Theme: One Dark Pro', icon: Palette, action: () => onUpdateSettings({ theme: 'one_dark' }) },
        { id: 'theme_monokai', label: 'Theme: Monokai', icon: Palette, action: () => onUpdateSettings({ theme: 'monokai' }) },
        { id: 'theme_cyberpunk', label: 'Theme: Cyberpunk 2077', icon: Palette, action: () => onUpdateSettings({ theme: 'cyberpunk' }) },
        { id: 'theme_nord', label: 'Theme: Nord Ice', icon: Palette, action: () => onUpdateSettings({ theme: 'nord' }) },
        { id: 'theme_tokyo', label: 'Theme: Tokyo Night', icon: Palette, action: () => onUpdateSettings({ theme: 'tokyo_night' }) }
      ]
    },
    {
      category: 'Sounds',
      items: [
        { id: 'sound_blue', label: 'Sound: Cherry MX Blue (Clicky)', icon: Volume2, action: () => onUpdateSettings({ soundProfile: 'cherry_blue' }) },
        { id: 'sound_red', label: 'Sound: Cherry MX Red (Linear)', icon: Volume2, action: () => onUpdateSettings({ soundProfile: 'cherry_red' }) },
        { id: 'sound_thock', label: 'Sound: Custom Thock', icon: Volume2, action: () => onUpdateSettings({ soundProfile: 'thock' }) },
        { id: 'sound_typewriter', label: 'Sound: Vintage Typewriter', icon: Volume2, action: () => onUpdateSettings({ soundProfile: 'typewriter' }) },
        { id: 'sound_off', label: 'Sound: Mute / Off', icon: Volume2, action: () => onUpdateSettings({ soundProfile: 'off' }) }
      ]
    }
  ];

  // Filter items by search query
  const filteredGroups = COMMAND_ITEMS.map(group => ({
    ...group,
    items: group.items.filter(item => item.label.toLowerCase().includes(search.toLowerCase()))
  })).filter(group => group.items.length > 0);

  const flatItems = filteredGroups.flatMap(group => group.items);

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex(prev => (prev + 1) % Math.max(1, flatItems.length));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex(prev => (prev - 1 + flatItems.length) % Math.max(1, flatItems.length));
    } else if (e.key === 'Enter' && flatItems[selectedIndex]) {
      e.preventDefault();
      flatItems[selectedIndex].action();
      onClose();
    } else if (e.key === 'Escape') {
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 bg-black/75 backdrop-blur-sm flex items-start justify-center z-50 pt-20 p-4 animate-fade-in">
      <div className="w-full max-w-xl bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded-2xl shadow-2xl overflow-hidden flex flex-col">
        {/* Search Bar */}
        <div className="flex items-center px-4 py-3 border-b border-[var(--border-color)] bg-[var(--bg-editor)]">
          <Search className="w-4 h-4 text-[var(--text-muted)] mr-3" />
          <input
            ref={inputRef}
            type="text"
            value={search}
            onChange={e => {
              setSearch(e.target.value);
              setSelectedIndex(0);
            }}
            onKeyDown={handleKeyDown}
            placeholder="Type a command, language, theme, or shortcut..."
            className="w-full bg-transparent text-sm text-[var(--text-main)] focus:outline-none font-mono"
          />
          <button onClick={onClose} className="p-1 text-[var(--text-muted)] hover:text-[var(--text-main)]">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Command Groups */}
        <div className="p-2 max-h-80 overflow-y-auto font-mono">
          {flatItems.length === 0 ? (
            <div className="p-6 text-center text-xs text-[var(--text-muted)]">No matching commands found</div>
          ) : (
            filteredGroups.map(group => (
              <div key={group.category} className="mb-2">
                <div className="px-3 py-1 text-[10px] uppercase font-bold text-[var(--text-muted)] tracking-wider">
                  {group.category}
                </div>
                {group.items.map(item => {
                  const itemIndex = flatItems.findIndex(i => i.id === item.id);
                  const isSelected = itemIndex === selectedIndex;
                  const Icon = item.icon;

                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        item.action();
                        onClose();
                      }}
                      className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs text-left transition-colors ${
                        isSelected
                          ? 'bg-[var(--color-accent)]/20 text-[var(--color-accent)] font-bold'
                          : 'text-[var(--text-main)] hover:bg-[var(--bg-editor)]'
                      }`}
                    >
                      <Icon className="w-4 h-4 text-[var(--color-cyan)]" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
