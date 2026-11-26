# Wireframes - TIME-27 Animate congratulations message

Sources: requirements AC1-AC8; plan WI-1..WI-7; timings from `low-level-design.md` section 3. Confluence: pending sync.

Only one screen changes: the Day view, specifically the notice banner area between the header and the schedule grid (`AlertBanner`). No other screen, layout or control changes. Week view, error banners and other success banners are unchanged (AC4).

## 1. Screen context (Day view)

```
+--------------------------------------------------------------------------+
| DAY PLANNER                                  [<] [2026-11-26] [>] [Today]|
| My Day Timetable                                       [Day] [Week]      |
+--------------------------------------------------------------------------+
| (banner slot - AlertBanner, no-print)                                    |  <- TIME-27 changes here only
+--------------------------------------------------------------------------+
| Schedule                              | Add entry                        |
|  [x] 09:00 Deep work                  |  ...                             |
|  [x] 11:00 Email                      | Generator                        |
|  [x] 14:00 Review   <- last task done |  ...                             |
| Category summary                      |                                  |
+--------------------------------------------------------------------------+
```

## 2. States

### 2.1 Empty / no notice (unchanged)

```
| (no banner rendered; schedule starts directly below header)              |
```

### 2.2 Loading

No loading state for the banner: it appears only after the toggle request and refresh have completed. While the request is in flight the existing `busy` behaviour applies (unchanged). No spinner is added.

### 2.3 Congratulations - normal motion timeline (AC1, AC2)

Legend: `.` = transparent/not yet visible, `~` = faint, `/` = shimmer band (low-opacity white gradient behind text), `(v)` = check-circle icon, `(.)` = icon not yet visible, `(V)` = icon slightly over-scaled.

t = 0 ms - card mounted, opacity 0, 8 px lower, scale 0.98. Content below already shifted by the banner height (banner's own insertion only, AC7).
```
|                                                                          |
|   . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . .    |
|                                                                          |
```

t = about 250 ms - card fading/sliding up (opacity about 0.8, about 3 px low); icon still hidden (pops from 150 ms, at scale about 0.8).
```
|  +~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~+  |
|  ~ (.) Congratulations - you finished all tasks for today!       [X] ~  |
|  +~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~+  |
```

t = about 520 ms - card in final position (opacity 1, scale 1). Icon at peak of pop (scale 1.12). Shimmer starting at left edge.
```
|  +--------------------------------------------------------------------+  |
|  |//(V) Congratulations - you finished all tasks for today!       [X] |  |
|  +--------------------------------------------------------------------+  |
```

t = about 900 ms - icon settled (scale 1). Shimmer band crossing the middle at peak opacity (still behind text; text contrast unchanged, AC6).
```
|  +--------------------------------------------------------------------+  |
|  | (v) Congratulations - you fini////// all tasks for today!      [X] |  |
|  +--------------------------------------------------------------------+  |
```

t = 1400 ms onwards - shimmer has exited right edge and faded to 0. Static final state, identical in look to a normal success banner. No further motion (AC2: finite).
```
|  +--------------------------------------------------------------------+  |
|  | (v) Congratulations - you finished all tasks for today!        [X] |  |
|  +--------------------------------------------------------------------+  |
```

Timeline:
```
ms     0    150   250   400   520        750        1000       1400
card   |=== congrats-in ==========|
icon         |======== icon-pop ===========|
shimmer                  |============ shimmer-sweep ==============|
                                                                  static ->
```

### 2.4 Congratulations - reduced motion (AC5)

prefers-reduced-motion: reduce. Opacity-only fade over 300 ms. No slide, no scale, no icon pop, no shimmer element.

t = 0 ms (opacity 0, already in final position)
```
|   . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . .    |
```
t = 150 ms (opacity about 0.6, same position)
```
|  +~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~+  |
|  ~ (v) Congratulations - you finished all tasks for today!       [X] ~  |
|  +~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~+  |
```
t = 300 ms onwards (static, fully visible)
```
|  +--------------------------------------------------------------------+  |
|  | (v) Congratulations - you finished all tasks for today!        [X] |  |
|  +--------------------------------------------------------------------+  |
```

### 2.5 Replay after undo / re-complete (AC3)

```
[banner static]  --uncheck last task-->  [banner stays static, no change]
                 --re-check last task--> [card remounts: full 2.3 timeline again]
[banner dismissed earlier] --re-complete--> [banner appears with full 2.3 timeline]
```

### 2.6 Dismiss (AC8)

Dismiss at any time (including mid-animation, e.g. t = 300 ms): banner removed immediately, content below moves back up (same as today, no exit animation). Focus behaviour unchanged.
```
before click:
|  +--------------------------------------------------------------------+  |
|  | (V) Congratulations - you finished all tasks for today!       [X]* |  |   * keyboard focus ring visible on [X]
|  +--------------------------------------------------------------------+  |
after click:
| (no banner)                                                              |
```

### 2.7 Error / replacement (AC4, AC8)

If a later action fails or another success notice is raised, the congrats card is replaced by the standard banner with the existing 0.2 s `fade-in` and existing colours.
```
|  +--------------------------------------------------------------------+  |
|  | /!\ Something went wrong                                       [X] |  |  (rose palette, role="alert", unchanged)
|  +--------------------------------------------------------------------+  |
```

### 2.8 Other success notices (AC4)

e.g. "Entry added": exactly as today (emerald palette, 0.2 s fade-in with 4 px rise, no icon pop, no shimmer).

### 2.9 Print (AC8)

Banner not printed in any state (`no-print` on wrapper).

## 3. Accessibility annotations (AC6)

- Screen reader hears: "Congratulations — you finished all tasks for today!" via `role="status"` (polite); wrapper stays mounted on replay so the re-shown message is announced.
- Icon and shimmer are `aria-hidden="true"`; no extra spoken text.
- [X] button: same label "Dismiss message", same tab order, keyboard operable during animation.
- Colours and text identical to the existing success banner; shimmer sits behind text at low opacity.
- One shimmer pass only: no flashing.

## 4. Traceability

| Frame / state | AC | WI |
|---------------|----|----|
| 2.3 normal motion | AC1, AC2, AC7 | WI-1, WI-4 |
| 2.4 reduced motion | AC5 | WI-1, WI-4 |
| 2.5 replay | AC3 | WI-2, WI-4 |
| 2.6 dismiss | AC8 | WI-4 |
| 2.7, 2.8 other notices | AC4 | WI-2, WI-3, WI-4 |
| 2.9 print | AC8 | WI-4 |
| 3 accessibility | AC6 | WI-4, WI-6 |
