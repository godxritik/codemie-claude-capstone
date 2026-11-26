# FRD (as delivered) - TIME-27 Animate congratulations message

Story: As a user who finishes all of today's tasks, I want the congratulations message to appear with a subtle, good-looking animation so completing my day feels rewarding without being distracting.

Scope: the congratulations banner only. Out of scope: other notices, new dependencies, sound, looping effects, backend.

## Delivered functional requirements
| ID | Requirement | Status |
|---|---|---|
| FR1 | Banner animates in once (fade plus slide/scale, about 400-600 ms, ease-out; 520 ms delivered) | Delivered, automated PASS |
| FR2 | Icon plays a one-time pop; a single shimmer sweep; no infinite loops; decorative parts aria-hidden | Delivered, automated PASS |
| FR3 | Animation replays after undo and re-complete (new keyed card each time) | Delivered, automated PASS |
| FR4 | Other success and error notices look and animate as before | Delivered, automated PASS |
| FR5 | Under prefers-reduced-motion: opacity-only fade, no shimmer, no icon motion; toggle applies on next display | Delivered, PASS (browser-emulated only) |
| FR6 | Accessibility: role=status, unchanged text, labelled keyboard-operable dismiss, no reduced contrast, no flashing | PARTIAL: screen reader and visual flash not verified |
| FR7 | Only transform/opacity animated; no new dependency | Delivered; layout shift not measured |
| FR8 | Dismiss or replace mid-animation without errors; hidden in print (`no-print`) | Delivered, PASS (print media emulated) |

## Non-functional
No backend or API change. No new runtime dependency (Playwright is a dev-only dependency in `tests/`).
