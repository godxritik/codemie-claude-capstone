// Pure helpers for the theme toggle (TIME-30). No DOM globals: callers pass window/root/storage in.
// The inline pre-paint script in index.html repeats STORAGE_KEY, DEFAULT_THEME,
// FOLLOW_OS_ON_FIRST_VISIT and PERSIST_THEME; test/theme.test.js keeps them in sync.

export const THEMES = Object.freeze(['dark', 'light']);
export const DEFAULT_THEME = 'dark';
export const FOLLOW_OS_ON_FIRST_VISIT = true;
export const PERSIST_THEME = true;
export const STORAGE_KEY = 'timetable-theme';
export const SWITCHING_CLASS = 'theme-switching';

export function isTheme(value) {
  return typeof value === 'string' && THEMES.includes(value);
}

export function nextTheme(theme) {
  if (theme === 'dark') return 'light';
  if (theme === 'light') return 'dark';
  return DEFAULT_THEME;
}

// Order: stored choice, then OS preference (first visit only), then fallback.
export function resolveTheme(
  { stored, osPrefers } = {},
  { followOs = FOLLOW_OS_ON_FIRST_VISIT, fallback = DEFAULT_THEME } = {},
) {
  if (isTheme(stored)) return stored;
  if (followOs && isTheme(osPrefers)) return osPrefers;
  return isTheme(fallback) ? fallback : 'dark';
}

// localStorage access throws in some privacy modes.
export function safeStorage(win) {
  try {
    return win?.localStorage ?? null;
  } catch {
    return null;
  }
}

export function readStoredTheme(storage) {
  if (!storage) return null;
  let value;
  try {
    value = storage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
  return isTheme(value) ? value : null;
}

export function writeStoredTheme(storage, theme) {
  if (!storage || !isTheme(theme)) return false;
  try {
    storage.setItem(STORAGE_KEY, theme);
    return true;
  } catch {
    return false;
  }
}

// `schedule` lets the caller delay removing the switching class until styles are computed.
export function applyTheme(root, theme, schedule = (fn) => fn()) {
  if (!root || !isTheme(theme)) return false;
  root.classList.add(SWITCHING_CLASS);
  root.setAttribute('data-theme', theme);
  schedule(() => root.classList.remove(SWITCHING_CLASS));
  return true;
}
