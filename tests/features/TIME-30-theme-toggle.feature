@TIME-30
Feature: Theme toggle (dark and light)
  As a timetable user
  I want a toggle button in the header that switches the app theme
  So that I can use the theme I prefer

  Background:
    Given the timetable app is open on today's day view
    And the operating system prefers the dark colour scheme

  @AC1
  Scenario: TC-1 Toggle is visible in day and week view
    Then I see a button named "Dark theme" in the header
    When I open the "Week" view
    Then I still see the button named "Dark theme"

  @AC2
  Scenario: TC-2 Click switches the theme without reloading
    Given the page body background is "rgb(28, 33, 39)"
    When I click "Dark theme"
    Then the html attribute data-theme is "light"
    And the page body background is "rgb(246, 243, 236)"
    And the page was not reloaded

  @AC3
  Scenario: TC-3 Second click switches back
    When I click "Dark theme" twice
    Then the html attribute data-theme is "dark"

  @AC4
  Scenario: TC-4 Enter and Space toggle and a focus ring is shown
    When I Tab to "Dark theme"
    Then the focus ring is visible
    When I press Enter
    Then the theme is "light"
    When I press Space
    Then the theme is "dark"

  @AC5
  Scenario: TC-5 aria-pressed matches the active theme
    Then "Dark theme" has aria-pressed "true"
    When I click "Dark theme"
    Then "Dark theme" has aria-pressed "false"

  @AC6
  Scenario: TC-6 Chosen theme survives a reload
    When I click "Dark theme"
    And I reload the page
    Then the theme is "light"
    And localStorage "timetable-theme" is "light"

  @AC6
  Scenario: TC-7 Nothing is stored until the user clicks
    Given the operating system prefers the light colour scheme
    When I open the app for the first time
    Then the theme is "light"
    And localStorage "timetable-theme" is empty

  @AC6
  Scenario: TC-8 Toggle still works when storage is unavailable
    Given localStorage setItem throws
    When I click "Dark theme"
    Then the theme is "light"
    And no error banner is shown
    When I reload the page
    Then the theme is "dark"

  @AC7
  Scenario: TC-9 First visit follows the OS light preference
    Given the operating system prefers the light colour scheme
    When I open the app for the first time
    Then the theme is "light"

  @AC7
  Scenario: TC-10 First visit without OS preference uses dark
    Given the operating system has no colour scheme preference
    When I open the app for the first time
    Then the theme is "dark"

  @AC7
  Scenario: TC-11 Stored value beats the OS preference
    Given the operating system prefers the dark colour scheme
    And localStorage "timetable-theme" is "light"
    When I open the app
    Then the theme is "light"

  @AC7
  Scenario: TC-12 Tampered stored value is ignored
    Given the operating system prefers the light colour scheme
    And localStorage "timetable-theme" is "blue"
    When I open the app
    Then the theme is "light"

  @AC7
  Scenario: TC-13 Theme is painted before JavaScript runs
    Given the operating system prefers the light colour scheme
    And all script files are blocked
    When I open the app
    Then the html attribute data-theme is "light"
    And the page body background is "rgb(246, 243, 236)"

  @AC8
  Scenario Outline: TC-14 Native controls follow the theme
    Given the theme is "<theme>"
    Then the date, time and select controls use colour-scheme "<theme>"

    Examples:
      | theme |
      | dark  |
      | light |

  @AC8
  Scenario Outline: TC-15 Body and control text meets 4.5:1
    Given the theme is "<theme>"
    Then the heading, entry title, entry time and form label have contrast of at least 4.5:1

    Examples:
      | theme |
      | dark  |
      | light |

  @AC8
  Scenario: TC-16 Work chip text meets 4.5:1 in the light theme
    Given today has a "Work" entry "Plan sprint"
    And the theme is "light"
    Then the "Work" chip text has contrast of at least 4.5:1

  @AC8
  Scenario: TC-17 Other category chips meet 4.5:1 in both themes
    Given today has entries of each category
    Then the Study, Health, Personal, Break and General chips have contrast of at least 4.5:1 in dark and light

  @AC8
  Scenario: TC-18 Day Planner eyebrow meets 4.5:1 in the light theme
    Given the theme is "light"
    Then the "Day Planner" label has contrast of at least 4.5:1

  @AC8
  Scenario Outline: TC-19 Toggle label meets 4.5:1
    Given the theme is "<theme>"
    Then the "Dark theme" button text has contrast of at least 4.5:1

    Examples:
      | theme |
      | dark  |
      | light |

  @AC9
  Scenario: TC-20 No colour transition runs under reduced motion
    Given the browser prefers reduced motion
    When I click "Dark theme"
    Then no CSS transition starts during the switch

  @AC10
  Scenario Outline: TC-21 Toggle is hidden in print
    Given the theme is "<theme>"
    When the page is printed
    Then "Dark theme" is not visible

    Examples:
      | theme |
      | dark  |
      | light |

  @AC10
  Scenario Outline: TC-22 Print is light in both themes
    Given the theme is "<theme>"
    When the page is printed
    Then the text is black on a white background and the colour scheme is "light"

    Examples:
      | theme |
      | dark  |
      | light |
