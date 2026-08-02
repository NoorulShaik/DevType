const SETTINGS_KEY = 'devtype_settings';
const CUSTOM_SNIPPETS_KEY = 'devtype_custom_snippets';
const HISTORY_KEY = 'devtype_test_history';

export const DEFAULT_SETTINGS = {
  theme: 'dracula',
  fontFamily: 'JetBrains Mono',
  fontSize: 16,
  soundProfile: 'cherry_blue',
  autoIndent: true,
  showWhitespace: true,
  tabSize: 4,
  testMode: 'time', // 'time', 'words', 'custom'
  testDuration: 30, // 15, 30, 60, 120
  blindMode: false,
  quickRestart: 'tab' // 'tab' or 'off'
};

export function getStoredSettings() {
  try {
    const data = localStorage.getItem(SETTINGS_KEY);
    return data ? { ...DEFAULT_SETTINGS, ...JSON.parse(data) } : DEFAULT_SETTINGS;
  } catch (e) {
    return DEFAULT_SETTINGS;
  }
}

export function saveStoredSettings(settings) {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch (e) {
    console.error('Failed to save settings to localStorage', e);
  }
}

export function getCustomSnippets() {
  try {
    const data = localStorage.getItem(CUSTOM_SNIPPETS_KEY);
    return data ? JSON.parse(data) : [];
  } catch (e) {
    return [];
  }
}

export function saveCustomSnippet(snippet) {
  try {
    const list = getCustomSnippets();
    const newSnippet = {
      ...snippet,
      id: `custom_${Date.now()}`,
      category: 'custom',
      difficulty: 'Custom'
    };
    list.unshift(newSnippet);
    localStorage.setItem(CUSTOM_SNIPPETS_KEY, JSON.stringify(list));
    return newSnippet;
  } catch (e) {
    console.error('Failed to save custom snippet', e);
    return null;
  }
}

export function deleteCustomSnippet(id) {
  try {
    const list = getCustomSnippets().filter((s) => s.id !== id);
    localStorage.setItem(CUSTOM_SNIPPETS_KEY, JSON.stringify(list));
    return list;
  } catch (e) {
    return [];
  }
}

export function getTestHistory() {
  try {
    const data = localStorage.getItem(HISTORY_KEY);
    return data ? JSON.parse(data) : [];
  } catch (e) {
    return [];
  }
}

export function saveTestResult(result) {
  try {
    const history = getTestHistory();
    history.unshift({
      ...result,
      timestamp: Date.now()
    });
    // Keep max 50 recent results
    const trimmed = history.slice(0, 50);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(trimmed));
  } catch (e) {
    console.error('Failed to save test result', e);
  }
}
