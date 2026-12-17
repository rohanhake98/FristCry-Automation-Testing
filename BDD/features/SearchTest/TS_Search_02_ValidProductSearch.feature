@TS_Search_02 @REQ_SRCH_02
Feature: FirstCry Valid Product Search Testing (TS_Search_02)
  As a shopper on FirstCry
  I want relevant results for valid product, brand, and category keywords
  So that I can quickly find products to buy

  Background:
    Given the user opens the FirstCry homepage

  @TC_SRCH_011 @TC_SRCH_012 @TC_SRCH_013 @TC_SRCH_014 @TC_SRCH_015 @TC_SRCH_016 @TC_SRCH_017 @TC_SRCH_018 @TC_SRCH_019 @TC_SRCH_020 @positive @parameterized
  Scenario Outline: <TestCaseID> - Valid product search returns relevant results for "<SearchTerm>"
    When the user searches for "<SearchTerm>" using Enter
    Then relevant search results should be displayed without application error

    Examples:
      | TestCaseID  | SearchTerm         |
      | TC_SRCH_011 | baby diapers       |
      | TC_SRCH_012 | Pampers            |
      | TC_SRCH_013 | baby clothing      |
      | TC_SRCH_014 | feeding bottle     |
      | TC_SRCH_015 | toys               |
      | TC_SRCH_016 | Johnson's baby     |
      | TC_SRCH_017 | newborn essentials |
      | TC_SRCH_018 | cotton frock       |
      | TC_SRCH_019 | stroller           |
      | TC_SRCH_020 | baby skincare      |

  @data_driven @csv @json @excel
  Scenario: Data-Driven Valid Product Search from CSV, JSON, and Excel for TS_Search_02
    Then all TS_Search_02 valid search terms from "csv", "json", and "excel" should return valid results
