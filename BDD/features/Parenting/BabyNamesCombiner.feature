@TS_BabyNames_01
Feature: Baby Name Combiner (TS_BabyNames_01)

  @TC_BN_01 @Positive @Static
  Scenario: TC_BN_01 Static positive combiner submission
    Given the user is on the FirstCry Baby Name Combiner page
    When the user enters parent names "Rahul" and "Priya" and selects gender "Boy"
    And the user clicks GENERATE NAMES
    Then combined baby names or a valid result page is displayed without error

  @TC_BN_02 @TC_BN_03 @TC_BN_04 @Positive @Parameterized
  Scenario: TC_BN_02 to TC_BN_04 Generate combined names for each gender
    Given the user is on the FirstCry Baby Name Combiner page
    When the user submits these parent-name and gender cases:
      | caseId   | parent1 | parent2 | gender | expectedGender |
      | TC_BN_02 | Amit    | Neha    | Girl   | girl           |
      | TC_BN_03 | Rohan   | Sneha   | Both   | unisex         |
      | TC_BN_04 | Vikram  | Anjali  | Boy    | boy            |
    Then each parent-name and gender case should match its generated URL

  @TC_BN_05 @Negative @Boundary @DeliberateFail
  Scenario: TC_BN_05 Negative blank parent names validation
    Given the user is on the FirstCry Baby Name Combiner page
    When the user enters parent names "" and "" and selects gender ""
    And the user clicks GENERATE NAMES
    Then a validation message matching "WrongValidationMessageXYZ" is displayed

  @TC_BN_06 @Boundary
  Scenario: TC_BN_06 Boundary numeric, special-character, and single-character inputs
    Given the user is on the FirstCry Baby Name Combiner page
    When the user submits these boundary parent-name inputs:
      | parent1 | parent2 | expectedBehavior       |
      | 12345   | 67890   | numeric-result         |
      | @#$%    | ^&*()   | enter-both-validation  |
      | a       | b       | single-character-result |
    Then each boundary input should match its expected behavior

  @TC_BN_07 @Positive @Integration
  Scenario: TC_BN_07 BDD combined-name submission
    Given the user is on the FirstCry Baby Name Combiner page
    When the user enters parent names "Rahul" and "Priya" and selects gender "Boy"
    And the user clicks GENERATE NAMES
    Then combined baby names or a valid result page is displayed without error

  @TC_BN_25 @Positive @Parameterized @DataDrivenExcel
  Scenario: TC_BN_25 Validate combiner inputs from Excel data
    Given the user is on the FirstCry Baby Name Combiner page
    When the user submits all combiner cases from Excel file "BDD/TestData/Parenting/baby_names_finder_inputs.xlsx" sheet "CombinerCases"
    Then all Excel combiner cases should match their expected URL and result
