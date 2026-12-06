# Wireframes - TIME-30

| Field | Value |
| --- | --- |
| Ticket | TIME-30: Users must be able to switch to dark theme |
| Phase | 3 - Design |
| Author | designer |
| Date | 2026-12-06 |
| Status | For review |
| Sources | `docs/TIME-30/analysis/requirements.md` (AC1-AC10); `docs/TIME-30/design/low-level-design.md` (sections 4.2, 4.4, 4.5, 4.6); `timetable-app/frontend/src/App.jsx:85-194`; `timetable-app/frontend/src/index.css:65-74`. Toggle placement and look are proposals pending Q-4. Confluence: pending sync |
| Jira | Synced (TIME-30) |

## Screens

### Day view header with theme toggle (TIME-30)

Dark theme active (proposed default, TBD Q-1). Placement after `ViewTabs` is a proposal (TBD Q-4).

```text
+------------------------------------------------------------------------------------------+
| DAY PLANNER                                                                              |
| My Day Timetable            [ < ][ 2026-12-06 ][ > ][ Today ]  [ Day | Week ]  [ (moon) Dark theme ]* |
|                              \------ DateNav ------/            \ ViewTabs /    \ ThemeToggle (new) / |
+------------------------------------------------------------------------------------------+
| AlertBanner (notice, unchanged)                                                          |
+---------------------------------------------------+--------------------------------------+
| Schedule (GlassCard)                              | Add entry (GlassCard)                |
|  [date: copy to][Copy] [Export CSV]               |  Title [__________]                  |
|  09:00-10:00  Work   Standup             [x][e]   |  Start [09:00] End [10:00]           |
|  ...                                              |  Category [Work v]                   |
+---------------------------------------------------+--------------------------------------+
| Time by category (GlassCard)                      | Generate timetable (GlassCard)       |
+---------------------------------------------------+--------------------------------------+
 * pressed: bg-brand-500, aria-pressed="true"

Light theme active (after one toggle):
+------------------------------------------------------------------------------------------+
| My Day Timetable            [ < ][ 2026-12-06 ][ > ][ Today ]  [ Day | Week ]  [ (sun) Dark theme ]  |
|  page #f6f3ec, text #303841, cards = charcoal 6% over cream, native date/time = light    |
|  ThemeToggle unpressed: text-slate-300 (#4a5560 in light), aria-pressed="false"          |
+------------------------------------------------------------------------------------------+
```

| State | What the user sees |
| --- | --- |
| Default | Toggle shows `Moon` icon and `Dark theme`, pressed style, when dark is active; `Sun` icon and the same text, unpressed style, when light is active. Whole page uses the active palette. |
| Empty | Not applicable: the toggle has no data; an empty schedule renders as today, only repainted in the active theme. |
| Loading | Not applicable: no network request; the theme is already set by the pre-paint script before the header renders (see screen "First load before React mounts"). |
| Error | Not applicable for the user: if `localStorage` fails the theme still switches; no `AlertBanner` notice is shown (LLD 4.1). |
| Success | After activation every surface, text, border, native control and `select` popup shows the other theme within 1 frame; toggle icon and pressed style update. No notice. |
| Disabled | Not applicable: the toggle is never disabled, including while `busy` is true. |
| Reduced motion | Same as Success: the swap never animates (`theme-switching` class); the hover scale `1.03` is removed by `motion-reduce:hover:scale-100`. |

**Interactions**

- Click, Enter or Space on the toggle flips `dark` <-> `light` (AC2, AC3, AC4).
- Tab order: Previous day, date, Next day, Today, Day, Week, Dark theme, then page content.
- Choice is written to `localStorage['timetable-theme']` on activation only (TBD Q-2).
- Header wraps on narrow screens (`flex-wrap`); the toggle wraps with the controls group.

**Accessibility notes**

- Native `button`, name `Dark theme`, state via `aria-pressed` (AC5); icon is `aria-hidden`.
- Focus ring `ring-2 ring-brand-400`; light `brand-400` proposal `#4c747a` keeps the ring visible on cream (AC4).
- Target 32 x 32 px minimum (NFR-3).
- State is shown by icon change and pressed style, not colour alone.

### Week view header with theme toggle (TIME-30)

```text
+------------------------------------------------------------------------------------------+
| My Day Timetable            [ < ][ 2026-12-06 ][ > ][ Today ]  [ Day | Week* ]  [ (moon) Dark theme ] |
+------------------------------------------------------------------------------------------+
| Week overview (GlassCard)                                                                |
| +----------+ +----------+ +----------+ +----------+ +----------+ +----------+ +---------+ |
| | Mon 30   | | Tue 1    | | Wed 2    | | Thu 3    | | Fri 4    | | Sat 5    | | Sun 6   | |
| |   3      | |   0      | |   5      | |   2      | |   1      | |   0      | | Today 4 | |
| +----------+ +----------+ +----------+ +----------+ +----------+ +----------+ +---------+ |
+------------------------------------------------------------------------------------------+
 Header is shared by day and week views (App.jsx:90-99), so the toggle and its state are identical.
```

| State | What the user sees |
| --- | --- |
| Default | Same toggle as the day view, in the same position; week cards use the active palette. |
| Empty | Not applicable: week with no entries shows zero counts as today, repainted in the active theme. |
| Loading | Not applicable: theme does not depend on the week data request; `WeekView` loading behaviour is unchanged. |
| Error | Not applicable: a week fetch error still uses `notifyError` and `AlertBanner`, rendered in the active theme. |
| Success | Toggle flips the theme without leaving the week view and without refetching data. |
| Disabled | Not applicable: the toggle is never disabled. |
| Reduced motion | Swap is immediate; no transition. |

**Interactions**

- Toggling in week view keeps `view === 'week'`; switching to the day view keeps the chosen theme (AC1).
- Clicking a day card still calls `goToDate`; theme is unaffected.

**Accessibility notes**

- Same name, state and focus ring as in the day view.
- `Today` marker text uses `text-brand-300`; light value proposal `#3a5a60` (TBD Q-10).

### First load before React mounts (TIME-30)

Applies to option A of Q-9 (proposal). Shows what is painted before the JavaScript bundle runs.

```text
Visit 1 (no stored value), OS = light, FOLLOW_OS proposal = true      Visit 2 (stored = 'dark')
+--------------------------------------------+                        +--------------------------------------------+
| <html data-theme="light">                  |                        | <html data-theme="dark">                   |
| page background #f6f3ec painted at once    |                        | page background #1c2127 painted at once    |
| (no dark frame before React)               |                        | (no light frame before React)              |
+--------------------------------------------+                        +--------------------------------------------+

Stored value 'blue' (tampered) -> ignored -> OS preference -> DEFAULT_THEME (TBD Q-1)
```

| State | What the user sees |
| --- | --- |
| Default | First paint already in the resolved theme: stored value, else OS preference (TBD Q-3), else `DEFAULT_THEME` (TBD Q-1). |
| Empty | No stored value: OS preference or default theme, no flash. |
| Loading | Empty page background in the resolved theme until React mounts; no spinner exists today and none is added. |
| Error | `localStorage` blocked or invalid value: OS preference or default theme; no message. |
| Success | React mounts and keeps the same theme read from `data-theme`; no repaint to a different theme. |
| Disabled | Not applicable: no control on this screen. |
| Reduced motion | Not applicable: nothing animates during first paint. |

**Interactions**

- None; the user does not act on this screen.

**Accessibility notes**

- Native controls get the correct `color-scheme` from the first paint (AC8).
- No flash protects users with light sensitivity from a bright frame in the dark theme (AC7).

### Print output (TIME-30)

Print behaviour proposal (TBD Q-5): always light, ink-friendly, in both themes.

```text
+--------------------------------------------------+
| My Day Timetable                                 |
| 2026-12-06                                       |
| Schedule                                         |
|  09:00-10:00  Work   Standup                     |
|  10:00-11:00  Study  Reading                     |
| Time by category                                 |
|  Work 1h   Study 1h                              |
+--------------------------------------------------+
 Hidden: header controls group (DateNav, ViewTabs, ThemeToggle), AlertBanner,
 BackgroundDecor, CursorGlow, forms (existing no-print).
 Text dark on white regardless of active theme (proposal).
```

| State | What the user sees |
| --- | --- |
| Default | Printed page without the toggle (AC10); colours per Q-5 (proposal: light palette in both themes). |
| Empty | Day with no entries prints the existing empty schedule text, without the toggle. |
| Loading | Not applicable: print uses the already rendered page. |
| Error | Not applicable: printing has no error state in the app. |
| Success | Printout readable: dark text on white background. |
| Disabled | Not applicable: no interactive control is printed. |
| Reduced motion | Not applicable: print media has no motion. |

**Interactions**

- Browser print (Ctrl+P); no app control is added.

**Accessibility notes**

- Category labels remain text + icon in print; colour is not the only cue.

## Traceability

| Story | AC | Screen |
| --- | --- | --- |
| TIME-30 | AC1 | Day view header with theme toggle; Week view header with theme toggle |
| TIME-30 | AC2 | Day view header with theme toggle |
| TIME-30 | AC3 | Day view header with theme toggle; Week view header with theme toggle |
| TIME-30 | AC4 | Day view header with theme toggle |
| TIME-30 | AC5 | Day view header with theme toggle |
| TIME-30 | AC6 | First load before React mounts |
| TIME-30 | AC7 | First load before React mounts |
| TIME-30 | AC8 | Day view header with theme toggle; First load before React mounts |
| TIME-30 | AC9 | Day view header with theme toggle; Week view header with theme toggle |
| TIME-30 | AC10 | Print output |

## Open questions

| ID | Question | Owner | Impact |
| --- | --- | --- | --- |
| Q-1 | Default theme: `dark` (proposal) or `light`? | Product owner (Ritik Gaur) | Default state of all screens. |
| Q-2 | Persist the choice in `localStorage` (proposal)? | Product owner | First load, visit 2. |
| Q-3 | Follow OS `prefers-color-scheme` on first visit (proposal: yes, no live following)? | Product owner | First load, visit 1. |
| Q-4 | Toggle look (icon plus `Dark theme` text, proposal, or icon only) and placement (after `ViewTabs`, proposal)? | Product owner / designer | Day and week header wireframes. |
| Q-5 | Print always light (proposal)? | Product owner | Print output. |
| Q-6 | `BackgroundDecor` and `CursorGlow` look in light (proposal: keep, glow `multiply`)? | Product owner / designer | Day and week view background. |
| Q-9 | Pre-paint script in `index.html` (option A, proposal) or `main.jsx` (option B)? | Designer / product owner | First load screen applies to option A only. |
| Q-10 | Light accent text values (oranges TBD, teal shades proposed)? | Product owner / designer | Chips, banners, `Today` marker. |
| Q-11 | `text-white` becomes charcoal in light (proposal)? | Product owner / designer | Headings, pressed toggle and tab text. |
