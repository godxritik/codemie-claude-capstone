# Gap analysis - TIME-30

| Field | Value |
| --- | --- |
| Ticket | TIME-30: Users must be able to switch to dark theme |
| Phase | 1 - Analysis |
| Author | requirements-analyst |
| Date | 2026-12-06 |
| Status | For review |
| Sources | `docs/TIME-30/ticket.md`; `timetable-app/frontend/src/App.jsx`; `timetable-app/frontend/src/index.css`; `timetable-app/frontend/tailwind.config.js`; `timetable-app/frontend/index.html`; `timetable-app/frontend/src/components/ui/*`; `timetable-app/frontend/src/components/CursorGlow.jsx`; `timetable-app/test/` |
| Jira | Synced (TIME-30) |

## Scope

- Analysed: the React/Tailwind frontend in `timetable-app/frontend/src` (theme handling, palette, header controls, shared `ui/` primitives, print and reduced-motion handling) and the test setup in `timetable-app/test/`.
- Ticket text: "add the toggel button setup for switching to dark theme". No acceptance criteria exist in Jira, so criteria in `requirements.md` are proposals for human confirmation.
- Excluded: backend (`server.js`, `scheduler.js`, `summary.js`, `export.js`), SQLite schema, API.

## Current behaviour

- The app is dark only. `body` is `bg-slate-950 text-slate-100` and `html` sets `color-scheme: dark` (`timetable-app/frontend/src/index.css:7-11`). The root wrapper in `App.jsx:86` repeats `bg-slate-950 text-slate-100`.
- There is no theme state, no toggle, no `dark:` Tailwind variant and no `darkMode` setting. `timetable-app/frontend/tailwind.config.js` has no `darkMode` key (grep for `dark:` and `darkMode` in `frontend/src` and config returns nothing).
- The `slate` scale is overridden with the brand cream/charcoal palette (`#EFE8DD` to `#1c2127`), so `slate-950` renders charcoal and `slate-100` renders cream (`tailwind.config.js:12-48`). Theme colours are therefore inverted through scale names, not through CSS variables.
- Surfaces use fixed translucent white overlays: `GlassCard` uses `border-white/10 bg-white/[0.06]` (`components/ui/GlassCard.jsx`); `Button` ghost/subtle variants use `bg-white/5`, `hover:bg-white/10` (`components/ui/Button.jsx`). Roughly 12 usages of `text-white`, 13 of `bg-white/5` and 14 of `border-white/10` exist across `frontend/src`.
- Native controls are forced dark with `[color-scheme:dark]` on date and time inputs in `App.jsx:150`, `AddEntryForm.jsx:55,66,75`, `EntryItem.jsx:112,131`, `GeneratorPanel.jsx:172`, `ScheduleView.jsx:96`, `TaskRow.jsx:32,42`; `select option` is forced `bg-slate-800 text-slate-100` (`index.css:60-62`).
- Header controls live in `App.jsx:95-98` inside `div.flex.flex-wrap.items-center.gap-2.no-print`: `DateNav` and `ViewTabs`. `ViewTabs` is an existing toggle-style pattern using `aria-pressed` and focus ring `focus-visible:ring-brand-400` (`App.jsx:162-184`).
- `BackgroundDecor` draws three blurred blobs (`bg-brand-600/30`, `bg-fuchsia-600/20`, `bg-emerald-500/10`) with `animate-blob`, and `CursorGlow` renders a purple glow with `mix-blend-mode: screen` (`App.jsx:186-194`, `index.css:14-32`). `screen` blending is designed for dark backgrounds.
- Persistence: no `localStorage` or `sessionStorage` use anywhere in `frontend/src` (grep). The backend stores timetable data in SQLite only.
- Reduced motion: `usePrefersReducedMotion.js` and `CursorGlow.jsx:10,58` read `prefers-reduced-motion: reduce`. `animate-blob` has no reduced-motion override in `index.css`. `hover:scale-[1.03]` and `transition-all duration-150` are used on buttons.
- Print: `@media print` forces `background: white; color: black` on `html, body` and hides `.no-print` (`index.css:65-74`). Components with `text-slate-100` or `text-white` classes are not overridden for print.
- System preference: `prefers-color-scheme` is not read anywhere. `index.html` has no inline script and no theme attribute.
- Tests: `timetable-app/test/` contains Node test files only (`api.test.js`, `cursorGlow.test.js`, `export.test.js`, `features.test.js`, `scheduler.test.js`, `summary.test.js`, `time26.test.js`). No frontend component test or browser test runner is configured in `timetable-app/frontend/package.json`.

## Gaps

| ID | Area | Gap | Evidence (file/line or ticket text) | Impact | Priority (MoSCoW) | Story |
| --- | --- | --- | --- | --- | --- | --- |
| G-1 | UX | No theme toggle control exists in the header or elsewhere. | Ticket: "add the toggel button setup"; `App.jsx:95-98` has only `DateNav` and `ViewTabs`. | Users cannot switch themes. | Must | TIME-30 |
| G-2 | UX | No theme state or mechanism applies a theme (no `darkMode` config, no `data-theme`/class on `html`, no `dark:` variants). | `tailwind.config.js` (no `darkMode`); grep for `dark:` empty. | A toggle would have nothing to switch. | Must | TIME-30 |
| G-3 | UX | The app is already dark by default, so the ticket's "switch to dark theme" implies a second (light) theme that does not exist. The counterpart theme and default are undefined. | `index.css:7-11`; `App.jsx:86`; ticket text. | Scope is ambiguous: a light theme may have to be created. See Q-1. | Must | TIME-30 |
| G-4 | UX | Colours are hard-coded to the dark look (`bg-white/5`, `border-white/10`, `text-white`, `text-slate-100`, `bg-slate-950`) so they cannot repaint per theme without per-class changes or CSS variables. | `GlassCard.jsx`, `Button.jsx`, about 12 `text-white` usages in `frontend/src`. | A light theme needs edits across every component or a variable-based palette. | Must | TIME-30 |
| G-5 | UX | Native controls and `<option>` popup are forced dark and would look wrong in a light theme. | `[color-scheme:dark]` in 9 places; `index.css:60-62`. | Unreadable or inconsistent date, time and select controls after switching. | Must | TIME-30 |
| G-6 | data | The chosen theme is not persisted; no storage mechanism exists. Persistence behaviour is not specified in the ticket. | No `localStorage` use in `frontend/src`; ticket silent. | The selection may reset on reload. See Q-2. | Should | TIME-30 |
| G-7 | UX | The initial theme on first visit and use of the OS `prefers-color-scheme` setting are undefined. | `prefers-color-scheme` not referenced; ticket silent. | Possible flash of wrong theme on load. See Q-3. | Should | TIME-30 |
| G-8 | accessibility | The toggle needs an accessible name, pressed or checked state, keyboard operation and a visible focus ring. The existing pattern is `aria-pressed` plus `focus-visible:ring-brand-400`. | `App.jsx:162-184`. | Without this the control is unusable by keyboard and screen-reader users. | Must | TIME-30 |
| G-9 | accessibility | Text contrast in the added theme is not verified. The `slate` and `brand` palette values are inverted by scale name; contrast ratios are not documented. | `tailwind.config.js:12-48`. | Possible failure of WCAG 2.1 AA 4.5:1 for body text. | Should | TIME-30 |
| G-10 | UX | Decorative effects (`BackgroundDecor` blobs, `CursorGlow` with `mix-blend-mode: screen`) are tuned for a dark background; their look in the other theme is undefined. | `App.jsx:186-194`; `index.css:14-32`. | Visual artefacts or washed-out glow. See Q-6. | Could | TIME-30 |
| G-11 | UX | The toggle placement and visual (icon, label) are not specified. | Ticket silent. | Design choice needed. See Q-4. | Should | TIME-30 |
| G-12 | edge case | Print output interaction with the theme is undefined; print CSS forces white background and black text only on `html, body`, while child classes such as `text-slate-100` are not overridden. | `index.css:65-74`. | Printed output could change with the active theme. See Q-5. | Should | TIME-30 |
| G-13 | accessibility | Reduced motion: any animated theme transition would need to respect `prefers-reduced-motion`; no global reduced-motion rule exists for CSS transitions. | `usePrefersReducedMotion.js`; `index.css` (no `prefers-reduced-motion` rule). | Motion-sensitive users could see animated colour changes. | Should | TIME-30 |
| G-14 | test coverage | No frontend test infrastructure exists; Node tests cover backend and pure `lib/` logic only. A theme helper in `lib/` could be tested like `lib/glow.js` (`test/cursorGlow.test.js`), but UI behaviour has no runner. | `timetable-app/test/`; `frontend/package.json`. | Toggle behaviour cannot be verified automatically without a new approach. See Q-7. | Should | TIME-30 |
| G-15 | docs | `timetable-app/README.md` Features section will not describe the theme toggle. | Documenter phase (Phase 7) scope. | Documentation lag. | Could | TIME-30 |

## Out of scope

| Item | Reason |
| --- | --- |
| Backend, API and SQLite changes (such as storing the theme per user) | Ticket is UI only; no user accounts exist in the backend files reviewed. |
| Additional themes beyond dark and its counterpart, or custom colour pickers | Not requested in the ticket. |
| Re-skinning the brand palette | Ticket asks only for a switch; palette change is a separate decision. |
| Changes to `CursorGlow` behaviour or colours beyond keeping it legible | Covered by TIME-28; only legibility check is in scope (G-10). |

## Assumptions

| ID | Assumption | Needs confirmation (Yes/No) |
| --- | --- | --- |
| A-1 | The work is frontend only (`timetable-app/frontend`) and `public/` must be rebuilt by the developer afterwards. | No |
| A-2 | The toggle switches between exactly two themes, dark and light. | Yes |
| A-3 | The toggle is a button in the header controls group next to `DateNav` and `ViewTabs`. | Yes |

## Open questions

| ID | Question | Owner | Impact |
| --- | --- | --- | --- |
| Q-1 | The app is already dark. Should a new light theme be created and become the default, with dark reachable through the toggle? Or should dark stay the default and the toggle select the light theme? | Product owner (Ritik Gaur) | Defines the scope of G-3, G-4, G-5; largest effort driver. |
| Q-2 | Must the chosen theme persist across reloads and sessions, and if so where (browser `localStorage` or server side)? | Product owner | Determines G-6 handling and the test approach. |
| Q-3 | What is the theme on first visit: fixed default, or follow OS `prefers-color-scheme`? Should the app keep following OS changes after the user chooses? | Product owner | Determines G-7 and flash-of-wrong-theme handling. |
| Q-4 | Where should the toggle sit and how should it look (icon only, icon and label)? | Product owner / designer | Determines G-11 and layout in `App.jsx`. |
| Q-5 | Should printing always produce the light, ink-friendly output regardless of the active theme? | Product owner | Determines G-12 print CSS. |
| Q-6 | Should `BackgroundDecor` blobs and `CursorGlow` appear in both themes, and with what colours? | Product owner / designer | Determines G-10. |
| Q-7 | Is adding a frontend test runner acceptable, or are pure-function Node tests plus manual verification enough? | Product owner / tester | Determines G-14 test strategy. |
