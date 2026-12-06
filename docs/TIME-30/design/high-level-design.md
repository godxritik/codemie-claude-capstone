# High-level design - TIME-30

| Field | Value |
| --- | --- |
| Ticket | TIME-30: Users must be able to switch to dark theme |
| Phase | 3 - Design |
| Author | designer |
| Date | 2026-12-06 |
| Status | For review |
| Sources | `docs/TIME-30/analysis/requirements.md` (AC1-AC10); `docs/TIME-30/plan/implementation-plan.md` (WI-1-WI-11); `docs/TIME-30/design/architecture.md`; `timetable-app/frontend/index.html`; `timetable-app/frontend/src/App.jsx`; `timetable-app/frontend/src/index.css`; `timetable-app/frontend/tailwind.config.js`; grep of `frontend/src` for `color-scheme`, `text-white`, `bg-white/`, `border-white/`. Confluence: pending sync |
| Jira | Synced (TIME-30) |

## Module changes

| File/module | Change | Story | AC |
| --- | --- | --- | --- |
| `timetable-app/frontend/src/lib/theme.js` (new) | Pure helpers: `THEMES`, `DEFAULT_THEME` (value TBD Q-1), `STORAGE_KEY`, `FOLLOW_OS_ON_FIRST_VISIT` (value TBD Q-3), `isTheme`, `nextTheme`, `resolveTheme`, `safeStorage`, `readStoredTheme`, `writeStoredTheme`, `applyTheme` (WI-1) | TIME-30 | AC2, AC3, AC6, AC7, AC9 |
| `timetable-app/test/theme.test.js` (new) | `node:test` unit tests for `lib/theme.js` and the index.html pre-paint script consistency check (WI-2) | TIME-30 | AC3, AC6, AC7 |
| `timetable-app/frontend/index.html` | Option A (proposal, TBD Q-9): inline classic pre-paint script in `<head>` that sets `data-theme` on `<html>` (WI-3) | TIME-30 | AC7 |
| `timetable-app/frontend/src/main.jsx` | Option B only (TBD Q-9): resolve and apply theme before `createRoot`; unchanged under option A (WI-3) | TIME-30 | AC7 |
| `timetable-app/frontend/tailwind.config.js` | Colour scales `slate`, `brand`, `rose`, `amber`, `emerald`, `sky`, `violet`, `pink`, `fuchsia` and new `white` become `rgb(var(--tt-<name>-<shade>) / <alpha-value>)` (WI-4) | TIME-30 | AC2, AC3, AC8 |
| `timetable-app/frontend/src/index.css` | `:root` dark variables (current hex values), `html[data-theme="light"]` light variables, `color-scheme` per theme, `.theme-switching` transition kill rule, print rule (TBD Q-5), light `CursorGlow` blend (TBD Q-6) (WI-4, WI-5, WI-8) | TIME-30 | AC2, AC3, AC8, AC9, AC10 |
| `timetable-app/frontend/src/components/ThemeToggle.jsx` (new) | Toggle button with `aria-pressed`, `Moon`/`Sun` icon from `lucide-react`, focus ring, `h-8` (32 px) target (WI-6) | TIME-30 | AC1, AC4, AC5 |
| `timetable-app/frontend/src/App.jsx` | `theme` state, `toggleTheme` handler, effect calling `applyTheme`; render `ThemeToggle` in header controls group; remove `[color-scheme:dark]` from `DateNav` input (`App.jsx:150`) (WI-6, WI-7) | TIME-30 | AC1, AC2, AC3, AC6, AC8 |
| `timetable-app/frontend/src/components/AddEntryForm.jsx` | Remove `[color-scheme:dark]` at lines 55, 66, 75 (WI-7) | TIME-30 | AC8 |
| `timetable-app/frontend/src/components/EntryItem.jsx` | Remove `[color-scheme:dark]` at lines 112, 131 (WI-7) | TIME-30 | AC8 |
| `timetable-app/frontend/src/components/GeneratorPanel.jsx` | Remove `[color-scheme:dark]` at line 172 (WI-7) | TIME-30 | AC8 |
| `timetable-app/frontend/src/components/ScheduleView.jsx` | Remove `[color-scheme:dark]` at line 96 (WI-7) | TIME-30 | AC8 |
| `timetable-app/frontend/src/components/TaskRow.jsx` | Remove `[color-scheme:dark]` at lines 32, 42 (WI-7) | TIME-30 | AC8 |
| `timetable-app/public/` | Rebuilt by `npm run build` in `timetable-app/frontend/` (WI-9) | TIME-30 | AC1, AC2, AC3, AC4, AC5, AC6, AC7, AC8, AC9, AC10 |
| `tests/e2e/theme-toggle.spec.js` (new), `tests/features/TIME-30-theme-toggle.feature` (new) | Playwright and Gherkin coverage (WI-10, tester) | TIME-30 | AC1, AC2, AC3, AC4, AC5, AC6, AC7, AC8, AC9, AC10 |

## Data flow

No step calls `lib/api.js` or any `/api` endpoint; the flow is browser-local.

1. Page load: the browser parses `index.html`. Under option A (TBD Q-9) the inline script reads `localStorage['timetable-theme']` (TBD Q-2), validates it against `dark`/`light`, falls back to OS `prefers-color-scheme` (TBD Q-3) and then to `DEFAULT_THEME` (TBD Q-1), and sets `<html data-theme="...">` before the stylesheet paints.
2. CSS: `:root` holds the dark variables; `html[data-theme="light"]` overrides them; Tailwind classes read the variables, so the first paint already uses the resolved theme.
3. React mount: `App.jsx` initialises `theme` from `document.documentElement.dataset.theme` (validated by `isTheme`, else `DEFAULT_THEME`).
4. User event: click, Enter or Space on `ThemeToggle` calls `onToggle` -> `App.toggleTheme`.
5. `toggleTheme` computes `next = nextTheme(theme)`, calls `setTheme(next)` and `writeStoredTheme(safeStorage(window), next)` (only if Q-2 confirms persistence).
6. State update: the `useEffect([theme])` in `App.jsx` calls `applyTheme(document.documentElement, theme)`, which adds `theme-switching`, sets `data-theme`, and removes `theme-switching` on the next animation frame.
7. Repaint: CSS variables change, every surface, text, border, native control (`color-scheme`) and `select option` repaints with no transition; `ThemeToggle` re-renders with the new `aria-pressed` value and icon.
8. Error path: if `localStorage` is unavailable or throws, `readStoredTheme` returns `null` and `writeStoredTheme` returns `false`; the theme still switches for the session and no notice is shown.

## API changes

None. Existing API unchanged: no endpoint, request body, response body, status code or error `field` is added or changed; `lib/api.js` and `server.js` are not touched.

## Data changes

None. No SQLite table, column, index or migration change. The only stored value is the browser `localStorage` key `timetable-theme` with value `dark` or `light`, written only if Q-2 confirms persistence.

## UI changes

| Component | Change | State owner | Reused ui/ primitives |
| --- | --- | --- | --- |
| `App` (`App.jsx`) | Adds `theme` state and `toggleTheme`; renders `<ThemeToggle theme={theme} onToggle={toggleTheme} />` after `ViewTabs` in the `no-print` header group (placement TBD Q-4) | `App` | None directly |
| `ThemeToggle` (new) | Single `button`, `aria-pressed={theme === 'dark'}`, accessible name `Dark theme`, icon `Moon` when dark and `Sun` when light, visible label TBD (Q-4) | `App` (props only) | `GlassCard` (`as="div"`) |
| `DateNav` (`App.jsx`) | Date input loses `[color-scheme:dark]`; inherits `color-scheme` from `:root` | `App` | `GlassCard`, `Button` |
| `AddEntryForm`, `EntryItem`, `GeneratorPanel`, `ScheduleView`, `TaskRow` | Date/time inputs lose `[color-scheme:dark]`; no other class change | Unchanged | Unchanged |
| `GlassCard`, `Button`, `IconButton`, `AlertBanner`, `ConfirmDialog` | No source change; colours follow CSS variables | Not applicable | Not applicable |
| `BackgroundDecor` (`App.jsx`) | No source change; blob colours follow variables; light look TBD (Q-6) | Not applicable | None |
| `CursorGlow` | No source change; light-theme `mix-blend-mode` rule in `index.css` TBD (Q-6) | Unchanged | None |

## Cross-cutting impact

| Area | Impact | Handling |
| --- | --- | --- |
| day view | All cards, entry rows, forms and chips repaint | Variable palette; native inputs inherit `color-scheme`; e2e checks both themes |
| week view | `WeekView` cards and counts repaint; toggle stays in header because the header renders for both views (`App.jsx:90-99`) | Same variables; e2e checks toggle visible in week view (AC1) |
| summary | `CategorySummary` bars and chips repaint; category identity stays text + icon | Chip text shades in light TBD (Q-10) |
| export | None. CSV is produced by `server.js` / `export.js` | No change |
| print | Toggle hidden by parent `no-print`; output palette TBD (Q-5) | Proposal: `@media print` forces light variables and `color-scheme: light` |
| templates | Template select and inputs in `GeneratorPanel` repaint; `select option` uses variable `slate-800`/`slate-100` | Covered by `index.css` `select option` rule |
| copy day | Copy-day date input in `ScheduleView` loses `[color-scheme:dark]` | Inherits `color-scheme` |
| generate | `GeneratorPanel` and `TaskRow` inputs repaint | Inherits `color-scheme`; no logic change |
| notice | `AlertBanner` success, error and congrats tones repaint; congrats animation unaffected | Light text shades for `rose-200`/`emerald-200` TBD (Q-10) |

## Traceability

| Story | AC | Module | Section |
| --- | --- | --- | --- |
| TIME-30 | AC1 | `ThemeToggle.jsx`, `App.jsx` | Module changes; UI changes |
| TIME-30 | AC2 | `tailwind.config.js`, `index.css`, `lib/theme.js` | Module changes; Data flow steps 4-7 |
| TIME-30 | AC3 | `lib/theme.js` `nextTheme` | Data flow step 5 |
| TIME-30 | AC4 | `ThemeToggle.jsx` | UI changes |
| TIME-30 | AC5 | `ThemeToggle.jsx` | UI changes |
| TIME-30 | AC6 | `lib/theme.js` storage helpers | Data flow steps 1, 5, 8; Data changes |
| TIME-30 | AC7 | `index.html` or `main.jsx` (Q-9), `lib/theme.js` `resolveTheme` | Data flow steps 1-3 |
| TIME-30 | AC8 | `index.css`, 6 components with `[color-scheme:dark]` | Module changes; Cross-cutting impact |
| TIME-30 | AC9 | `lib/theme.js` `applyTheme`, `index.css` `.theme-switching` | Data flow step 6 |
| TIME-30 | AC10 | `App.jsx` header `no-print`, `index.css` print rule | Cross-cutting impact (print) |

## Open questions

| ID | Question | Owner | Impact |
| --- | --- | --- | --- |
| Q-1 | Which theme is `DEFAULT_THEME`? Proposal: `dark`. | Product owner (Ritik Gaur) | `lib/theme.js`, pre-paint fallback; AC7. |
| Q-2 | Persist the choice in `localStorage` (proposal) or not at all? | Product owner | Data flow step 5; AC6. |
| Q-3 | First-visit rule and OS following? Proposal: stored, else OS preference, else default; no live following. | Product owner | `resolveTheme`; AC7. |
| Q-4 | Toggle placement and look? Proposal: after `ViewTabs`, `Moon`/`Sun` icon plus text `Dark`. | Product owner / designer | `ThemeToggle`; AC1. |
| Q-5 | Print always light? Proposal: yes. | Product owner | Print rule; AC10. |
| Q-6 | Decor and `CursorGlow` in light? Proposal: keep both, glow uses `multiply` blend. | Product owner / designer | `index.css`; WI-8. |
| Q-7 | New frontend test runner? Proposal: no. | Product owner / tester | Test hooks. |
| Q-8 | Supported browsers? Current e2e runs Chromium only. | Product owner | NFR-5. |
| Q-9 | Pre-paint script in `index.html` (option A, proposal) or `main.jsx` (option B)? | Designer / product owner | WI-3; AC7. |
| Q-10 | Light-theme hex values for accent text shades meeting 4.5:1? | Product owner / designer | AC8, NFR-1. |
| Q-11 | Accept `text-white` rendering charcoal `#303841` in light? | Product owner / designer | AC8. |
