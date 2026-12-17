@TS_NURSERY_MIX_10
Feature: FirstCry Nursery Scenarios

  @TC_NURSERY_01 @Positive @Static
  Scenario: TC_NURSERY_01 Nursery page loads with products
    Given the user opens the FirstCry Nursery listing page
    Then the Nursery listing page should load with products

  @TC_NURSERY_02 @Positive @Parameterized
  Scenario Outline: TC_NURSERY_02 Search valid Nursery products
    Given the user opens the FirstCry Nursery listing page
    When the user searches "<keyword>" in the Nursery category
    Then relevant Nursery products should be displayed

    Examples:
      | keyword      |
      | baby cradle  |
      | BABY BEDDING |

  @TC_NURSERY_03 @Positive @DataTable
  Scenario: TC_NURSERY_03 Search multiple Nursery keywords
    Given the user opens the FirstCry Nursery listing page
    When the user searches Nursery DataTable keywords
      | keyword     |
      | baby cradle |
      | bedding     |
    Then all Nursery DataTable searches should return products

  @TC_NURSERY_04 @Negative
  Scenario: TC_NURSERY_04 Invalid Nursery search keeps the page usable
    Given the user opens the FirstCry Nursery listing page
    When the user searches for "@#$%^&*" in the Nursery listing
    Then the Nursery page should remain usable after search
    And the Nursery page should stay free of a crash or blank error screen


  @TC_NURSERY_04 @DataDrivenJSON
  Scenario: Search nursery inputs from JSON test data
    Given the user opens the "nursery" category page
    When the user searches all keywords from the category JSON file "BDD/TestData/Nurserying/nursery_keywords.json"
    Then all category JSON searches should return HTTP 200 with products

  @TC_NURSERY_05 @DataDrivenCSV
  Scenario: Search nursery inputs from CSV test data
    Given the user opens the "nursery" category page
    When the user searches all rows from the category CSV file "BDD/TestData/Nurserying/nursery_keywords.csv"
    Then all category CSV searches should match the expected result behavior
