@TS_Search_04 @REQ_SRCH_04
Feature: FirstCry Invalid, Empty and Boundary Search Testing (TS_Search_04)
  As a shopper on FirstCry
  I want invalid, empty, or unusual inputs handled safely and clearly
  So that the application never crashes or executes unsafe input

  Background:
    Given the user opens the FirstCry homepage

  @TC_SRCH_031 @negative
  Scenario: TC_SRCH_031 - Application handles empty query input
    When the user submits an empty search query
    Then the empty search should not crash and the page remains usable

  @TC_SRCH_032 @negative
  Scenario: TC_SRCH_032 - Application handles whitespace-only query input
    When the user searches for "   " using Enter
    Then the invalid or boundary search should be handled safely without error

  @TC_SRCH_033 @negative
  Scenario: TC_SRCH_033 - Application handles no matching product input
    When the user searches for "nonexistent-product-xyz-987" using Enter
    Then no matching products should be shown and the page remains usable

  @TC_SRCH_034 @negative
  Scenario: TC_SRCH_034 - Application handles special-character query input
    When the user searches for "@#$%^&*" using Enter
    Then the invalid or boundary search should be handled safely without error

  @TC_SRCH_035 @negative
  Scenario: TC_SRCH_035 - Application handles numeric-only query input
    When the user searches for "1234567890" using Enter
    Then the invalid or boundary search should be handled safely without error

  @TC_SRCH_036 @boundary
  Scenario: TC_SRCH_036 - Application handles very long 300-character query input
    When the user submits a 300-character search query
    Then the invalid or boundary search should be handled safely without error

  @TC_SRCH_037 @boundary
  Scenario: TC_SRCH_037 - Application handles leading and trailing spaces
    When the user searches for "  diapers  " using Enter
    Then relevant search results should be displayed without application error

  @TC_SRCH_038 @security @negative
  Scenario: TC_SRCH_038 - Application handles HTML/script-like input safely
    When the user searches for "<script>alert(1)</script>" using Enter
    Then no script should execute and the page remains safe

  @TC_SRCH_039 @security @negative
  Scenario: TC_SRCH_039 - Application handles path-like traversal input safely
    When the user searches for "baby/../../" using Enter
    Then the invalid or boundary search should be handled safely without error

  @TC_SRCH_040 @boundary
  Scenario: TC_SRCH_040 - Application handles embedded tab character input
    When the user submits a search query containing a tab character
    Then the invalid or boundary search should be handled safely without error

  @data_driven @csv @json @excel
  Scenario: Data-Driven Invalid and Boundary Search from CSV, JSON, and Excel for TS_Search_04
    Then all TS_Search_04 negative and boundary rows from "csv", "json", and "excel" should be handled safely
