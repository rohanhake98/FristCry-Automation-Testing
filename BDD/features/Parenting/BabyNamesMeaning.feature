@TS_BabyNames_04
Feature: Meaning and Category Search (TS_BabyNames_04)

  @TC_BN_19 @Static @Positive
  Scenario: TC_BN_19 Static love meaning search
    Given the user is on the FirstCry Baby Names Meaning page
    When the user opens the love meaning category
    Then meaning names are displayed without an application error

  @TC_BN_20 @Static @DeliberateFail
  Scenario: TC_BN_20 Positive Theme category browse
    Given the user is on the FirstCry Baby Names Meaning page
    When the user opens the Theme category
    Then theme names are displayed without an application error

  @TC_BN_21 @Parameterized @Positive
  Scenario: TC_BN_21 Browse names for multiple meanings
    Given the user is on the FirstCry Baby Names Meaning page
    When the user opens these meaning categories:
      | meaning |
      | sun     |
      | light   |
      | peace   |
    Then all selected meaning categories display names without an application error

  @TC_BN_22 @Negative @Boundary
  Scenario: TC_BN_22 Negative unmatched meaning boundary
    Given the user is on the FirstCry Baby Names Meaning page
    When the user opens an unmatched meaning
    Then the meaning page remains in a usable guest state

  @TC_BN_23 @Negative @Boundary
  Scenario: TC_BN_23 Negative special-character meaning boundary
    Given the user is on the FirstCry Baby Names Meaning page
    When the user opens a special-character meaning
    Then the meaning page remains in a usable guest state

  @TC_BN_27 @Positive @Parameterized @DataDrivenExcel
  Scenario: TC_BN_27 Browse meaning cases from Excel data
    Given the user is on the FirstCry Baby Names Meaning page
    When the user browses all meaning cases from Excel file "BDD/TestData/Parenting/baby_names_finder_inputs.xlsx" sheet "MeaningCases"
    Then all Excel meaning cases should match their expected page
