@TIME-27
Feature: Animated congratulations message
  As a user who finishes all of today's tasks
  I want the congratulations message to animate subtly
  So that completing my day feels rewarding without being distracting

  Background:
    Given today has two incomplete tasks "Task A" and "Task B"

  @AC1
  Scenario: Entrance animation plays once
    When I complete the last incomplete task
    Then the congratulations banner animates in once for 400-600 ms with an ease-out curve

  @AC2
  Scenario: Celebratory accents are finite
    When I complete the last incomplete task
    Then the icon plays a single pop animation
    And a single shimmer sweep plays and both are aria-hidden

  @AC3
  Scenario: Animation replays after undo and re-complete
    Given the congratulations banner was shown
    When I uncheck "Task B" and check it again
    Then the banner card is remounted and the entrance animation runs again

  @AC4
  Scenario: Error notice is unchanged
    When an error notice appears
    Then it has role alert, a plain fade-in, no shimmer and no congrats animation

  @AC4
  Scenario: Generic success notice is unchanged
    When a non-congrats success notice appears
    Then it uses the plain fade-in with no shimmer

  @AC5
  Scenario: Reduced motion shows a static banner
    Given the browser prefers reduced motion
    When I complete the last incomplete task
    Then the banner uses an opacity-only fade, has no shimmer and a static icon
    And the message is fully visible

  @AC5
  Scenario: Reduced motion toggled at runtime applies to the next display
    Given reduced motion is on and I dismissed the banner
    When I turn reduced motion off and re-complete the last task
    Then the full animation plays

  @AC6
  Scenario: Accessibility is preserved
    When the banner appears
    Then it has role "status" with the unchanged text
    And the dismiss button is labelled "Dismiss message" and operable by keyboard
    And the text colour is unchanged

  @AC7
  Scenario: Only compositor properties animate
    When the banner animates
    Then only opacity and transform are animated and no dependency was added

  @AC8
  Scenario: Dismiss during animation and print
    When I dismiss the banner while it animates
    Then it disappears with no console errors
    And the banner is hidden in print media

  @negative
  Scenario: No congratulations while a task remains incomplete
    When I complete only "Task A"
    Then no congratulations banner is shown

  @edge @m3
  Scenario: Reduced motion toggled while the banner is visible
    When the preference changes to reduce
    Then the banner switches to the opacity-only fade without movement

  @edge @m1
  Scenario: First insert of the live region
    Then the status wrapper is not present before the first notice
    # Screen reader announcement is a manual check
