# Test cases - TIME-30

| Field | Value |
| --- | --- |
| Ticket | TIME-30: Users must be able to switch to dark theme |
| Phase | 6 - Testing |
| Author | tester |
| Date | 2026-12-06 |
| Status | For review |
| Sources | `docs/TIME-30/analysis/requirements.md` (AC1-AC10); `docs/TIME-30/design/low-level-design.md` section 7; `docs/TIME-30/review/code-review.md`; `tests/features/TIME-30-theme-toggle.feature`; `tests/e2e/theme-toggle.spec.js`; iteration 2 (re-test) with no case added, changed or removed: TC-16 to TC-19 already cover the Break chip on the row tint (TC-17) and the pressed toggle label in both themes (TC-19) |
| Jira | Synced (TIME-30) |

## Index

| TC | Title | Story | AC | Type (functional/negative/edge/a11y) | Automated (Yes/No) | File |
| --- | --- | --- | --- | --- | --- | --- |
| TC-1 | Toggle is visible in day and week view | TIME-30 | AC1 | functional | Yes | `tests/e2e/theme-toggle.spec.js`, `tests/features/TIME-30-theme-toggle.feature` |
| TC-2 | Click switches the theme without reload | TIME-30 | AC2 | functional | Yes | `tests/e2e/theme-toggle.spec.js`, `tests/features/TIME-30-theme-toggle.feature` |
| TC-3 | Second click switches back | TIME-30 | AC3 | functional | Yes | `tests/e2e/theme-toggle.spec.js`, `tests/features/TIME-30-theme-toggle.feature` |
| TC-4 | Enter and Space toggle and focus ring is visible | TIME-30 | AC4 | a11y | Yes | `tests/e2e/theme-toggle.spec.js`, `tests/features/TIME-30-theme-toggle.feature` |
| TC-5 | aria-pressed matches the active theme | TIME-30 | AC5 | a11y | Yes | `tests/e2e/theme-toggle.spec.js`, `tests/features/TIME-30-theme-toggle.feature` |
| TC-6 | Chosen theme survives a reload | TIME-30 | AC6 | functional | Yes | `tests/e2e/theme-toggle.spec.js`, `tests/features/TIME-30-theme-toggle.feature` |
| TC-7 | Nothing is stored until the user clicks | TIME-30 | AC6 | edge | Yes | `tests/e2e/theme-toggle.spec.js`, `tests/features/TIME-30-theme-toggle.feature` |
| TC-8 | Toggle works when storage is unavailable | TIME-30 | AC6 | negative | Yes | `tests/e2e/theme-toggle.spec.js`, `tests/features/TIME-30-theme-toggle.feature` |
| TC-9 | First visit follows the OS light preference | TIME-30 | AC7 | functional | Yes | `tests/e2e/theme-toggle.spec.js`, `tests/features/TIME-30-theme-toggle.feature` |
| TC-10 | First visit without OS preference uses dark | TIME-30 | AC7 | edge | Yes | `tests/e2e/theme-toggle.spec.js`, `tests/features/TIME-30-theme-toggle.feature` |
| TC-11 | Stored value beats the OS preference | TIME-30 | AC7 | functional | Yes | `tests/e2e/theme-toggle.spec.js`, `tests/features/TIME-30-theme-toggle.feature` |
| TC-12 | Tampered stored value is ignored | TIME-30 | AC7 | negative | Yes | `tests/e2e/theme-toggle.spec.js`, `tests/features/TIME-30-theme-toggle.feature` |
| TC-13 | Theme is painted before JavaScript runs | TIME-30 | AC7 | edge | Yes | `tests/e2e/theme-toggle.spec.js`, `tests/features/TIME-30-theme-toggle.feature` |
| TC-14 | Native controls follow the theme | TIME-30 | AC8 | functional | Yes | `tests/e2e/theme-toggle.spec.js`, `tests/features/TIME-30-theme-toggle.feature` |
| TC-15 | Body and control text meets 4.5:1 in both themes | TIME-30 | AC8 | a11y | Yes | `tests/e2e/theme-toggle.spec.js`, `tests/features/TIME-30-theme-toggle.feature` |
| TC-16 | Work chip text meets 4.5:1 in the light theme | TIME-30 | AC8 | a11y | Yes | `tests/e2e/theme-toggle.spec.js`, `tests/features/TIME-30-theme-toggle.feature` |
| TC-17 | Other category chips meet 4.5:1 in both themes | TIME-30 | AC8 | a11y | Yes | `tests/e2e/theme-toggle.spec.js`, `tests/features/TIME-30-theme-toggle.feature` |
| TC-18 | Day Planner eyebrow meets 4.5:1 in the light theme | TIME-30 | AC8 | a11y | Yes | `tests/e2e/theme-toggle.spec.js`, `tests/features/TIME-30-theme-toggle.feature` |
| TC-19 | Toggle label meets 4.5:1 in both themes | TIME-30 | AC8 | a11y | Yes | `tests/e2e/theme-toggle.spec.js`, `tests/features/TIME-30-theme-toggle.feature` |
| TC-20 | No colour transition runs under reduced motion | TIME-30 | AC9 | a11y | Yes | `tests/e2e/theme-toggle.spec.js`, `tests/features/TIME-30-theme-toggle.feature` |
| TC-21 | Toggle is hidden in print | TIME-30 | AC10 | functional | Yes | `tests/e2e/theme-toggle.spec.js`, `tests/features/TIME-30-theme-toggle.feature` |
| TC-22 | Print is light in both themes | TIME-30 | AC10 | edge | Yes | `tests/e2e/theme-toggle.spec.js`, `tests/features/TIME-30-theme-toggle.feature` |
| TC-23 | Visual check of glass surfaces, cursor glow and date picker popup | TIME-30 | AC8 | functional | No | None (manual) |
| TC-24 | Screen reader announces name and state | TIME-30 | AC5 | a11y | No | None (manual) |

## Scenarios

### TC-1: Toggle is visible in day and week view

```gherkin
@TIME-30
@AC1
Scenario: TC-1 Toggle is visible in day and week view
  Then I see a button named "Dark theme" in the header
  When I open the "Week" view
  Then I still see the button named "Dark theme"
```

Test data:

- Background: app on today's day view, OS dark unless stated.
- Entry "Plan sprint" (work) today 06:00-06:30; OS dark.

### TC-2: Click switches the theme without reload

```gherkin
@TIME-30
@AC2
Scenario: TC-2 Click switches the theme without reloading
  Given the page body background is "rgb(28, 33, 39)"
  When I click "Dark theme"
  Then the html attribute data-theme is "light"
  And the page body background is "rgb(246, 243, 236)"
  And the page was not reloaded
```

Test data:

- Background: app on today's day view, OS dark unless stated.
- Same entry; body background dark rgb(28, 33, 39), light rgb(246, 243, 236).

### TC-3: Second click switches back

```gherkin
@TIME-30
@AC3
Scenario: TC-3 Second click switches back
  When I click "Dark theme" twice
  Then the html attribute data-theme is "dark"
```

Test data:

- Background: app on today's day view, OS dark unless stated.
- Same as TC-2.

### TC-4: Enter and Space toggle and focus ring is visible

```gherkin
@TIME-30
@AC4
Scenario: TC-4 Enter and Space toggle and a focus ring is shown
  When I Tab to "Dark theme"
  Then the focus ring is visible
  When I press Enter
  Then the theme is "light"
  When I press Space
  Then the theme is "dark"
```

Test data:

- Background: app on today's day view, OS dark unless stated.
- Same entry; up to 20 Tab presses to reach the toggle.

### TC-5: aria-pressed matches the active theme

```gherkin
@TIME-30
@AC5
Scenario: TC-5 aria-pressed matches the active theme
  Then "Dark theme" has aria-pressed "true"
  When I click "Dark theme"
  Then "Dark theme" has aria-pressed "false"
```

Test data:

- Background: app on today's day view, OS dark unless stated.
- Same entry.

### TC-6: Chosen theme survives a reload

```gherkin
@TIME-30
@AC6
Scenario: TC-6 Chosen theme survives a reload
  When I click "Dark theme"
  And I reload the page
  Then the theme is "light"
  And localStorage "timetable-theme" is "light"
```

Test data:

- Background: app on today's day view, OS dark unless stated.
- localStorage key `timetable-theme`.

### TC-7: Nothing is stored until the user clicks

```gherkin
@TIME-30
@AC6
Scenario: TC-7 Nothing is stored until the user clicks
  Given the operating system prefers the light colour scheme
  When I open the app for the first time
  Then the theme is "light"
  And localStorage "timetable-theme" is empty
```

Test data:

- Background: app on today's day view, OS dark unless stated.
- OS light; empty localStorage.

### TC-8: Toggle works when storage is unavailable

```gherkin
@TIME-30
@AC6
Scenario: TC-8 Toggle still works when storage is unavailable
  Given localStorage setItem throws
  When I click "Dark theme"
  Then the theme is "light"
  And no error banner is shown
  When I reload the page
  Then the theme is "dark"
```

Test data:

- Background: app on today's day view, OS dark unless stated.
- `Storage.prototype.setItem` replaced by a function that throws QuotaExceededError.

### TC-9: First visit follows the OS light preference

```gherkin
@TIME-30
@AC7
Scenario: TC-9 First visit follows the OS light preference
  Given the operating system prefers the light colour scheme
  When I open the app for the first time
  Then the theme is "light"
```

Test data:

- Background: app on today's day view, OS dark unless stated.
- OS `colorScheme: light`; empty localStorage.

### TC-10: First visit without OS preference uses dark

```gherkin
@TIME-30
@AC7
Scenario: TC-10 First visit without OS preference uses dark
  Given the operating system has no colour scheme preference
  When I open the app for the first time
  Then the theme is "dark"
```

Test data:

- Background: app on today's day view, OS dark unless stated.
- `matchMedia` patched so every prefers-color-scheme query returns no match (Chromium reports light for no-preference).

### TC-11: Stored value beats the OS preference

```gherkin
@TIME-30
@AC7
Scenario: TC-11 Stored value beats the OS preference
  Given the operating system prefers the dark colour scheme
  And localStorage "timetable-theme" is "light"
  When I open the app
  Then the theme is "light"
```

Test data:

- Background: app on today's day view, OS dark unless stated.
- localStorage `timetable-theme` = `light`; OS dark.

### TC-12: Tampered stored value is ignored

```gherkin
@TIME-30
@AC7
Scenario: TC-12 Tampered stored value is ignored
  Given the operating system prefers the light colour scheme
  And localStorage "timetable-theme" is "blue"
  When I open the app
  Then the theme is "light"
```

Test data:

- Background: app on today's day view, OS dark unless stated.
- localStorage `timetable-theme` = `blue`; OS light.

### TC-13: Theme is painted before JavaScript runs

```gherkin
@TIME-30
@AC7
Scenario: TC-13 Theme is painted before JavaScript runs
  Given the operating system prefers the light colour scheme
  And all script files are blocked
  When I open the app
  Then the html attribute data-theme is "light"
  And the page body background is "rgb(246, 243, 236)"
```

Test data:

- Background: app on today's day view, OS dark unless stated.
- Requests to `**/assets/*.js` aborted; OS light.

### TC-14: Native controls follow the theme

```gherkin
@TIME-30
@AC8
Scenario Outline: TC-14 Native controls follow the theme
  Given the theme is "<theme>"
  Then the date, time and select controls use colour-scheme "<theme>"

  Examples:
    | theme |
    | dark  |
    | light |
```

Test data:

- Background: app on today's day view, OS dark unless stated.
- Selectors `input[type=date]`, `input[type=time]`, `select` and `html`; themes dark and light.

### TC-15: Body and control text meets 4.5:1 in both themes

```gherkin
@TIME-30
@AC8
Scenario Outline: TC-15 Body and control text meets 4.5:1
  Given the theme is "<theme>"
  Then the heading, entry title, entry time and form label have contrast of at least 4.5:1

  Examples:
    | theme |
    | dark  |
    | light |
```

Test data:

- Background: app on today's day view, OS dark unless stated.
- Heading "My Day Timetable", entry title "Plan sprint", time "06:00–06:30", label "Title"; threshold 4.5.

### TC-16: Work chip text meets 4.5:1 in the light theme

```gherkin
@TIME-30
@AC8
Scenario: TC-16 Work chip text meets 4.5:1 in the light theme
  Given today has a "Work" entry "Plan sprint"
  And the theme is "light"
  Then the "Work" chip text has contrast of at least 4.5:1
```

Test data:

- Background: app on today's day view, OS dark unless stated.
- Entry "Plan sprint" category work; background composited from ancestors; threshold 4.5.

### TC-17: Other category chips meet 4.5:1 in both themes

```gherkin
@TIME-30
@AC8
Scenario: TC-17 Other category chips meet 4.5:1 in both themes
  Given today has entries of each category
  Then the Study, Health, Personal, Break and General chips have contrast of at least 4.5:1 in dark and light
```

Test data:

- Background: app on today's day view, OS dark unless stated.
- Entries Study/Health/Personal/Break/General item at 06:00-10:30; threshold 4.5; soft assertions.

### TC-18: Day Planner eyebrow meets 4.5:1 in the light theme

```gherkin
@TIME-30
@AC8
Scenario: TC-18 Day Planner eyebrow meets 4.5:1 in the light theme
  Given the theme is "light"
  Then the "Day Planner" label has contrast of at least 4.5:1
```

Test data:

- Background: app on today's day view, OS dark unless stated.
- Label "Day Planner"; threshold 4.5.

### TC-19: Toggle label meets 4.5:1 in both themes

```gherkin
@TIME-30
@AC8
Scenario Outline: TC-19 Toggle label meets 4.5:1
  Given the theme is "<theme>"
  Then the "Dark theme" button text has contrast of at least 4.5:1

  Examples:
    | theme |
    | dark  |
    | light |
```

Test data:

- Background: app on today's day view, OS dark unless stated.
- Toggle button text over its own background; threshold 4.5.

### TC-20: No colour transition runs under reduced motion

```gherkin
@TIME-30
@AC9
Scenario: TC-20 No colour transition runs under reduced motion
  Given the browser prefers reduced motion
  When I click "Dark theme"
  Then no CSS transition starts during the switch
```

Test data:

- Background: app on today's day view, OS dark unless stated.
- `reducedMotion: reduce`; counts `transitionrun` events after hover settles.

### TC-21: Toggle is hidden in print

```gherkin
@TIME-30
@AC10
Scenario Outline: TC-21 Toggle is hidden in print
  Given the theme is "<theme>"
  When the page is printed
  Then "Dark theme" is not visible

  Examples:
    | theme |
    | dark  |
    | light |
```

Test data:

- Background: app on today's day view, OS dark unless stated.
- `emulateMedia({ media: "print" })`; themes dark and light.

### TC-22: Print is light in both themes

```gherkin
@TIME-30
@AC10
Scenario Outline: TC-22 Print is light in both themes
  Given the theme is "<theme>"
  When the page is printed
  Then the text is black on a white background and the colour scheme is "light"

  Examples:
    | theme |
    | dark  |
    | light |
```

Test data:

- Background: app on today's day view, OS dark unless stated.
- Print: `color-scheme` light, body colour rgb(0, 0, 0), background rgb(255, 255, 255).

### TC-23: Visual check of glass surfaces, cursor glow and date picker popup

```gherkin
@TIME-30
@AC8
Scenario: TC-23 Visual check of glass surfaces, cursor glow and date picker popup
  Given the theme is "light"
  When I look at the cards, form fields, cursor glow and the native date picker and select popups
  Then the glass surfaces, glow and popups are legible and match the light theme
```

Test data:

- Background: app on today's day view, OS dark unless stated.
- Manual; not executed.

### TC-24: Screen reader announces name and state

```gherkin
@TIME-30
@AC5
Scenario: TC-24 Screen reader announces name and state
  Given a screen reader is running
  When I Tab to the theme toggle
  Then it announces "Dark theme, toggle button, pressed" in dark and "not pressed" in light
```

Test data:

- Background: app on today's day view, OS dark unless stated.
- Manual; not executed.

## Coverage matrix

| Story | AC | TC ids |
| --- | --- | --- |
| TIME-30 | AC1 | TC-1 |
| TIME-30 | AC2 | TC-2 |
| TIME-30 | AC3 | TC-3 |
| TIME-30 | AC4 | TC-4 |
| TIME-30 | AC5 | TC-5, TC-24 |
| TIME-30 | AC6 | TC-6, TC-7, TC-8 |
| TIME-30 | AC7 | TC-9, TC-10, TC-11, TC-12, TC-13 |
| TIME-30 | AC8 | TC-14, TC-15, TC-16, TC-17, TC-18, TC-19, TC-23 |
| TIME-30 | AC9 | TC-20 |
| TIME-30 | AC10 | TC-21, TC-22 |

## Not automated

| TC | Reason |
| --- | --- |
| TC-23 | Visual judgement of glass surfaces (DP-1), cursor glow `multiply` and native date picker and select popups cannot be asserted from computed styles. Manual steps: open the app, switch to light, check cards, inputs, banners and the glow while moving the mouse, open the date picker and the category select; repeat in dark. Not executed in iterations 1 or 2. |
| TC-24 | A real screen reader is not available in this environment. Manual steps: start NVDA or VoiceOver, Tab to the toggle, confirm name "Dark theme" and pressed state, press Enter, confirm the state changes. Not executed in iterations 1 or 2. |
