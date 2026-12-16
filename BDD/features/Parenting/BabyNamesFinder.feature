@TS_BabyNames_02
Feature: Baby Names Finder (TS_BabyNames_02)

  @TC_BN_08 @Static @Positive
  Scenario: TC_BN_08 Static Boy/Hindu finder categories
    Given the user is on the FirstCry Baby Names Finder page
    When the user opens the "Boy" gender category
    And the user opens the "Hindu" religion category
    Then the category result page displays names without a server error

  @TC_BN_09 @TC_BN_10 @TC_BN_11 @Parameterized @Positive
  Scenario: TC_BN_09 to TC_BN_11 Browse names by gender and religion
    Given the user is on the FirstCry Baby Names Finder page
    When the user browses these finder category cases:
      | caseId   | gender | religion     |
      | TC_BN_09 | Girl   | Muslim       |
      | TC_BN_10 | Boy    | Christianity |
      | TC_BN_11 | Girl   | Sikh         |
    Then each finder category case displays names without a server error

  @TC_BN_12 @Negative @Boundary
  Scenario: TC_BN_12 Negative no-match Rashi/More Filters boundary
    Given the user is on the FirstCry Baby Names Finder page
    When the user opens the Rashi category
    And the user opens the Finder category page
    Then the pages display a usable guest state

  @TC_BN_13 @Positive @Integration
  Scenario: TC_BN_13 BDD Finder category submission
    Given the user is on the FirstCry Baby Names Finder page
    When the user opens the "Girl" gender category
    Then the category result page displays names without a server error

  @TC_BN_24 @Positive @DataDrivenExcel
  Scenario: TC_BN_24 Search all Finder cases from Excel data
    Given the user is on the FirstCry Baby Names Finder page
    When the user browses all Finder cases from Excel file "BDD/TestData/Parenting/baby_names_finder_inputs.xlsx" sheet "FinderCases"
    Then all Excel Finder cases should match their expected behavior
