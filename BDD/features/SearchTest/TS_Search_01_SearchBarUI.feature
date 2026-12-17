@TS_Search_01 @REQ_SRCH_01
Feature: FirstCry Search Bar UI and Availability Testing (TS_Search_01)
  As a shopper on FirstCry
  I want a visible, accessible, and responsive search bar
  So that I can start searching for baby and kids' products reliably

  Background:
    Given the user opens the FirstCry homepage

  @TC_SRCH_001 @positive
  Scenario: TC_SRCH_001 - Search input is displayed and enabled on homepage
    Then the search input should be visible and enabled

  @TC_SRCH_002 @positive
  Scenario: TC_SRCH_002 - Search placeholder or prompt text is present and readable
    Then the search input should display a readable prompt text

  @TC_SRCH_003 @positive
  Scenario: TC_SRCH_003 - Search icon is visible, aligned, and clickable
    Then the search icon should be visible and aligned beside the search input
    When the user clicks the search icon
    Then the page should remain stable without crashing

  @TC_SRCH_004 @TC_SRCH_005 @TC_SRCH_006 @parameterized
  Scenario Outline: TC_SRCH_004 to TC_SRCH_006 - Parameterized search input acceptance (<TestCaseID>)
    When the user enters "<InputText>" into the search bar
    Then the search input should safely contain "<ExpectedValue>" without UI crash or script execution

    Examples:
      | TestCaseID  | InputText                 | ExpectedValue             |
      | TC_SRCH_004 | baby                      | baby                      |
      | TC_SRCH_005 | 12345                     | 12345                     |
      | TC_SRCH_006 | @#$%                      | @#$%                      |
      | NEG_XSS_01  | <script>alert(1)</script> | <script>alert(1)</script> |

  @TC_SRCH_007 @positive @accessibility
  Scenario: TC_SRCH_007 - Search control is keyboard accessible
    When the user focuses the search input and types "baby" using the keyboard
    Then the search input should have focus and contain "baby"

  @TC_SRCH_008 @positive @responsive
  Scenario: TC_SRCH_008 - Search control remains usable at desktop viewport (1366x768)
    Given the browser viewport is set to 1366 by 768
    Then the search control should be visible and usable without clipping

  @TC_SRCH_009 @negative @responsive
  Scenario: TC_SRCH_009 - Search control presentation check at mobile viewport (390x844)
    Given the browser viewport is set to 390 by 844
    Then the search control should be visible and reachable in the mobile viewport

  @TC_SRCH_010 @static_review
  Scenario: TC_SRCH_010 - Static accessibility and attribute compliance review
    Then the search input attributes should match UI and accessibility requirements

  @data_driven @csv @json @excel
  Scenario: Data-Driven UI Input Verification from CSV, JSON, and Excel for TS_Search_01
    Then all TS_Search_01 test data rows from "csv", "json", and "excel" should be handled safely in the search input
