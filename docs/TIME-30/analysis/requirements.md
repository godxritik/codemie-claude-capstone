# Requirements - TIME-30

| Field | Value |
| --- | --- |
| Ticket | TIME-30: Users must be able to switch to dark theme |
| Phase | 1 - Analysis |
| Author | requirements-analyst |
| Date | 2026-12-06 |
| Status | For review |
| Sources | `docs/TIME-30/ticket.md`; `docs/TIME-30/analysis/gap-analysis.md`; `timetable-app/frontend/src/App.jsx`; `timetable-app/frontend/src/index.css`; `timetable-app/frontend/tailwind.config.js` |
| Jira | Synced (TIME-30) |

## Overview

The ticket asks for a toggle button that lets users switch to a dark theme. Today the frontend renders only one look, which is already dark (`index.css:7-11`), and has no theme state or control. The goal is a header toggle that switches the whole UI between two themes, accessible by keyboard and screen reader. All acceptance criteria below are proposals derived by the analyst because Jira has none; they need human confirmation. Several decisions (default theme, persistence, OS preference, placement) are unresolved and listed as open questions. Users affected: everyone using the day and week views.

## Epic / ticket

- Key: TIME-30
- Title: Users must be able to switch to dark theme
- Type: Task (used as the anchor issue; the work is small, so no child issues were created)
- Jira status: To Do

## Stories

### TIME-30: Switch between themes with a toggle button

**As a** timetable user **I want** a toggle button in the header that switches the app theme **so that** I can use the dark theme when I prefer it.

**Priority:** Must   **Jira:** TIME-30   **Traces to gaps:** G-1, G-2, G-3, G-4, G-5, G-6, G-7, G-8, G-9, G-10, G-11, G-12, G-13, G-14, G-15

**Acceptance criteria**

All rows are proposals for human confirmation. Behaviour marked TBD depends on the open questions.

| AC | Given | When | Then |
| --- | --- | --- | --- |
| AC1 | The app is loaded in the day or week view | The user looks at the header controls | A theme toggle button is visible next to the date navigation and view tabs; exact placement TBD (Q-4). |
| AC2 | The app shows theme A (initial theme TBD, Q-1 and Q-3) | The user activates the toggle with mouse click | The whole UI (page background, cards, buttons, inputs, selects, banners, chips) switches to the other theme without a page reload. |
| AC3 | The app shows the dark theme | The user activates the toggle | The app switches back to the other theme, so the toggle works in both directions. |
| AC4 | The toggle has keyboard focus | The user presses Enter or Space | The theme switches, and a visible focus ring is shown on the toggle (`focus-visible:ring-2`, brand colour). |
| AC5 | A screen reader user reaches the toggle | The toggle is announced | It exposes an accessible name and its state (via `aria-pressed` or `role="switch"` with `aria-checked`) that matches the active theme. |
| AC6 | The user selected a theme | The user reloads the page | The selected theme is restored; persistence mechanism and scope TBD (Q-2). |
| AC7 | The user has never selected a theme | The page loads for the first time | The initial theme follows the rule decided in Q-1 and Q-3 (TBD), and no flash of the wrong theme is shown before first paint. |
| AC8 | Either theme is active | The user views text, buttons and form controls | Body and control text meets contrast ratio 4.5:1 against its background, and date, time and select controls use native styling matching the active theme. |
| AC9 | The user's OS has `prefers-reduced-motion: reduce` | The user switches theme | No animated colour or transform transition runs; the change is immediate. |
| AC10 | Either theme is active | The user prints the page | Printed output behaviour follows Q-5 (TBD); the toggle is hidden in print (`no-print`). |

**Tasks**

| Task | Layer (backend/frontend/db/test/docs) | Description |
| --- | --- | --- |
| T1 | frontend | Add theme state, theme resolution (default, stored value, OS preference per Q-1 to Q-3) and application to the `html` element, using Tailwind `darkMode` or CSS variables (design decision). |
| T2 | frontend | Build a `ThemeToggle` component in the header controls group of `App.jsx`, reusing `GlassCard`/`Button` styles, with accessible name and state. |
| T3 | frontend | Make surfaces, text, borders, `[color-scheme:dark]` usages and `select option` styling follow the active theme (`GlassCard`, `Button`, form components, `index.css`). |
| T4 | frontend | Verify `BackgroundDecor`, `CursorGlow` and print CSS in both themes; apply the reduced-motion rule for any transition. |
| T5 | test | Add Node tests for any pure theme helper in `frontend/src/lib/` (pattern: `test/cursorGlow.test.js`); define manual or browser checks for AC1 to AC10 (Q-7). |
| T6 | docs | Document the toggle in `timetable-app/README.md` Features and `CHANGELOG.md` (Phase 7). |

## Functional requirements

| ID | Requirement | Story | AC |
| --- | --- | --- | --- |
| FR-1 | The system shall display a theme toggle button in the header controls of the day and week views. | TIME-30 | AC1 |
| FR-2 | The system shall switch the entire UI between the dark theme and its counterpart theme when the toggle is activated, without a page reload. | TIME-30 | AC2, AC3 |
| FR-3 | The system shall allow the toggle to be operated with Enter and Space and show a visible focus indicator. | TIME-30 | AC4 |
| FR-4 | The system shall expose the toggle's accessible name and current state to assistive technology. | TIME-30 | AC5 |
| FR-5 | The system shall restore the user's selected theme after a reload (mechanism TBD, Q-2). | TIME-30 | AC6 |
| FR-6 | The system shall choose the initial theme by a rule to be confirmed (TBD, Q-1, Q-3) and apply it before first paint. | TIME-30 | AC7 |
| FR-7 | The system shall render native date, time and select controls in a style matching the active theme. | TIME-30 | AC8 |
| FR-8 | The system shall hide the toggle in print output. | TIME-30 | AC10 |

## Non-functional requirements

| ID | Category (accessibility/performance/security/compatibility) | Requirement with measurable value | Story |
| --- | --- | --- | --- |
| NFR-1 | accessibility | Text and control contrast is at least 4.5:1 (WCAG 2.1 AA) in both themes. | TIME-30 |
| NFR-2 | accessibility | When `prefers-reduced-motion: reduce` is set, theme change runs with 0 ms transition and no animation. | TIME-30 |
| NFR-3 | accessibility | The toggle reachable by Tab and has a target size of at least 24 x 24 CSS px (WCAG 2.2 AA 2.5.8). | TIME-30 |
| NFR-4 | performance | Theme switch completes within 100 ms of activation on a desktop browser and adds no network request. | TIME-30 |
| NFR-5 | compatibility | Works in current Chromium-based browsers, Firefox and Safari, as the app is a Vite/React build (`frontend/package.json`); exact browser list TBD (Q-8). | TIME-30 |
| NFR-6 | security | Any stored theme value is read only from a fixed allow-list of theme names; unknown values are ignored. | TIME-30 |

## Out of scope

- Backend, API and SQLite changes, including per-user theme storage on the server.
- More than two themes, custom colours, or a re-skin of the brand palette.
- Changes to `CursorGlow` behaviour beyond keeping it legible in both themes.

## Assumptions

| ID | Assumption | Needs confirmation (Yes/No) |
| --- | --- | --- |
| A-1 | The work is frontend only (`timetable-app/frontend`) and `public/` must be rebuilt by the developer afterwards. | No |
| A-2 | The toggle switches between exactly two themes, dark and light. | Yes |
| A-3 | The toggle is a button in the header controls group next to `DateNav` and `ViewTabs`. | Yes |
| A-4 | TIME-30 is kept as a single story because the work is small; no child issues are created. | Yes |

## Open questions

| ID | Question | Owner | Impact |
| --- | --- | --- | --- |
| Q-1 | The app is already dark. Should a new light theme be created and become the default, with dark reachable through the toggle? Or should dark stay the default and the toggle select the light theme? | Product owner (Ritik Gaur) | Defines scope for AC2, AC3, AC7, FR-2, FR-6; largest effort driver. |
| Q-2 | Must the chosen theme persist across reloads and sessions, and if so where (browser `localStorage` or server side)? | Product owner | AC6, FR-5, NFR-6. |
| Q-3 | What is the theme on first visit: fixed default or the OS `prefers-color-scheme`? Should the app keep following OS changes after the user chose? | Product owner | AC7, FR-6. |
| Q-4 | Where should the toggle sit and how should it look (icon only, icon and label)? | Product owner / designer | AC1, FR-1. |
| Q-5 | Should printing always produce light, ink-friendly output regardless of the active theme? | Product owner | AC10, FR-8. |
| Q-6 | Should `BackgroundDecor` blobs and `CursorGlow` appear in both themes, and in what colours? | Product owner / designer | Task T4, gap G-10. |
| Q-7 | Is adding a frontend test runner acceptable, or are pure-function Node tests plus manual verification enough? | Product owner / tester | Task T5, test strategy. |
| Q-8 | Which browsers must be supported? | Product owner | NFR-5. |

## Traceability

| Story | AC ids | FR ids | Gap ids |
| --- | --- | --- | --- |
| TIME-30 | AC1, AC2, AC3, AC4, AC5, AC6, AC7, AC8, AC9, AC10 | FR-1, FR-2, FR-3, FR-4, FR-5, FR-6, FR-7, FR-8 | G-1, G-2, G-3, G-4, G-5, G-6, G-7, G-8, G-9, G-10, G-11, G-12, G-13, G-14, G-15 |
