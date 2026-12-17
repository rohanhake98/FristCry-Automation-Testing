@TS_Search_05 @REQ_SRCH_05
Feature: FirstCry Search Filters Testing (TS_Search_05)
  As a shopper on FirstCry
  I want to refine search results using available filters
  So that I can narrow down products by brand, price, and category

  Background:
    Given the user opens the FirstCry homepage

  @TC_SRCH_041 @positive
  Scenario: TC_SRCH_041 - Apply a brand filter to search results
    When the user searches for "diapers" using Enter
    And the user applies the brand filter "Pampers"
    Then filtered search results should remain displayed

  @TC_SRCH_042 @positive
  Scenario: TC_SRCH_042 - Apply a price range filter
    When the user searches for "stroller" using Enter
    And the user applies the price filter "2000 to 3000"
    Then filtered search results should remain displayed

  @TC_SRCH_043 @positive
  Scenario: TC_SRCH_043 - Apply a category or type filter
    When the user searches for "diapers" using Enter
    And the user applies the type filter "Pant Style"
    Then filtered search results should remain displayed

  @TC_SRCH_044 @positive
  Scenario: TC_SRCH_044 - Apply two filters together
    When the user searches for "diapers" using Enter
    And the user applies the brand filter "Pampers"
    And the user applies the price filter "500 to 1000"
    Then filtered search results should remain displayed

  @TC_SRCH_045 @positive
  Scenario: TC_SRCH_045 - Remove one applied filter
    When the user searches for "diapers" using Enter
    And the user applies the brand filter "Pampers"
    And the user applies the price filter "500 to 1000"
    And the user toggles off the brand filter "Pampers"
    Then filtered search results should remain displayed

  @TC_SRCH_046 @positive
  Scenario: TC_SRCH_046 - Clear all filters
    When the user searches for "diapers" using Enter
    And the user applies the brand filter "Pampers"
    And the user clicks Clear All filters
    Then the unfiltered search results should return

  @TC_SRCH_047 @negative
  Scenario: TC_SRCH_047 - Verify restrictive or zero-result filter state remains stable
    When the user searches for "stroller" using Enter
    And the user applies the price filter "0 to 250"
    Then the page layout should remain stable even with zero or few results

  @TC_SRCH_048 @positive
  Scenario: TC_SRCH_048 - Verify filter state after page refresh
    When the user searches for "diapers" using Enter
    And the user applies the brand filter "Pampers"
    And the user refreshes the results page
    Then filtered search results should remain displayed

  @TC_SRCH_049 @positive
  Scenario: TC_SRCH_049 - Verify filter counts and displayed products are consistent
    When the user searches for "diapers" using Enter
    And the user applies the brand filter "Pampers"
    Then displayed products should be consistent with the active results state

  @TC_SRCH_050 @data_driven @csv @json @excel
  Scenario: TC_SRCH_050 - Execute filter combinations from CSV, JSON, and Excel data tables
    Then all TS_Search_05 filter combinations from data files should execute cleanly
