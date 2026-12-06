import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import {
  DEFAULT_THEME,
  FOLLOW_OS_ON_FIRST_VISIT,
  PERSIST_THEME,
  STORAGE_KEY,
  SWITCHING_CLASS,
  THEMES,
  applyTheme,
  isTheme,
  nextTheme,
  readStoredTheme,
  resolveTheme,
  safeStorage,
  writeStoredTheme,
} from '../frontend/src/lib/theme.js';

// Unit tests for the theme helper (TIME-30). No DOM needed.

function fakeStorage(initial = {}) {
  const data = { ...initial };
  return {
    data,
    getItem: (k) => (k in data ? data[k] : null),
    setItem: (k, v) => {
      data[k] = String(v);
    },
  };
}

function fakeRoot() {
  const classes = new Set();
  const attrs = {};
  return {
    classes,
    attrs,
    classList: { add: (c) => classes.add(c), remove: (c) => classes.delete(c) },
    setAttribute: (k, v) => {
      attrs[k] = v;
    },
  };
}

test('TIME-30: isTheme accepts only dark and light', () => {
  assert.equal(isTheme('dark'), true);
  assert.equal(isTheme('light'), true);
  for (const bad of ['Dark', 'LIGHT', '', null, undefined, 'blue', '__proto__', 1, {}, ['dark']]) {
    assert.equal(isTheme(bad), false, String(bad));
  }
  assert.ok(Object.isFrozen(THEMES));
  assert.deepEqual([...THEMES], ['dark', 'light']);
});

test('TIME-30: decided defaults (Q-1, Q-2, Q-3)', () => {
  assert.equal(DEFAULT_THEME, 'dark');
  assert.equal(PERSIST_THEME, true);
  assert.equal(FOLLOW_OS_ON_FIRST_VISIT, true);
  assert.equal(STORAGE_KEY, 'timetable-theme');
});

test('TIME-30: nextTheme flips dark and light both ways', () => {
  assert.equal(nextTheme('dark'), 'light');
  assert.equal(nextTheme('light'), 'dark');
  assert.equal(nextTheme('x'), DEFAULT_THEME);
  assert.equal(nextTheme(undefined), DEFAULT_THEME);
});

test('TIME-30: resolveTheme order stored > OS > fallback', () => {
  // stored wins over everything
  assert.equal(resolveTheme({ stored: 'light', osPrefers: 'dark' }), 'light');
  assert.equal(resolveTheme({ stored: 'dark', osPrefers: 'light' }, { followOs: true }), 'dark');
  // OS next, only when followOs is on
  assert.equal(resolveTheme({ stored: null, osPrefers: 'light' }, { followOs: true, fallback: 'dark' }), 'light');
  assert.equal(resolveTheme({ stored: null, osPrefers: 'dark' }, { followOs: true, fallback: 'light' }), 'dark');
  assert.equal(resolveTheme({ stored: null, osPrefers: 'light' }, { followOs: false, fallback: 'dark' }), 'dark');
  // fallback, then 'dark' when fallback is invalid
  assert.equal(resolveTheme({ stored: null, osPrefers: null }, { fallback: 'light' }), 'light');
  assert.equal(resolveTheme({}, { fallback: 'nope' }), 'dark');
  assert.equal(resolveTheme(), DEFAULT_THEME);
  // tampered stored value is ignored (NFR-6)
  assert.equal(resolveTheme({ stored: 'blue', osPrefers: 'light' }, { followOs: true }), 'light');
  assert.equal(resolveTheme({ stored: 'blue', osPrefers: null }), DEFAULT_THEME);
});

test('TIME-30: readStoredTheme and writeStoredTheme use STORAGE_KEY', () => {
  const s = fakeStorage();
  assert.equal(readStoredTheme(s), null);
  assert.equal(writeStoredTheme(s, 'light'), true);
  assert.equal(s.data[STORAGE_KEY], 'light');
  assert.equal(readStoredTheme(s), 'light');
  assert.equal(writeStoredTheme(s, 'blue'), false);
  assert.equal(s.data[STORAGE_KEY], 'light');
  assert.equal(readStoredTheme(fakeStorage({ [STORAGE_KEY]: 'blue' })), null);
});

test('TIME-30: storage helpers return null/false when storage is missing or throws', () => {
  const throwing = {
    getItem: () => {
      throw new Error('denied');
    },
    setItem: () => {
      throw new Error('quota');
    },
  };
  assert.equal(readStoredTheme(null), null);
  assert.equal(readStoredTheme(throwing), null);
  assert.equal(writeStoredTheme(null, 'dark'), false);
  assert.equal(writeStoredTheme(throwing, 'dark'), false);
  assert.equal(safeStorage(undefined), null);
  assert.equal(safeStorage({}), null);
  const win = {
    get localStorage() {
      throw new Error('SecurityError');
    },
  };
  assert.equal(safeStorage(win), null);
  const ls = fakeStorage();
  assert.equal(safeStorage({ localStorage: ls }), ls);
});

test('TIME-30: applyTheme sets data-theme and removes theme-switching in the scheduled callback', () => {
  const root = fakeRoot();
  let pending = null;
  assert.equal(applyTheme(root, 'light', (fn) => (pending = fn)), true);
  assert.equal(root.attrs['data-theme'], 'light');
  assert.ok(root.classes.has(SWITCHING_CLASS));
  pending();
  assert.ok(!root.classes.has(SWITCHING_CLASS));

  // default scheduler runs immediately
  assert.equal(applyTheme(root, 'dark'), true);
  assert.equal(root.attrs['data-theme'], 'dark');
  assert.ok(!root.classes.has(SWITCHING_CLASS));

  // invalid input changes nothing
  const other = fakeRoot();
  assert.equal(applyTheme(other, 'blue'), false);
  assert.equal(applyTheme(null, 'dark'), false);
  assert.deepEqual(other.attrs, {});
  assert.equal(other.classes.size, 0);
});

test('TIME-30: index.html pre-paint script matches lib/theme.js constants', () => {
  const html = readFileSync(new URL('../frontend/index.html', import.meta.url), 'utf8');
  const script = html.match(/<script>([\s\S]*?)<\/script>/)?.[1];
  assert.ok(script, 'inline pre-paint script present');
  assert.ok(script.includes(`var KEY = '${STORAGE_KEY}'`));
  assert.ok(script.includes(`var DEFAULT = '${DEFAULT_THEME}'`));
  assert.ok(script.includes(`var FOLLOW_OS = ${FOLLOW_OS_ON_FIRST_VISIT}`));
  assert.ok(script.includes(`var PERSIST = ${PERSIST_THEME}`));
  // only the allow-listed theme names appear as string literals
  const literals = [...script.matchAll(/'([^']*)'/g)].map((m) => m[1]);
  const allowed = new Set([STORAGE_KEY, 'dark', 'light', 'data-theme', '(prefers-color-scheme: light)', '(prefers-color-scheme: dark)']);
  for (const lit of literals) assert.ok(allowed.has(lit), `unexpected literal ${lit}`);
});
