@TS_BOUTIQUES_MIX_10
Feature: FirstCry Boutiques Scenarios

  @TC_BOUTIQUES_01 @Positive @Static
  Scenario: TC_BOUTIQUES_01 Boutiques page loads with running boutiques
    Given the user opens the FirstCry Boutiques page
    Then the Boutiques page should load with running boutiques

  @TC_BOUTIQUES_02 @Positive @Parameterized
  Scenario Outline: TC_BOUTIQUES_02 Search Boutiques products
    Given the user opens the FirstCry Boutiques page
    When the user searches for "<keyword>" from Boutiques
    Then relevant boutique products should be displayed

    Examples:
      | keyword |
      | frock   |

  @TC_BOUTIQUES_03 @Negative
  Scenario: TC_BOUTIQUES_03 Invalid Boutiques search keeps the page usable
    Given the user opens the FirstCry Boutiques page
    When the user searches for "@#$%^&*" from Boutiques
    Then the Boutiques search box should remain usable
    And the Boutiques page should stay free of a crash or blank error screen

  @TC_BOUTIQUES_04 @DataDrivenJSON
  Scenario: Search boutique inputs from JSON test data
    Given the user opens the FirstCry Boutiques page
    When the user searches all keywords from the category JSON file "BDD/TestData/Nurserying/boutiques_keywords.json"
    Then all category JSON searches should return HTTP 200 with products

  @TC_BOUTIQUES_05 @DataDrivenCSV
  Scenario: Search boutique inputs from CSV test data
    Given the user opens the FirstCry Boutiques page
    When the user searches all rows from the category CSV file "BDD/TestData/Nurserying/boutiques_keywords.csv"
    Then all category CSV searches should match the expected result behavior
