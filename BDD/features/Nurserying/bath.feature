@TS_BATH_MIX_10
Feature: FirstCry Bath and Skin Care Scenarios

  @TC_BATH_01 @Positive @Static
  Scenario: TC_BATH_01 Bath page loads with products
    Given the user opens the "bath" category page
    Then the category page should display products

  @TC_BATH_02 @Positive @Parameterized
  Scenario Outline: TC_BATH_02 Search valid Bath products
    Given the user opens the "bath" category page
    When the user searches "<keyword>" in the category
    Then category search results should be displayed

    Examples:
      | keyword      |
      | baby shampoo |
      | BABY SHAMPOO |

  @TC_BATH_03 @Negative
  Scenario: TC_BATH_03 Invalid Bath search keeps the page usable
    Given the user opens the "bath" category page
    When the user searches "@#$%^&*" in the category
    Then the category search box should remain usable
    And the category page should stay free of a crash or blank error screen


  @TC_BATH_04 @DataDrivenJSON
  Scenario: Search bath inputs from JSON test data
    Given the user opens the "bath" category page
    When the user searches all keywords from the category JSON file "BDD/TestData/Nurserying/bath_keywords.json"
    Then all category JSON searches should return HTTP 200 with products

  @TC_BATH_05 @DataDrivenCSV
  Scenario: Search bath inputs from CSV test data
    Given the user opens the "bath" category page
    When the user searches all rows from the category CSV file "BDD/TestData/Nurserying/bath_keywords.csv"
    Then all category CSV searches should match the expected result behavior
