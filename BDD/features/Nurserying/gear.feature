@TS_GEAR_MIX_10
Feature: FirstCry Baby Gear Scenarios

  @TC_GEAR_01 @Positive @Static
  Scenario: TC_GEAR_01 Baby Gear page loads with products
    Given the user opens the "gear" category page
    Then the category page should display products

  @TC_GEAR_02 @Positive @Parameterized
  Scenario Outline: TC_GEAR_02 Search valid Baby Gear products
    Given the user opens the "gear" category page
    When the user searches "<keyword>" in the category
    Then category search results should be displayed

    Examples:
      | keyword  |
      | stroller |
      | STROLLER |

  @TC_GEAR_03 @Negative
  Scenario: TC_GEAR_03 Invalid Baby Gear search keeps the page usable
    Given the user opens the "gear" category page
    When the user searches "@#$%^&*" in the category
    Then the category search box should remain usable
    And the category page should stay free of a crash or blank error screen


  @TC_GEAR_04 @DataDrivenJSON
  Scenario: Search gear inputs from JSON test data
    Given the user opens the "gear" category page
    When the user searches all keywords from the category JSON file "BDD/TestData/Nurserying/gear_keywords.json"
    Then all category JSON searches should return HTTP 200 with products

  @TC_GEAR_05 @DataDrivenCSV
  Scenario: Search gear inputs from CSV test data
    Given the user opens the "gear" category page
    When the user searches all rows from the category CSV file "BDD/TestData/Nurserying/gear_keywords.csv"
    Then all category CSV searches should match the expected result behavior
