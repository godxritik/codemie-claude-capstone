# Gap analysis - TIME-27 (animate congratulations message)

## What exists
- TIME-26: `ScheduleView.jsx` calls `notifySuccess('Congratulations — you finished all tasks for today!')` when the last incomplete task for today is completed (`isCongratsEligible`).
- `App.jsx` stores it as `notice {type:'success', message}`; rendered by the generic `ui/AlertBanner.jsx` (`role="status"`, emerald styling, `animate-fade-in` 0.2s, dismiss button).
- `ui/usePrefersReducedMotion.js` hook (matchMedia, listener cleanup, safe fallback false). Currently unused.
- `tailwind.config.js` has keyframes `blob`, `fade-in` only.
- lucide-react icons available. No frontend unit tests exist (only node_modules tests).

## Gaps
| # | Gap | Impact |
|---|-----|--------|
| 1 | Congrats message is indistinguishable from any other success notice (same banner, same 0.2s fade). No celebratory feel. | Core of ticket |
| 2 | `AlertBanner` cannot tell a congrats notice from a normal success; `notice` has no variant/kind. | Needs a way to flag it (e.g. `notice.variant = 'congrats'`) without affecting other banners |
| 3 | No keyframes for entrance/icon/shimmer animation. | Add to Tailwind config |
| 4 | `usePrefersReducedMotion` unused; no CSS `motion-reduce` handling. | Accessibility requirement |
| 5 | No automated tests for frontend; animation behaviour untested. | Manual verification plus optional test |
| 6 | Banner is not auto-dismissed; animation must not loop forever. | Subtle = finite animation |
| 7 | `no-print` class already hides banner in print; must remain. | Regression risk |

## Edge cases
- Congrats shown twice in a row (complete, uncomplete, complete): animation must replay (re-key on notice).
- Another notice replaces congrats mid-animation: no stale state.
- Reduced motion toggled at runtime: hook handles via change listener.
- Screen readers: `role="status"` must be preserved; decorative sparkles/confetti `aria-hidden`; no flashing (WCAG 2.3.1), text contrast kept.
- Performance: animate only `transform`/`opacity`.

## Optional enhancements (MoSCoW)
- Must: entrance animation, icon animation, reduced-motion fallback, a11y preserved.
- Should: soft glow/shimmer sweep once on the border.
- Could: a few small decorative sparkles that fade out.
- Won't: confetti library, sound, looping animation, new dependencies.
