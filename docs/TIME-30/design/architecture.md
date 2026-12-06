# Architecture - TIME-30

| Field | Value |
| --- | --- |
| Ticket | TIME-30: Users must be able to switch to dark theme |
| Phase | 3 - Design |
| Author | designer |
| Date | 2026-12-06 |
| Status | For review |
| Sources | `docs/TIME-30/ticket.md`; `docs/TIME-30/analysis/requirements.md` (AC1-AC10, FR-1-FR-8, NFR-1-NFR-6); `docs/TIME-30/analysis/gap-analysis.md` (G-1-G-15); `docs/TIME-30/plan/implementation-plan.md` (WI-1-WI-11); `timetable-app/frontend/index.html`; `timetable-app/frontend/src/main.jsx`; `timetable-app/frontend/src/App.jsx`; `timetable-app/frontend/src/index.css`; `timetable-app/frontend/tailwind.config.js`; `timetable-app/frontend/src/components/**`; `timetable-app/frontend/src/lib/**`; `timetable-app/frontend/package.json`; `timetable-app/server.js` (grep: no CSP header); `tests/playwright.config.js`. Confluence: pending sync |
| Jira | Synced (TIME-30) |

## Context

- The UI is dark only: `html { color-scheme: dark }` and `body` `bg-slate-950 text-slate-100` (`index.css:6-11`); `App.jsx:86` repeats the colours. There is no theme state, no `darkMode` key in `tailwind.config.js` and no `dark:` variant (G-2).
- Colours repaint through overridden Tailwind scale names (`slate`, `brand`, `rose`, `amber`, `emerald`, `sky`, `violet`, `pink`, `fuchsia` in `tailwind.config.js:13-76`), plus about 50 usages of the un-overridden `white` (`text-white`, `bg-white/5`, `border-white/10`) and 9 hard-coded `[color-scheme:dark]` utilities in 6 files (grep of `frontend/src`).
- The ticket asks for a toggle button. Whether a light theme is the default or the toggled theme is open (Q-1), but both options need the same light palette and the same switch mechanism; Q-1 only changes one constant (`DEFAULT_THEME`).
- Change classification: UI-only. No DB change, no API change, no `server.js` change (requirements A-1, Out of scope).
- Existing patterns to reuse: header controls group `div.no-print` (`App.jsx:95-98`), `ViewTabs` `aria-pressed` toggle pattern with `focus-visible:ring-brand-400` (`App.jsx:162-184`), `GlassCard` primitive, pure-helper-plus-Node-test pattern (`lib/glow.js`, `test/cursorGlow.test.js`).

## Component diagram

```mermaid
flowchart LR
  subgraph Browser
    HTML["index.html (changed: pre-paint theme script, location TBD Q-9)"]
    MAIN["main.jsx (unchanged; changed only if Q-9 picks option B)"]
    APP["App.jsx (changed: theme state + toggle handler)"]
    TOGGLE["components/ThemeToggle.jsx (new)"]
    THEMEJS["lib/theme.js (new, pure)"]
    CSS["index.css (changed: theme CSS variables, color-scheme, print, theme-switching rule)"]
    TW["tailwind.config.js (changed: palette as rgb(var(--tt-*)) channels)"]
    COMPS["components/*.jsx with [color-scheme:dark] (changed: utility removed)"]
    UI["components/ui/* (unchanged: repaint via variables)"]
    STORE[("localStorage key timetable-theme (new, only if Q-2 = persist)")]
    HTMLROOT["html element data-theme attribute (new)"]
  end
  subgraph Server
    SRV["server.js (unchanged)"]
    PURE["scheduler.js / summary.js / export.js (unchanged)"]
    DB[("SQLite entries / templates (unchanged)")]
    PUB["public/ (rebuilt, WI-9)"]
  end
  HTML --> HTMLROOT
  HTML --> STORE
  MAIN --> APP
  APP --> TOGGLE
  APP --> THEMEJS
  THEMEJS --> HTMLROOT
  THEMEJS --> STORE
  HTMLROOT --> CSS
  TW --> CSS
  CSS --> UI
  CSS --> COMPS
  SRV --> PUB
  SRV --> PURE
  SRV --> DB
  PUB --> HTML
```

## Technology choices

| Decision | Choice | Reason | Alternative rejected |
| --- | --- | --- | --- |
| Theme switch mechanism | CSS custom properties holding `R G B` channels, consumed by Tailwind colours as `rgb(var(--tt-<scale>-<shade>) / <alpha-value>)`; values swapped by `html[data-theme="light"]` | Every existing `bg-slate-*`, `text-slate-*`, `bg-white/5`, `border-white/10`, `text-white` class (about 50 usages, 14 files) repaints without editing each class string; opacity modifiers like `/10` keep working (Tailwind 3.4.17 supports `<alpha-value>`) | Tailwind `darkMode` with `dark:` variants: needs a second class on every coloured element in 14 files and doubles class strings |
| Theme marker | `data-theme="dark"` or `data-theme="light"` attribute on `<html>` | One attribute, readable by CSS and by e2e tests; matches the requirement to apply the theme to the `html` element (requirements T1) | `class="dark"` on `html`: same effect but ambiguous with Tailwind `darkMode: 'class'` semantics that are not used |
| Native controls | `color-scheme` set per theme on `:root` and inherited; the 9 `[color-scheme:dark]` utilities are removed | `color-scheme` is inherited, so date, time and select controls follow the active theme (AC8, FR-7) with one rule | Keeping per-input utilities and adding a light variant on each: 9 edits per theme, easy to miss (plan R-2) |
| Theme logic location | New pure module `frontend/src/lib/theme.js` (allow-list, resolve, next, safe storage read/write, apply) | Same pattern as `lib/glow.js`; unit-testable with `node:test` without a DOM (WI-2, NFR-6) | Logic inline in `App.jsx`: not testable by `npm test` |
| State owner | `App.jsx` `useState` for `theme` | `App.jsx` owns all app state today (`App.jsx:16-22`) | React context: one consumer only, no need |
| Toggle control | New `components/ThemeToggle.jsx`, a `button` with `aria-pressed`, wrapped in `GlassCard as="div"` like `ViewTabs` | Reuses the existing accessible toggle pattern (`App.jsx:170-177`) (AC4, AC5) | `role="switch"` with `aria-checked`: allowed by AC5 but no existing precedent in the app |
| Pre-paint application | Proposal for human confirmation (Q-9): option A, inline classic `<script>` in `frontend/index.html` `<head>` | Runs synchronously before first paint, so no wrong-theme flash (AC7); `server.js` sends no Content-Security-Policy header (grep), so inline script is allowed | Option B, call in `main.jsx` before `createRoot`: module scripts are deferred, so first paint can happen with the CSS default theme (flash when stored theme differs). Decision TBD (Q-9) |
| Persistence | Proposal for human confirmation (Q-2): browser `localStorage`, key `timetable-theme`, values `dark` or `light` only | No backend change, no network request (NFR-4), scope per browser | Server-side storage: out of scope (requirements Out of scope), no users or sessions exist |
| Instant switch | Class `theme-switching` on `<html>` for one animation frame disables CSS transitions during the swap | Existing `transition-all duration-150` on buttons would otherwise animate colours; this makes the change immediate for every user, which also satisfies AC9 and NFR-2 | Adding `transition-colors` for a smooth fade: conflicts with AC9 unless a reduced-motion branch is added; no requirement asks for a fade |
| New dependencies | None | `lucide-react` (already a dependency, `package.json`) provides `Moon` and `Sun` icons | Theme libraries (for example `next-themes`): heavy for 1 toggle and React-framework specific |

## Constraints

- Node >= 22.5 and `node:sqlite` for the backend: unchanged, no backend code touched.
- No new runtime or dev dependency in `timetable-app/frontend/package.json` or `timetable-app/package.json`.
- Server binds to loopback by default and has no auth: unchanged; theme is per browser, never per user.
- `timetable-app/public/` is generated by `npm run build` in `timetable-app/frontend/` and must be rebuilt and committed (WI-9).
- Tailwind 3.4.17 (`frontend/package.json`): colour values must use the `rgb(var(--x) / <alpha-value>)` form so `/5`, `/10`, `/30` opacity modifiers keep working.
- Exactly two theme names, `dark` and `light` (requirements A-2, needs confirmation); any other stored value is ignored (NFR-6).
- Contrast at least 4.5:1 for body and control text in both themes (NFR-1, AC8); toggle target at least 24 x 24 CSS px (NFR-3).
- Theme switch within 100 ms and with no network request (NFR-4).
- Category identity stays text + icon (`lib/categoryMeta.js:3`); theme change must not make colour the only cue.
- Toggle is hidden in print via the existing `no-print` class on its parent group (`App.jsx:95`, `index.css:71-73`) (AC10, FR-8).

## What does not change

- `timetable-app/server.js`, `scheduler.js`, `summary.js`, `export.js`: no code change.
- SQLite schema: tables `entries`, `templates` and their index unchanged; no migration.
- REST API under `/api`: no endpoint, request, response or error shape change; `lib/api.js` unchanged.
- CSV export content and format.
- Category list and `lib/categoryMeta.js` class names.
- `components/ui/GlassCard.jsx`, `Button.jsx`, `IconButton.jsx`, `AlertBanner.jsx`, `ConfirmDialog.jsx`: class strings unchanged; they repaint through the CSS variables.
- Dark theme colours: every dark-theme variable equals the current hex value in `tailwind.config.js`, so the dark look is pixel-identical to today.
- `CursorGlow` behaviour and `lib/glow.js` (TIME-28); only its light-theme blend is open (Q-6).
- Animations in `tailwind.config.js` `keyframes` and `animation`.

## Risks

| ID | Risk | Likelihood (low/med/high) | Impact (low/med/high) | Mitigation |
| --- | --- | --- | --- | --- |
| R-1 | Q-1 unanswered (plan R-1). Design reduces it: both answers use the same light palette and mechanism; only `DEFAULT_THEME` and the pre-paint fallback differ. | high | low | Implement the mechanism; set `DEFAULT_THEME` once Q-1 is answered. |
| R-2 | Hard-coded colours missed (plan R-2). Arbitrary values `shadow-[0_8px_30px_rgba(0,0,0,0.25)]` (`GlassCard.jsx:5`) and `shadow-black/20` (`EntryItem.jsx:85`) are not variable-driven. | med | low | Shadows are dark in both themes by intent; e2e screenshot review in both themes. |
| R-3 | Light-theme accent text shades (`text-brand-300`, `text-rose-200`, `text-emerald-200`, `text-amber-200`, chip `text-*-300`) fail 4.5:1 on a cream background; no darker shades exist in the current palette. | high | med | Light values are `TBD` (Q-10); testing verifies AC8 contrast before approval. |
| R-4 | Remapping `white` to a variable turns `text-white` on teal primary buttons, active tabs and the orange danger button charcoal in the light theme. | med | med | Charcoal on `#76ABAE` measures about 4.6:1 (white is about 2.6:1); confirm with Q-11. |
| R-5 | Option A pre-paint script duplicates allow-list and storage key from `lib/theme.js`, so the two can drift. | med | med | Node test reads `frontend/index.html` and asserts the key and theme names match `lib/theme.js` exports (LLD section 7). |
| R-6 | Pre-existing contrast gaps not caused by this ticket: `slate-500` `#8c8575` on `#1c2127` is about 4.4:1; white on `#FF5722` is about 3.2:1. | med | low | Record in test report; fixing them is outside TIME-30 unless the human widens scope. |
| R-7 | `animate-blob` (`tailwind.config.js:108`) has no reduced-motion override; not triggered by the theme switch. | low | low | Out of scope for AC9; noted for a future ticket. |

## Traceability

| Story | AC | Architecture element |
| --- | --- | --- |
| TIME-30 | AC1 | `components/ThemeToggle.jsx` (new) in the `App.jsx` header controls group |
| TIME-30 | AC2 | CSS variable palette (`tailwind.config.js`, `index.css`) switched by `html[data-theme]` |
| TIME-30 | AC3 | `nextTheme` in `lib/theme.js` toggles `dark` and `light` both ways |
| TIME-30 | AC4 | Native `button` with `focus-visible:ring-2 focus-visible:ring-brand-400` |
| TIME-30 | AC5 | `aria-pressed` toggle pattern reused from `ViewTabs` |
| TIME-30 | AC6 | `localStorage` key `timetable-theme` via `lib/theme.js` safe storage helpers (TBD Q-2) |
| TIME-30 | AC7 | Pre-paint script (TBD Q-9) and `resolveTheme` rule (TBD Q-1, Q-3) |
| TIME-30 | AC8 | `color-scheme` per theme on `:root`; removal of 9 `[color-scheme:dark]` utilities; light accent values TBD (Q-10) |
| TIME-30 | AC9 | `theme-switching` class disables transitions during the swap |
| TIME-30 | AC10 | `no-print` on header group; print palette rule TBD (Q-5) |

## Open questions

| ID | Question | Owner | Impact |
| --- | --- | --- | --- |
| Q-1 | Light default with dark by toggle, or dark default with light by toggle? Proposal: keep `dark` as `DEFAULT_THEME` so current users see no change. | Product owner (Ritik Gaur) | `DEFAULT_THEME` constant and pre-paint fallback; AC2, AC3, AC7. |
| Q-2 | Persist the choice, and where? Proposal: `localStorage` key `timetable-theme`. | Product owner | AC6, FR-5; whether `writeStoredTheme` is called. |
| Q-3 | First visit: fixed default or OS `prefers-color-scheme`; keep following OS changes after a choice? Proposal: stored value, else OS preference, else `DEFAULT_THEME`; no live OS following. | Product owner | `FOLLOW_OS_ON_FIRST_VISIT` constant; AC7. |
| Q-4 | Toggle placement and look? Proposal: after `ViewTabs` in the header controls group, `Moon` icon plus visible text `Dark`. | Product owner / designer | AC1, FR-1; wireframes. |
| Q-5 | Print always light and ink-friendly regardless of theme? Proposal: yes, force light variables under `@media print`. | Product owner | AC10; print CSS rule. |
| Q-6 | `BackgroundDecor` and `CursorGlow` in the light theme? Proposal: keep both; `CursorGlow` uses `mix-blend-mode: multiply` in light because `screen` is near invisible on cream. | Product owner / designer | WI-8. |
| Q-7 | New frontend test runner, or `node:test` plus Playwright and manual checks? Proposal: no new runner. | Product owner / tester | WI-2, WI-10. |
| Q-8 | Which browsers must be supported? Existing Playwright config runs Chromium only (`tests/playwright.config.js`). | Product owner | NFR-5; e2e scope. |
| Q-9 | Pre-paint script location: option A inline script in `frontend/index.html` (proposal) or option B call in `main.jsx` before `createRoot`? | Designer / product owner | WI-3; AC7 no-flash guarantee. |
| Q-10 | Light-theme hex values for accent text shades (`brand-300`, `rose-200/300`, `emerald-200/300`, `amber-200/300`, `sky-300`, `violet-300`, `pink-300`) that reach 4.5:1 on `#f6f3ec`? Current palette has no darker orange than `#e6481a` (about 3.3:1). | Product owner / designer | AC8, NFR-1; light values in `index.css`. |
| Q-11 | Accept that `text-white` becomes charcoal `#303841` in the light theme (via the `white` variable), including on teal and orange buttons? | Product owner / designer | AC8; primary, danger buttons and active tabs in light. |
