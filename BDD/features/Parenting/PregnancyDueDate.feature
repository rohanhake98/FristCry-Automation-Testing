@TS_Parenting_03
Feature: Pregnancy Due Date Calculator (TS_Parenting_03)

  @TC_PG_07 @Static @Positive
  Scenario: TC_PG_07 Static LMP/cycle 28 due-date calculation
    Given the user is on the Pregnancy Due Date Calculator
    When the user opens an LMP result for "2026-06-01" and cycle "28"
    Then the due-date page displays the estimated result

  @TC_PG_08 @TC_PG_09 @Parameterized @Positive
  Scenario: TC_PG_08 and TC_PG_09 Calculate due dates for different cycle lengths
    Given the user is on the Pregnancy Due Date Calculator
    When the user opens these LMP and cycle cases:
      | caseId   | date       | cycle |
      | TC_PG_08 | 2026-06-01 | 21    |
      | TC_PG_09 | 2026-06-01 | 35    |
    Then each due-date case displays the estimated result

  @TC_PG_10 @Negative @Boundary
  Scenario: TC_PG_10 Negative future date boundary
    Given the user is on the Pregnancy Due Date Calculator
    When the user submits period date "2027-12-01" and cycle "28"
    Then the calculator remains usable without producing an invalid result

  @TC_PG_11 @Negative @Boundary
  Scenario: TC_PG_11 Boundary blank and stale date validation
    Given the user is on the Pregnancy Due Date Calculator
    When the user submits these period-date cases:
      | inputType | date       | cycle | expectedBehavior     |
      | blank     |            |       | first-day-validation |
      | stale     | 2020-01-01 | 28    | usable-calculator    |
    Then each period-date case should match its expected behavior

  @TC_PG_12 @Positive @Parameterized @DataDrivenExcel
  Scenario: TC_PG_12 Calculate due dates from Excel data
    Given the user is on the Pregnancy Due Date Calculator
    When the user calculates all due-date cases from Excel file "BDD/TestData/Parenting/baby_names_finder_inputs.xlsx" sheet "DueDateCases"
    Then all Excel due-date cases should match their expected result
