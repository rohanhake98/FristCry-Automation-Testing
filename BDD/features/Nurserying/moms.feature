@TS_MOMS_MIX_10
Feature: FirstCry Moms and Maternity Scenarios

  @TC_MOMS_01 @Positive @Static
  Scenario: TC_MOMS_01 Moms page loads with products
    Given the user opens the "moms" category page
    Then the category page should display products

  @TC_MOMS_02 @Positive @Parameterized
  Scenario Outline: TC_MOMS_02 Search valid Moms products
    Given the user opens the "moms" category page
    When the user searches "<keyword>" in the category
    Then category search results should be displayed

    Examples:
      | keyword         |
      | maternity dress |
      | MATERNITY DRESS |

  @TC_MOMS_03 @Negative
  Scenario: TC_MOMS_03 Invalid Moms search keeps the page usable
    Given the user opens the "moms" category page
    When the user searches "@#$%^&*" in the category
    Then the category search box should remain usable
    And the category page should stay free of a crash or blank error screen


  @TC_MOMS_04 @DataDrivenJSON
  Scenario: Search moms inputs from JSON test data
    Given the user opens the "moms" category page
    When the user searches all keywords from the category JSON file "BDD/TestData/Nurserying/moms_keywords.json"
    Then all category JSON searches should return HTTP 200 with products

  @TC_MOMS_05 @DataDrivenCSV
  Scenario: Search moms inputs from CSV test data
    Given the user opens the "moms" category page
    When the user searches all rows from the category CSV file "BDD/TestData/Nurserying/moms_keywords.csv"
    Then all category CSV searches should match the expected result behavior
