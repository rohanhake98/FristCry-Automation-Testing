@TS_HEALTH_MIX_10
Feature: FirstCry Health and Safety Scenarios

  @TC_HEALTH_01 @Positive @Static
  Scenario: TC_HEALTH_01 Health page loads with products
    Given the user opens the "health" category page
    Then the category page should display products

  @TC_HEALTH_02 @Positive @Parameterized
  Scenario Outline: TC_HEALTH_02 Search valid Health products
    Given the user opens the "health" category page
    When the user searches "<keyword>" in the category
    Then category search results should be displayed

    Examples:
      | keyword     |
      | thermometer |
      | THERMOMETER |

  @TC_HEALTH_03 @Negative
  Scenario: TC_HEALTH_03 Invalid Health search keeps the page usable
    Given the user opens the "health" category page
    When the user searches "@#$%^&*" in the category
    Then the category search box should remain usable
    And the category page should stay free of a crash or blank error screen


  @TC_HEALTH_04 @DataDrivenJSON
  Scenario: Search health inputs from JSON test data
    Given the user opens the "health" category page
    When the user searches all keywords from the category JSON file "BDD/TestData/Nurserying/health_keywords.json"
    Then all category JSON searches should return HTTP 200 with products

  @TC_HEALTH_05 @DataDrivenCSV
  Scenario: Search health inputs from CSV test data
    Given the user opens the "health" category page
    When the user searches all rows from the category CSV file "BDD/TestData/Nurserying/health_keywords.csv"
    Then all category CSV searches should match the expected result behavior
