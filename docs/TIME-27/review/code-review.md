# Code Review - TIME-27 Animate congratulations message

- Jira: TIME-27 (Story)
- Branch: `feature/TIME-27-animate-congratulations-message` vs `develop` (commits b5636f0..467fe04)
- Inputs: `docs/TIME-27/ticket.md`, `analysis/requirements.md` (AC1-AC8), `design/low-level-design.md`, `development/dev-notes.md`
- Files reviewed: `frontend/tailwind.config.js`, `frontend/src/App.jsx`, `frontend/src/components/ScheduleView.jsx`, `frontend/src/components/ui/AlertBanner.jsx`. `timetable-app/public/*` checked only as build output.

## Verdict: APPROVE

No blocker or major findings. The implementation matches the LLD reference code line for line. The remaining items are minor or nit. Most of them describe behaviour that existed before this change, or checks that the plan assigns to WI-6 (manual browser verification in the testing phase).

## Acceptance-criteria trace

| AC | Status | Evidence |
|----|--------|----------|
| AC1 Entrance | Met | `congrats-in` 520 ms, cubic-bezier(0.22,1,0.36,1), opacity + translateY/scale, iteration 1 (`tailwind.config.js:87-91,110`). Only applied when `variant === 'congrats'` (`AlertBanner.jsx:18,22`). |
| AC2 Accents | Met | `icon-pop` 600 ms with 150 ms delay; `shimmer-sweep` 1000 ms with 400 ms delay, a single pass. Both are finite with fill-mode `both`, and the shimmer ends at opacity 0 (`tailwind.config.js:96-105,112-113`). |
| AC3 Replay | Met | `App.jsx:24-29` puts a unique `id` from a `useRef` counter on every success notice, and the inner card is keyed `congrats-${notice.id}` (`AlertBanner.jsx:27`). Re-completing the task produces a new id, so the card remounts and the CSS animations restart. `notifySuccess` is still a stable `useCallback` with empty deps. |
| AC4 Scoped | Met | Errors ignore `variant` (`isCongrats = !isError && ...`). Generic success notices keep `animate-fade-in` and the same tone classes. `run()` still calls `notifySuccess(success)`, and `opts` defaults to `{}`. The only DOM differences for other banners are the wrapper split (mb-4/no-print now sit on the outer div) and `aria-hidden` on the icon. Neither changes how the banner looks (see N1). |
| AC5 Reduced motion | Met | `usePrefersReducedMotion()` is called before the early return, which satisfies the rules of hooks. Because AlertBanner is always mounted, the value is already correct when the notice appears. When reduced motion is on: opacity-only `congrats-fade`, no shimmer node, static icon. CSS fallbacks `motion-reduce:animate-congrats-fade`, `motion-reduce:animate-none` and `motion-reduce:hidden` cover the first paint and are present in the built CSS. The hook listens to `change`, so a runtime toggle applies to the next display. |
| AC6 A11y | Met | The outer `role="status"`/`"alert"` wrapper is not keyed, so the live region stays in place across replay and only its children are replaced, which triggers an announcement. The message text is unchanged. The shimmer and icon are `aria-hidden`. The dismiss button keeps `type="button"` and `aria-label`. Text, icon and button get `relative` so they sit above the shimmer (`via-white/10`, a low-contrast overlay). There is one luminance sweep per display, well under 3 flashes/s. |
| AC7 Perf/clean | Met | Only `opacity` and `transform` are animated, and transform causes no layout shift. `package.json` is unchanged, so there is no new dependency. No backend or DB change. |
| AC8 Dismiss/print | Met | There are no timers, `onAnimationEnd` handlers or state. Dismissing sets `notice=null`, which removes the node. `no-print` is on the outer wrapper, and the existing `@media print .no-print` rule still applies. |

## Focus checks

- **Replay (unique id/key):** correct. The key is only per-id for congrats; other notices use the constant `'notice'`, so their behaviour is unchanged.
- **Live region preserved:** correct for replay and for one notice replacing another. When the notice goes from null to a congrats notice, the wrapper and its content mount together; see m1.
- **Reduced motion:** both the JS branch and the CSS `motion-reduce:` variants are present and compiled.
- **Shimmer a11y / no flashing:** `aria-hidden="true"`, `pointer-events-none`, clipped by `overflow-hidden`, single pass.
- **Other banners unchanged:** yes, visually.
- **Print:** `no-print` is preserved on the outermost element.
- **No new dependency:** confirmed.
- **Build output:** `public/index.html` references the new hashed `index-BOyM7JJs.js` / `index-jE6_tE_s.css`. The CSS contains `congrats-in`, `congrats-fade`, `icon-pop`, `shimmer-sweep`, the `prefers-reduced-motion` block and `via-white/10`. Stale bundles were removed.
- **Security:** no new input surface. The message is rendered as a React text node, so it is escaped. No `dangerouslySetInnerHTML`.

## Findings

| ID | File:line | Severity | Comment | Suggested fix |
|----|-----------|----------|---------|---------------|
| m1 | `timetable-app/frontend/src/components/ui/AlertBanner.jsx:15,26` | minor | `if (!notice) return null` removes the live-region wrapper when no notice is shown. When a congrats notice appears after none, the `role="status"` element is inserted together with its text. Some screen readers (notably NVDA/VoiceOver in some browsers) do not reliably announce content inside a newly inserted live region. This behaviour existed before this change (the old banner did the same) and is outside the design scope. Replay in this change does keep the wrapper mounted. | Optional follow-up: always render an empty, persistent `role="status"` wrapper and render only the inner card conditionally. Verify the announcement with a screen reader in WI-6. |
| m2 | `timetable-app/frontend/src/components/ui/AlertBanner.jsx` (whole) | minor | There are no automated tests for the variant, key, reduced-motion branch or `aria-hidden` attributes, because the frontend has no test runner. `npm test` (61 pass) covers only the backend. Visual timing, replay, the runtime reduced-motion toggle, the backdrop-blur during transform and print are unverified in a browser (dev-notes). | Run the planned WI-6 manual checklist in the testing phase. Consider a small component test if a runner (for example Vitest + Testing Library) is introduced later. |
| m3 | `timetable-app/frontend/src/components/ui/AlertBanner.jsx:22` | minor | If reduced motion is toggled while a congrats banner is visible, the card class switches from `animate-congrats-in` to `animate-congrats-fade`. This restarts an opacity 0 to 1 fade, so the banner blinks once. The LLD section 7 documents this as acceptable, and there is no movement. | None required. Optionally keep the enter class fixed for the lifetime of a notice id. |
| n1 | `timetable-app/frontend/src/components/ui/AlertBanner.jsx:33` | nit | `aria-hidden="true"` is now also added to the error/success icons of non-congrats banners. This is an a11y improvement and invisible to users, but it is a small DOM change outside the "congrats only" scope. | Keep it. Mention it in the PR description. |
| n2 | `timetable-app/public/index.html` | nit | The whole file shows as changed because the line endings now mix CRLF, CR and LF. The only real change is the two asset hashes (`git diff --ignore-cr-at-eol` shows 2 lines). | Normalize line endings, for example by adding a `.gitattributes` rule for `public/**`, so build diffs stay minimal. |
| n3 | `timetable-app/frontend/src/components/ui/AlertBanner.jsx:30` | nit | The shimmer uses `motion-reduce:hidden` even though the element is only rendered when `!prefersReduced`. This is intentionally redundant, as a CSS fallback for the first paint (LLD section 7). | None. |

## PR comments

PR comments: pending sync (no PR exists for this branch yet).

## Jira

- TIME-27: comment added with the verdict and findings summary.
- Status: the workflow has no "In Review" transition (only To Do / In Progress / Done), so the issue stays In Progress. Transition pending sync until a review status is added to the workflow.
