@TS_Search_03 @REQ_SRCH_03
Feature: FirstCry Search Suggestions and Navigation Testing (TS_Search_03)
  As a shopper on FirstCry
  I want useful autosuggestions and predictable navigation while searching
  So that I can reach matching products quickly

  Background:
    Given the user opens the FirstCry homepage

  @TC_SRCH_021 @positive
  Scenario: TC_SRCH_021 - Suggestions appear while typing a partial keyword
    When the user types partial keyword "baby di" into the search bar
    Then autosuggestions should appear in the suggestion list

  @TC_SRCH_022 @positive
  Scenario: TC_SRCH_022 - Suggestions relate to the typed keyword
    When the user types partial keyword "diaper" into the search bar
    Then displayed suggestions should be relevant to "diaper"

  @TC_SRCH_023 @positive
  Scenario: TC_SRCH_023 - A suggestion can be selected by mouse
    When the user types partial keyword "baby" into the search bar
    And the user clicks the first suggestion
    Then the browser should navigate to the corresponding results page

  @TC_SRCH_024 @positive
  Scenario: TC_SRCH_024 - A suggestion can be selected by keyboard
    When the user types partial keyword "baby" into the search bar
    And the user selects a suggestion using ArrowDown and Enter
    Then the browser should navigate to the corresponding results page

  @TC_SRCH_025 @positive
  Scenario: TC_SRCH_025 - Enter submits the typed search without selecting a suggestion
    When the user searches for "stroller" using Enter
    Then relevant search results should be displayed without application error

  @TC_SRCH_026 @positive
  Scenario: TC_SRCH_026 - Search icon submits the typed search
    When the user searches for "feeding bottle" using the search icon
    Then relevant search results should be displayed without application error

  @TC_SRCH_027 @positive
  Scenario: TC_SRCH_027 - Suggestions update when query changes
    When the user types partial keyword "baby" into the search bar
    And the user appends " clothes" to the search bar
    Then autosuggestions should refresh for the updated query

  @TC_SRCH_028 @positive
  Scenario: TC_SRCH_028 - Suggestions close when input is cleared or focus moves away
    When the user types partial keyword "baby" into the search bar
    And the user clears the search input and clicks outside
    Then the suggestion dropdown should close without obstructing the page

  @TC_SRCH_029 @negative
  Scenario: TC_SRCH_029 - No-match suggestion behavior is handled gracefully
    When the user types partial keyword "qzxv-no-match-987" into the search bar
    Then no matching product suggestions should appear and the UI remains stable

  @TC_SRCH_030 @positive
  Scenario: TC_SRCH_030 - Selected suggestion opens the correct result context
    When the user types partial keyword "diaper" into the search bar
    And the user clicks the first suggestion
    Then the destination page should correspond to the selected suggestion
