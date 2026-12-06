# Implementation Plan - TIME-30

| Field | Value |
| --- | --- |
| Ticket | TIME-30: Users must be able to switch to dark theme |
| Phase | 2 - Plan |
| Author | planner |
| Date | 2026-12-06 |
| Status | For review |
| Sources | `docs/TIME-30/ticket.md`; `docs/TIME-30/analysis/requirements.md`; `docs/TIME-30/analysis/gap-analysis.md`; `docs/git-workflow-strategy.md`; `jira.config.json`; `timetable-app/frontend/src/App.jsx`; `timetable-app/frontend/src/index.css`; `timetable-app/frontend/tailwind.config.js`; `timetable-app/test/cursorGlow.test.js`; `tests/e2e/`; `tests/features/` |
| Jira | Synced (TIME-30) |

## Summary

Add a frontend-only theme toggle to the header controls in `App.jsx`, backed by a pure theme helper in `timetable-app/frontend/src/lib/`, theme-aware Tailwind/CSS styling and a rebuilt `public/`. Backend, API and SQLite are not touched (requirements A-1). Work that depends on open questions Q-1 to Q-8 is marked in the table; those items carry a `TBD` estimate or an explicit Q reference and must not start until the human answers.

## Work items

| ID | Story | Description | Layer | Files expected | Estimate | Depends on | Owner agent | Validated by (phase) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| WI-1 | TIME-30 | Pure theme helper: allow-list of theme names (NFR-6), `resolveTheme(stored, osPrefersDark)`, safe read/write of the stored value. Default rule and storage scope depend on Q-1, Q-2, Q-3 (T1; AC6, AC7). | pure module | `timetable-app/frontend/src/lib/theme.js` (new) | 1.5h | none (blocked on Q-1, Q-2, Q-3) | developer | review, testing |
| WI-2 | TIME-30 | Node unit tests for the theme helper, same pattern as `test/cursorGlow.test.js` (T5; AC6, AC7, NFR-6). | test | `timetable-app/test/theme.test.js` (new) | 1h | WI-1 | developer | review, testing |
| WI-3 | TIME-30 | Apply the initial theme before first paint so no wrong-theme flash occurs (T1; AC7). Mechanism (inline script in `index.html` or early call in `main.jsx`) is a design decision. | frontend | `timetable-app/frontend/index.html` , `timetable-app/frontend/src/main.jsx` | 0.5h | WI-1 | developer | review, testing |
| WI-4 | TIME-30 | Theme-aware palette: Tailwind `darkMode` or CSS variables for the cream/charcoal `slate` overrides and brand colours so one set of classes repaints per theme. Light palette values depend on Q-1 and the design phase (T1, T3; AC2, AC3, AC8, NFR-1). | frontend | `timetable-app/frontend/tailwind.config.js`, `timetable-app/frontend/src/index.css` | TBD | WI-1 (blocked on Q-1) | developer | review, testing |
| WI-5 | TIME-30 | `index.css` theme handling: `color-scheme` per theme, `body` colours, `select option` colours, print rule per Q-5, and reduced-motion override so a theme change runs with 0 ms transition (T3, T4; AC8, AC9, AC10, FR-7, NFR-2). | frontend | `timetable-app/frontend/src/index.css` | 1.5h | WI-4 | developer | review, testing |
| WI-6 | TIME-30 | `ThemeToggle` component in the header controls group next to `DateNav` and `ViewTabs`, with theme state in `App.jsx`, applying the theme class/attribute to `html`, accessible name, `aria-pressed` or `role="switch"`, focus ring, min 24 x 24 px target, `no-print` (T1, T2; AC1 to AC5, AC10, FR-1 to FR-4, FR-8, NFR-3). Placement and look depend on Q-4. | frontend | `timetable-app/frontend/src/App.jsx`, `timetable-app/frontend/src/components/ThemeToggle.jsx` (new) | 2h | WI-1, WI-4 | developer | review, testing |
| WI-7 | TIME-30 | Make every surface follow the active theme: `GlassCard`, `Button`, `IconButton`, `AlertBanner`, `ConfirmDialog`, forms, `EntryItem`, `TaskRow`, `WeekView`, `CategorySummary`, `GeneratorPanel`, chips in `categoryMeta.js`, hard-coded `[color-scheme:dark]` usages. Exact list and size need the design phase and Q-1 (T3; AC2, AC3, AC8). | frontend | `timetable-app/frontend/src/components/ui/*.jsx`, `timetable-app/frontend/src/components/*.jsx`, `timetable-app/frontend/src/lib/categoryMeta.js` | TBD | WI-4 | developer | review, testing |
| WI-8 | TIME-30 | Verify and adjust `BackgroundDecor` and `CursorGlow` legibility in both themes, per Q-6 (T4; AC2, AC3, AC8). | frontend | `timetable-app/frontend/src/App.jsx`, `timetable-app/frontend/src/components/CursorGlow.jsx`, `timetable-app/frontend/src/index.css` | 1h | WI-4, WI-6 (blocked on Q-6) | developer | review, testing |
| WI-9 | TIME-30 | Rebuild frontend with `npm run build` in `timetable-app/frontend/` and commit the generated `timetable-app/public/` output. | build | `timetable-app/public/` | 0.25h | WI-3, WI-5, WI-6, WI-7, WI-8 | developer | review, testing |
| WI-10 | TIME-30 | Gherkin scenarios and Playwright spec for AC1 to AC10 (toggle visible, switch both ways, keyboard, aria state, persistence, first-visit default, reduced motion, print). Scope follows Q-7 and Q-8 (T5). | e2e | `tests/features/TIME-30-theme-toggle.feature` (new), `tests/e2e/theme-toggle.spec.js` (new) | 2h | WI-9 | tester | testing |
| WI-11 | TIME-30 | Document the toggle in `timetable-app/README.md` Features and add a `TIME-30:` line under `## [Unreleased]` in `CHANGELOG.md` (T6). | docs | `timetable-app/README.md`, `CHANGELOG.md` | 0.5h | WI-9 | documenter | documentation |

## Dependencies

```mermaid
graph TD
  Q[Q-1..Q-8 answered] --> WI1[WI-1]
  WI1 --> WI2[WI-2]
  WI1 --> WI3[WI-3]
  WI1 --> WI4[WI-4]
  WI4 --> WI5[WI-5]
  WI1 --> WI6[WI-6]
  WI4 --> WI6
  WI4 --> WI7[WI-7]
  WI4 --> WI8[WI-8]
  WI6 --> WI8
  WI3 --> WI9[WI-9]
  WI5 --> WI9
  WI6 --> WI9
  WI7 --> WI9
  WI8 --> WI9
  WI9 --> WI10[WI-10]
  WI9 --> WI11[WI-11]
```

- Execution order: WI-1, WI-2, WI-3, WI-4, WI-5, WI-6, WI-7, WI-8, WI-9, WI-10, WI-11.
- Parallel after WI-4: WI-5 and WI-7. WI-2 and WI-3 can run next to WI-4. WI-10 and WI-11 can run in parallel after WI-9.
- No cycles.

## Risks

| ID | Risk | Likelihood (low/med/high) | Impact (low/med/high) | Mitigation |
| --- | --- | --- | --- | --- |
| R-1 | Q-1 is unanswered: the app is already dark, so a full light palette may be needed; WI-4 and WI-7 cannot be sized. | high | high | Obtain the Q-1 decision before development; re-estimate WI-4 and WI-7 in the design phase. |
| R-2 | Hard-coded colours or `[color-scheme:dark]` usages in components are missed, leaving parts of the UI in the wrong theme. | med | med | WI-7 lists components by grep of `slate-`, `color-scheme` and `rose/amber/emerald`; testing checks day view, week view and forms in both themes. |
| R-3 | Contrast below 4.5:1 in the new theme (NFR-1) for chips and banners. | med | med | Check palette pairs in design; testing verifies AC8. |
| R-4 | Wrong-theme flash on first paint (AC7). | med | low | WI-3 applies the theme before React mounts; e2e checks the `html` state after load. |
| R-5 | Stale `public/` build: source changes not reflected in the served app. | med | high | WI-9 is mandatory and gates WI-10 and WI-11. |
| R-6 | Print output differs per theme (AC10, Q-5). | med | low | Keep the existing `@media print` white/black rule; confirm in testing. |
| R-7 | No frontend test runner exists, so UI behaviour has only Playwright coverage (Q-7). | med | med | Unit-test the pure helper (WI-2); cover UI through WI-10. |
| R-8 | Stored value tampered with or invalid (NFR-6). | low | low | Allow-list check in WI-1, covered by WI-2. |
| R-9 | Animated `CursorGlow`/blob transitions ignore reduced motion on theme change (AC9). | low | med | WI-5 and WI-8 apply the reduced-motion rule; e2e emulates `prefers-reduced-motion`. |
| R-10 | Ambiguous proposed AC (all AC are analyst proposals, Jira has none). | med | med | Human confirms AC with the approval of this plan; open questions below. |

## Rollback

1. Run `git revert` on the `TIME-30:` commits on `develop` (newest first), including the `public/` rebuild commit.
2. If the revert of `public/` conflicts, run `npm run build` in `timetable-app/frontend/` on the reverted source and commit `timetable-app/public/`.
3. No schema or data change exists (frontend only), so no manual database cleanup is needed.
4. A theme value left in browser storage is ignored once the code is reverted; no cleanup is required.

## Git strategy

- Branch `feature/TIME-30-theme-toggle` created from an up-to-date `develop` by the developer (not created by the planner; current branch is `develop`, local branches: `develop`, `main`).
- One commit per work item with message `TIME-30: <summary>`; stage files by name.
- Merge into `develop` by merge (not rebase) per `docs/git-workflow-strategy.md`.
- No push and no PR to `main` unless the user asks.

## Test strategy

| AC | Unit | API | E2E |
| --- | --- | --- | --- |
| AC1 | None | None | WI-10: toggle visible in day and week view |
| AC2 | None | None | WI-10: click switches `html` theme and surfaces without reload |
| AC3 | None | None | WI-10: second click switches back |
| AC4 | None | None | WI-10: Enter and Space switch, focus ring visible |
| AC5 | None | None | WI-10: accessible name and `aria-pressed`/`aria-checked` match theme |
| AC6 | WI-2: stored value read/write | None | WI-10: theme survives reload (rule per Q-2) |
| AC7 | WI-2: `resolveTheme` with no stored value (rule per Q-1, Q-3) | None | WI-10: first-visit theme and no flash |
| AC8 | None | None | WI-10: native controls and contrast spot checks in both themes (manual check allowed per Q-7) |
| AC9 | None | None | WI-10: with `prefers-reduced-motion: reduce` the change is immediate |
| AC10 | None | None | WI-10: toggle hidden under print media; output per Q-5 |

## Total estimate

10.25h for the sized items (WI-1 1.5h, WI-2 1h, WI-3 0.5h, WI-5 1.5h, WI-6 2h, WI-8 1h, WI-9 0.25h, WI-10 2h, WI-11 0.5h). WI-4 and WI-7 are `TBD` pending Q-1 and the design phase, so the final total is open.

## Open questions

| ID | Question | Owner | Impact |
| --- | --- | --- | --- |
| Q-1 | Should a new light theme become the default with dark reachable by toggle, or stay dark by default with light as the toggled theme? | Product owner (Ritik Gaur) | Sizing of WI-4, WI-7; AC2, AC3, AC7. |
| Q-2 | Must the chosen theme persist across reloads, and where (browser `localStorage` or server)? | Product owner | WI-1, WI-2, WI-10; AC6. |
| Q-3 | First-visit theme: fixed default or OS `prefers-color-scheme`; follow OS changes after user choice? | Product owner | WI-1, WI-3; AC7. |
| Q-4 | Toggle placement and look (icon only or icon and label)? | Product owner / designer | WI-6; AC1. |
| Q-5 | Must printing always be light and ink-friendly regardless of theme? | Product owner | WI-5; AC10. |
| Q-6 | Do `BackgroundDecor` and `CursorGlow` appear in both themes, and in what colours? | Product owner / designer | WI-8. |
| Q-7 | Is adding a frontend test runner acceptable, or are Node pure-function tests plus Playwright and manual checks enough? | Product owner / tester | WI-2, WI-10. |
| Q-8 | Which browsers must be supported? | Product owner | WI-10 scope; NFR-5. |
| Q-9 | Is a `frontend/index.html` pre-paint script acceptable, or must theme be applied in `main.jsx`? Design decision,. | Designer | WI-3. |
