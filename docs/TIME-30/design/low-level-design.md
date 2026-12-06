# Low-level design - TIME-30

| Field | Value |
| --- | --- |
| Ticket | TIME-30: Users must be able to switch to dark theme |
| Phase | 3 - Design |
| Author | designer |
| Date | 2026-12-06 |
| Status | For review |
| Sources | `docs/TIME-30/analysis/requirements.md` (AC1-AC10, NFR-1-NFR-6); `docs/TIME-30/plan/implementation-plan.md` (WI-1-WI-10); `docs/TIME-30/design/architecture.md`; `docs/TIME-30/design/high-level-design.md`; `timetable-app/frontend/index.html`; `timetable-app/frontend/src/main.jsx`; `timetable-app/frontend/src/App.jsx`; `timetable-app/frontend/src/index.css`; `timetable-app/frontend/tailwind.config.js`; `timetable-app/frontend/src/components/ui/*.jsx`; `timetable-app/frontend/src/lib/glow.js`; `timetable-app/test/cursorGlow.test.js`; `tests/playwright.config.js`. Contrast ratios below are WCAG 2.1 relative-luminance values computed by the designer from the hex values in `tailwind.config.js`; testing must re-verify them (AC8). Confluence: pending sync |
| Jira | Synced (TIME-30) |

## 1. Database

None. No SQLite change: UI-only ticket; tables `entries` and `templates` and index on `(date, start_min)` are untouched; no migration SQL.

## 2. API

None. No endpoint is added or changed: the theme is resolved, applied and stored in the browser only; `server.js`, `lib/api.js` and the `{error, field}` error shape are untouched.

## 3. Backend functions

None. No `server.js` or backend pure-module change (`scheduler.js`, `summary.js`, `export.js` unchanged). The new pure helpers are frontend modules and are specified in section 4.1.

## 4. Frontend

Values marked `TBD (Q-n)` must not be finalised by the developer until the human answers; values marked `Proposal` are the designer's recommendation and need human confirmation.

### 4.1 `frontend/src/lib/theme.js` (new, pure, no DOM globals; WI-1)

| Export | Signature | Behaviour |
| --- | --- | --- |
| `THEMES` | `readonly ['dark', 'light']` | `Object.freeze`d allow-list (NFR-6, A-2). |
| `DEFAULT_THEME` | `'dark' \| 'light'` | `TBD (Q-1)`. Proposal: `'dark'` (current look unchanged for existing users). |
| `FOLLOW_OS_ON_FIRST_VISIT` | `boolean` | `TBD (Q-3)`. Proposal: `true`. |
| `PERSIST_THEME` | `boolean` | `TBD (Q-2)`. Proposal: `true`. |
| `STORAGE_KEY` | `'timetable-theme'` | `localStorage` key; read and written only when `PERSIST_THEME` is `true`. |
| `SWITCHING_CLASS` | `'theme-switching'` | Class added to `<html>` during a swap. |
| `isTheme(value)` | `(unknown) => boolean` | `typeof value === 'string' && THEMES.includes(value)`. Exact, case-sensitive. |
| `nextTheme(theme)` | `(unknown) => 'dark' \| 'light'` | `'dark'` -> `'light'`; `'light'` -> `'dark'`; any other input -> `DEFAULT_THEME`. |
| `resolveTheme(input, options)` | `({ stored, osPrefers }, { followOs = FOLLOW_OS_ON_FIRST_VISIT, fallback = DEFAULT_THEME } = {}) => 'dark' \| 'light'` | Order: 1. `isTheme(stored)` -> `stored`; 2. `followOs && isTheme(osPrefers)` -> `osPrefers`; 3. `isTheme(fallback)` ? `fallback` : `'dark'`. |
| `safeStorage(win)` | `(object \| undefined) => Storage \| null` | `try { return win?.localStorage ?? null } catch { return null }` (access throws in some privacy modes). |
| `readStoredTheme(storage)` | `(Storage \| null) => 'dark' \| 'light' \| null` | `null` if `storage` is falsy; `try { v = storage.getItem(STORAGE_KEY) } catch { return null }`; return `isTheme(v) ? v : null`. |
| `writeStoredTheme(storage, theme)` | `(Storage \| null, unknown) => boolean` | `false` if `storage` is falsy or `!isTheme(theme)`; `try { storage.setItem(STORAGE_KEY, theme); return true } catch { return false }`. |
| `applyTheme(root, theme, schedule)` | `(Element-like, unknown, (fn) => void = (fn) => fn()) => boolean` | `false` if `!root` or `!isTheme(theme)`. Else `root.classList.add(SWITCHING_CLASS)`; `root.setAttribute('data-theme', theme)`; `schedule(() => root.classList.remove(SWITCHING_CLASS))`; return `true`. |

Errors: no function throws; invalid input returns `null`, `false` or the fallback theme. No notice is raised for storage failure (not user-actionable).

### 4.2 Pre-paint script (WI-3, AC7)

Location `TBD (Q-9)`. Proposal: option A.

Option A (proposal): inline classic script in `frontend/index.html` `<head>`, directly after `<meta name="viewport" ...>`. Vite keeps inline non-module scripts as written. Constants must equal `lib/theme.js` (checked by unit test, R-5):

```html
<script>
  (function () {
    var KEY = 'timetable-theme';      // = STORAGE_KEY
    var DEFAULT = 'dark';             // = DEFAULT_THEME, TBD (Q-1)
    var FOLLOW_OS = true;             // = FOLLOW_OS_ON_FIRST_VISIT, TBD (Q-3)
    var PERSIST = true;               // = PERSIST_THEME, TBD (Q-2)
    var theme = null;
    if (PERSIST) {
      try {
        var s = window.localStorage.getItem(KEY);
        if (s === 'dark' || s === 'light') theme = s;
      } catch (e) {}
    }
    if (!theme && FOLLOW_OS && window.matchMedia) {
      if (window.matchMedia('(prefers-color-scheme: light)').matches) theme = 'light';
      else if (window.matchMedia('(prefers-color-scheme: dark)').matches) theme = 'dark';
    }
    document.documentElement.setAttribute('data-theme', theme || DEFAULT);
  })();
</script>
```

Option B (alternative): in `main.jsx` before `createRoot(...)`:

```js
import { applyTheme, readStoredTheme, resolveTheme, safeStorage, PERSIST_THEME } from './lib/theme.js';
const mq = (q) => typeof window.matchMedia === 'function' && window.matchMedia(q).matches;
const osPrefers = mq('(prefers-color-scheme: light)') ? 'light' : mq('(prefers-color-scheme: dark)') ? 'dark' : null;
const stored = PERSIST_THEME ? readStoredTheme(safeStorage(window)) : null;
applyTheme(document.documentElement, resolveTheme({ stored, osPrefers }));
```

Option B has no duplicated constants but runs after the deferred module loads, so a wrong-theme flash is possible when the resolved theme is not the CSS default (`:root` = dark).

### 4.3 `frontend/tailwind.config.js` (WI-4)

Add a helper above the export and replace only the listed shades; every other shade keeps its current hex value.

```js
const v = (name) => `rgb(var(--tt-${name}) / <alpha-value>)`;
// colors (inside theme.extend.colors):
white: v('white'),
slate: { 50: v('slate-50'), 100: v('slate-100'), 200: v('slate-200'), 300: v('slate-300'), 400: v('slate-400'),
         500: v('slate-500'), 600: v('slate-600'), 700: v('slate-700'), 800: v('slate-800'), 900: v('slate-900'), 950: v('slate-950') },
brand:   { /* 50, 100, 200, 500-900 unchanged hex */ 300: v('brand-300'), 400: v('brand-400') },
rose:    { /* 400, 500, 600 unchanged hex */ 200: v('rose-200'), 300: v('rose-300') },
amber:   { /* 400, 500 unchanged hex */ 200: v('amber-200'), 300: v('amber-300') },
emerald: { /* 400, 500 unchanged hex */ 200: v('emerald-200'), 300: v('emerald-300') },
sky:     { /* 400, 500 unchanged hex */ 300: v('sky-300') },
violet:  { /* 400, 500 unchanged hex */ 300: v('violet-300') },
pink:    { /* 400, 500 unchanged hex */ 300: v('pink-300') },
```

`darkMode` key is not added (no `dark:` variants are used).

### 4.4 `frontend/src/index.css` (WI-4, WI-5, WI-8)

Variable values are `R G B` channels. Dark values equal the current hex values, so the dark theme is unchanged.

| Variable | Dark (`:root`) | Light (`html[data-theme="light"]`) | Light source |
| --- | --- | --- | --- |
| `--tt-white` | `255 255 255` | `48 56 65` (`#303841`) | Proposal, TBD (Q-11) |
| `--tt-slate-50` | `246 243 236` | `28 33 39` | Inverted scale (dark 950) |
| `--tt-slate-100` | `239 232 221` | `48 56 65` | Inverted (dark 900) |
| `--tt-slate-200` | `216 208 192` | `60 69 80` | Inverted (dark 800) |
| `--tt-slate-300` | `191 182 163` | `74 85 96` | Inverted (dark 700) |
| `--tt-slate-400` | `163 155 137` | `107 100 86` | Inverted (dark 600) |
| `--tt-slate-500` | `140 133 117` | `107 100 86` | Proposal (mid value 140 133 117 gives about 3.3:1 on `#f6f3ec`), TBD (Q-10) |
| `--tt-slate-600` | `107 100 86` | `163 155 137` | Inverted (dark 400) |
| `--tt-slate-700` | `74 85 96` | `191 182 163` | Inverted (dark 300) |
| `--tt-slate-800` | `60 69 80` | `216 208 192` | Inverted (dark 200) |
| `--tt-slate-900` | `48 56 65` | `239 232 221` | Inverted (dark 100) |
| `--tt-slate-950` | `28 33 39` | `246 243 236` | Inverted (dark 50) |
| `--tt-brand-300` | `174 207 208` | `58 90 96` (`#3a5a60`, brand-800) | Proposal, about 6.7:1 on `#f6f3ec` |
| `--tt-brand-400` | `139 185 187` | `76 116 122` (`#4c747a`, brand-700) | Proposal: focus ring about 4.6:1 on `#f6f3ec` (dark value gives about 1.9:1) |
| `--tt-emerald-200` | `220 235 235` | `42 67 71` (`#2a4347`, brand-900) | Proposal, about 9.5:1 |
| `--tt-emerald-300` | `195 221 221` | `58 90 96` | Proposal, about 6.7:1 |
| `--tt-sky-300` | `174 207 208` | `76 116 122` | Proposal, about 4.6:1 |
| `--tt-violet-300` | `139 185 187` | `42 67 71` | Proposal, about 9.5:1 |
| `--tt-rose-200` | `255 208 186` | TBD | TBD (Q-10): no existing shade reaches 4.5:1 |
| `--tt-rose-300` | `255 171 133` | TBD | TBD (Q-10) |
| `--tt-amber-200` | `255 220 194` | TBD | TBD (Q-10) |
| `--tt-amber-300` | `255 189 143` | TBD | TBD (Q-10) |
| `--tt-pink-300` | `255 205 184` | TBD | TBD (Q-10) |

Rule changes (inside `@layer base` unless stated):

```css
:root { color-scheme: dark; /* + all dark --tt-* variables from the table */ }
html[data-theme="light"] { color-scheme: light; /* + all light --tt-* variables from the table */ }

/* AC9, NFR-2, NFR-4: swap with no transition, for every user */
html.theme-switching *,
html.theme-switching *::before,
html.theme-switching *::after { transition: none !important; }

/* Q-6 proposal: screen blend is near invisible on cream */
html[data-theme="light"] #cursor-glow { mix-blend-mode: multiply; }
```

- Replace `html { color-scheme: dark; }` (`index.css:6-8`) with the `:root` rule above.
- `body` rule (`index.css:9-11`) and `select option` rule (`index.css:60-62`) stay as written; they repaint through the variables.
- Print (outside `@layer`, inside the existing `@media print`): `TBD (Q-5)`. Proposal: add `html[data-theme] { color-scheme: light; /* + all light --tt-* variables */ }` before the existing `html, body { background: white; color: black; }`, so print is light in both themes. Specificity `(0,1,1)` and later source order override `html[data-theme="light"]`.

### 4.5 `frontend/src/components/ThemeToggle.jsx` (new; WI-6)

| Item | Value |
| --- | --- |
| Props | `theme: 'dark' \| 'light'`, `onToggle: () => void` |
| State | None |
| Wrapper | `<GlassCard as="div" className="flex p-1">` (same as `ViewTabs`, `App.jsx:168`) |
| Element | `<button type="button" onClick={onToggle} aria-pressed={theme === 'dark'}>` |
| Accessible name | `Dark theme` (fixed; state is carried by `aria-pressed`, AC5) |
| Content | `<Icon size={15} aria-hidden="true" />` with `Icon = theme === 'dark' ? Moon : Sun` (`lucide-react`), then visible text `Dark theme`. Look `TBD (Q-4)`; icon-only variant uses `aria-label="Dark theme"` and no visible text |
| Classes | `flex h-8 min-w-8 items-center justify-center gap-1.5 rounded-lg px-3 text-sm font-medium transition-all duration-150 hover:scale-[1.03] motion-reduce:hover:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400` plus `bg-brand-500 text-white shadow-md shadow-brand-500/30` when pressed, `text-slate-300 hover:bg-white/10` when not pressed (same tokens as `ViewTabs`, `App.jsx:175-177`) |
| Size | Height 32 px (`h-8`), minimum width 32 px (`min-w-8`): meets 24 x 24 px (NFR-3) |
| Print | Inherits `no-print` from parent group (`App.jsx:95`) |

### 4.6 `frontend/src/App.jsx` (WI-6, WI-7)

- Imports: `ThemeToggle` from `./components/ThemeToggle.jsx`; `DEFAULT_THEME, PERSIST_THEME, applyTheme, isTheme, nextTheme, safeStorage, writeStoredTheme` from `./lib/theme.js`.
- State: `const [theme, setTheme] = useState(() => { const t = document.documentElement.getAttribute('data-theme'); return isTheme(t) ? t : DEFAULT_THEME; });`
- Effect: `useEffect(() => { applyTheme(document.documentElement, theme, (fn) => requestAnimationFrame(() => requestAnimationFrame(fn))); }, [theme]);` (two frames so styles are computed with transitions disabled before the class is removed).
- Handler: `function toggleTheme() { const next = nextTheme(theme); setTheme(next); if (PERSIST_THEME) writeStoredTheme(safeStorage(window), next); }` (writes only on user action, never on load, so an OS-derived first theme is not locked in).
- Render: inside `div.flex.flex-wrap.items-center.gap-2.no-print` (`App.jsx:95`), after `<ViewTabs ... />`: `<ThemeToggle theme={theme} onToggle={toggleTheme} />` (placement TBD Q-4).
- `DateNav` input (`App.jsx:150`): remove `[color-scheme:dark]`.
- Root wrapper (`App.jsx:86`) and `BackgroundDecor` (`App.jsx:186-194`): no class change.

### 4.7 Other components (WI-7)

Remove only the `[color-scheme:dark]` utility; no other class change:

| File | Lines |
| --- | --- |
| `components/AddEntryForm.jsx` | 55, 66, 75 |
| `components/EntryItem.jsx` | 112, 131 |
| `components/GeneratorPanel.jsx` | 172 |
| `components/ScheduleView.jsx` | 96 |
| `components/TaskRow.jsx` | 32, 42 |

`components/ui/*.jsx` and `lib/categoryMeta.js`: no change.

## 5. Sequence diagrams

First load (option A, TBD Q-9):

```mermaid
sequenceDiagram
  participant B as Browser
  participant S as Inline pre-paint script
  participant LS as localStorage
  participant H as html element
  participant R as React App
  B->>S: parse head
  S->>LS: getItem('timetable-theme')
  LS-->>S: 'light' | 'dark' | other | throws
  alt valid stored value
    S->>H: setAttribute('data-theme', stored)
  else no valid value
    S->>B: matchMedia('(prefers-color-scheme: light)')
    S->>H: setAttribute('data-theme', os or DEFAULT_THEME)
  end
  B->>B: first paint with resolved variables
  B->>R: load module, createRoot
  R->>H: getAttribute('data-theme')
  R->>R: useState(theme)
```

Toggle (AC2, AC3, AC4, AC6, AC9):

```mermaid
sequenceDiagram
  actor U as User
  participant T as ThemeToggle
  participant A as App
  participant L as lib/theme.js
  participant H as html element
  participant LS as localStorage
  U->>T: click / Enter / Space
  T->>A: onToggle()
  A->>L: nextTheme(theme)
  L-->>A: next
  A->>A: setTheme(next)
  A->>L: writeStoredTheme(safeStorage(window), next)
  L->>LS: setItem('timetable-theme', next)
  LS-->>L: ok
  L-->>A: true
  A->>L: applyTheme(html, next, twoFrames) (effect)
  L->>H: classList.add('theme-switching')
  L->>H: setAttribute('data-theme', next)
  Note over H: variables swap, no transition
  L->>H: classList.remove('theme-switching') after 2 frames
  A->>T: re-render aria-pressed, icon
```

Error flow, storage unavailable (AC6 degraded):

```mermaid
sequenceDiagram
  actor U as User
  participant A as App
  participant L as lib/theme.js
  participant LS as localStorage
  participant H as html element
  U->>A: toggle
  A->>L: writeStoredTheme(safeStorage(window), next)
  L->>LS: setItem(...)
  LS--xL: throws QuotaExceededError / SecurityError
  L-->>A: false (no notice shown)
  A->>L: applyTheme(html, next)
  L->>H: data-theme = next
  Note over U,H: Theme switches for this session; after reload the pre-paint rule falls back to OS or DEFAULT_THEME
```

## 6. Accessibility

| Requirement | Implementation |
| --- | --- |
| AC4 keyboard operation | Native `<button type="button">`: Tab focus, Enter and Space activate with no extra handler |
| AC4 visible focus | `focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400`; light `--tt-brand-400` proposal `#4c747a` (about 4.6:1 against `#f6f3ec`) so the ring meets 3:1 non-text contrast |
| AC5 name and state | Fixed name `Dark theme`; `aria-pressed="true"` when dark, `"false"` when light; icon `aria-hidden="true"` |
| NFR-3 target size | 32 x 32 px minimum (`h-8 min-w-8`) |
| AC8 / NFR-1 contrast | Body text: dark `#EFE8DD` on `#1c2127` about 13.3:1; light `#303841` on `#f6f3ec` about 10.7:1; light `slate-300` `#4a5560` about 6.9:1; light `slate-400` `#6b6456` about 5.3:1; accent shades per 4.4, oranges TBD (Q-10) |
| AC8 native controls | `color-scheme` on `:root` (dark) or `html[data-theme="light"]` (light), inherited by date, time, select controls |
| AC9 / NFR-2 reduced motion | `theme-switching` class removes all transitions during the swap for every user; `motion-reduce:hover:scale-100` on the toggle |
| Colour independence | State shown by icon change (`Moon` / `Sun`) and `aria-pressed` styling, not by colour alone; category chips keep text + icon |
| AC10 print | Parent group has `no-print`; print palette TBD (Q-5) |

## 7. Test hooks

| AC | Test type | Test name | Notes |
| --- | --- | --- | --- |
| AC3 | unit (`node:test`, `timetable-app/test/theme.test.js`) | `TIME-30: nextTheme flips dark and light both ways` | Also `nextTheme('x') === DEFAULT_THEME` |
| AC6 | unit | `TIME-30: readStoredTheme and writeStoredTheme use STORAGE_KEY` | Fake storage object `{ getItem, setItem }` |
| AC6 | unit | `TIME-30: storage helpers return null/false when storage is missing or throws` | `getItem`/`setItem` that throw; `safeStorage` with a getter that throws |
| AC7 | unit | `TIME-30: resolveTheme order stored > OS > fallback` | Cases with `followOs` true and false, `fallback` `dark` and `light`, so tests hold for any Q-1/Q-3 answer |
| AC7 | unit | `TIME-30: isTheme accepts only dark and light` | Rejects `Dark`, `LIGHT`, `''`, `null`, `undefined`, `blue`, `__proto__`, `1` (NFR-6) |
| AC2, AC9 | unit | `TIME-30: applyTheme sets data-theme and removes theme-switching in the scheduled callback` | Fake root with `setAttribute`, `classList.add/remove`; returns `false` for invalid theme |
| AC7 | unit | `TIME-30: index.html pre-paint script matches lib/theme.js constants` | Option A only: read `frontend/index.html`, assert `STORAGE_KEY`, `DEFAULT_THEME` and only `dark`/`light` literals (R-5) |
| AC1 | e2e (`tests/e2e/theme-toggle.spec.js`) | `toggle is visible in day and week view` | `getByRole('button', { name: 'Dark theme' })` before and after clicking `Week` |
| AC2 | e2e | `click switches theme without reload` | Set `window.__noReload = 1`, click, assert marker kept, `html[data-theme]` flipped, `body` background `rgb(246, 243, 236)` in light, `rgb(28, 33, 39)` in dark |
| AC3 | e2e | `second click switches back` | Two clicks return to the start theme |
| AC4 | e2e | `Enter and Space toggle and focus ring is visible` | Focus by Tab, press Enter then Space; computed `box-shadow` not `none` |
| AC5 | e2e | `aria-pressed matches active theme` | `true` when `data-theme="dark"`, `false` when light |
| AC6 | e2e | `theme survives reload` | Click, `page.reload()`, assert `data-theme` and `localStorage['timetable-theme']` (TBD Q-2) |
| AC7 | e2e | `first visit follows rule and paints before JS` | New context with `colorScheme` emulation; `page.route('**/assets/*.js', r => r.abort())`; assert `data-theme` and `body` background already resolved (option A); `localStorage` value `blue` is ignored |
| AC8 | e2e + manual | `native controls follow color-scheme` | Computed `colorScheme` of `input[type=date]` equals `data-theme`; contrast spot checks on header text, body text, chips; manual check of date picker and `select` popup (Q-7) |
| AC9 | e2e | `theme switch runs no colour transition under reduced motion` | `emulateMedia({ reducedMotion: 'reduce' })`; count `transitionrun` events during the switch, expect 0 |
| AC10 | e2e | `toggle hidden in print` | `emulateMedia({ media: 'print' })`; toggle not visible; body text colour dark if Q-5 proposal is accepted |

## 8. Traceability

| Story | AC | Section |
| --- | --- | --- |
| TIME-30 | AC1 | 4.5, 4.6, 7 |
| TIME-30 | AC2 | 4.1 `applyTheme`, 4.3, 4.4, 5 (toggle), 7 |
| TIME-30 | AC3 | 4.1 `nextTheme`, 5 (toggle), 7 |
| TIME-30 | AC4 | 4.5, 6, 7 |
| TIME-30 | AC5 | 4.5, 6, 7 |
| TIME-30 | AC6 | 4.1 storage helpers, 4.6 handler, 5 (toggle, error flow), 7 |
| TIME-30 | AC7 | 4.1 `resolveTheme`, 4.2, 5 (first load), 7 |
| TIME-30 | AC8 | 4.4, 4.7, 6, 7 |
| TIME-30 | AC9 | 4.1 `applyTheme`, 4.4 `.theme-switching`, 6, 7 |
| TIME-30 | AC10 | 4.4 print, 4.5, 6, 7 |

## 9. Open questions

| ID | Question | Owner | Impact |
| --- | --- | --- | --- |
| Q-1 | `DEFAULT_THEME`: `dark` (proposal) or `light`? | Product owner (Ritik Gaur) | 4.1, 4.2 constants; AC7. |
| Q-2 | `PERSIST_THEME`: persist in `localStorage` (proposal) or not? | Product owner | 4.1, 4.2, 4.6; AC6. |
| Q-3 | `FOLLOW_OS_ON_FIRST_VISIT`: `true` (proposal) or fixed default; follow live OS changes (proposal: no)? | Product owner | 4.1, 4.2; AC7. |
| Q-4 | Toggle look: icon plus text `Dark theme` (proposal) or icon only; placement after `ViewTabs` (proposal)? | Product owner / designer | 4.5, 4.6; AC1. |
| Q-5 | Print always light (proposal)? | Product owner | 4.4 print rule; AC10. |
| Q-6 | Decor and `CursorGlow` in light: keep, glow `multiply` (proposal)? | Product owner / designer | 4.4; WI-8. |
| Q-7 | New frontend test runner, or `node:test` + Playwright + manual (proposal)? | Product owner / tester | Section 7. |
| Q-8 | Supported browsers beyond Chromium? | Product owner | Section 7 scope; NFR-5. |
| Q-9 | Pre-paint in `index.html` (option A, proposal) or `main.jsx` (option B)? | Designer / product owner | 4.2; AC7 no-flash. |
| Q-10 | Light values for `rose-200/300`, `amber-200/300`, `pink-300` and confirmation of the proposed `slate-500`, `brand-300/400`, `emerald`, `sky`, `violet` light values (at least 4.5:1 on `#f6f3ec`)? | Product owner / designer | 4.4; AC8, NFR-1. |
| Q-11 | Accept `--tt-white` = `#303841` in light, so `text-white` (headings, primary/danger buttons, active tabs) renders charcoal? | Product owner / designer | 4.4; AC8. |
