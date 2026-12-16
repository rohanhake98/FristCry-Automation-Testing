@TS_BabyNames_03
Feature: Browse Baby Names by Alphabet (TS_BabyNames_03)

  @TC_BN_14 @Static @Positive
  Scenario: TC_BN_14 Static Boy/A alphabet browse
    Given the user is on a FirstCry Baby Names alphabet page
    When the user browses "Boy" names starting with "A"
    Then the Boy/A names page displays a matching title and names

  @TC_BN_15 @Static @Positive
  Scenario: TC_BN_15 Static Girl/S alphabet browse
    Given the user is on a FirstCry Baby Names alphabet page
    When the user browses "Girl" names starting with "S"
    Then the Girl/S names page displays a matching title and names

  @TC_BN_16 @Parameterized @Positive
  Scenario: TC_BN_16 Browse Unisex names starting with multiple letters
    Given the user is on a FirstCry Baby Names alphabet page
    When the user browses these alphabet cases:
      | gender | letter |
      | Unisex | K      |
      | Unisex | R      |
      | Unisex | V      |
    Then each selected alphabet page displays matching names

  @TC_BN_17 @Negative @Boundary
  Scenario: TC_BN_17 Negative invalid alphabet boundary
    Given the user is on a FirstCry Baby Names alphabet page
    When the user opens an invalid numeric alphabet route
    Then the page remains in a usable guest state

  @TC_BN_18 @Positive @Integration
  Scenario: TC_BN_18 BDD Boy/A alphabet submission
    Given the user is on a FirstCry Baby Names alphabet page
    When the user browses "Boy" names starting with "A"
    Then the Boy/A names page displays a matching title and names

  @TC_BN_26 @Positive @Parameterized @DataDrivenExcel
  Scenario: TC_BN_26 Browse alphabet cases from Excel data
    Given the user is on a FirstCry Baby Names alphabet page
    When the user browses all alphabet cases from Excel file "BDD/TestData/Parenting/baby_names_finder_inputs.xlsx" sheet "AlphabetCases"
    Then all Excel alphabet cases should match their expected page
