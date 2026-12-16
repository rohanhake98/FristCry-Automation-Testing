@TS_FRANCHISEE_01 @Franchisee
Feature: FirstCry Become a Franchisee Enquiry Form, Validations and Conditional Dropdowns

  @Static
  Scenario: Verify Franchisee heading, benefits, disabled State/City and +91 prefix
    Given guest opens FirstCry Become a Franchisee page
    When guest inspects Franchisee static heading, benefits and form defaults
    Then Franchisee page displays "Franchisee", disabled State and City, and "+91" prefix

  @DataDriven @CSV
  Scenario: Verify invalid email, mobile and pincode rows from CSV trigger inline errors
    Given guest opens FirstCry Become a Franchisee page
    When guest tests all invalid email, mobile and pincode rows from Franchisee CSV
    Then each Franchisee CSV row triggers exact email, mobile and pincode errors

  @Negative
  Scenario: Verify empty submission via Enter key displays all mandatory field errors
    Given guest opens FirstCry Become a Franchisee page
    When guest triggers empty Franchisee form submission via Enter key
    Then Franchisee form displays all mandatory field error messages

  @Boundary
  Scenario: Verify 6-digit pincode and 10-digit mobile maxlength truncation and [6-9] check
    Given guest opens FirstCry Become a Franchisee page
    When guest enters over-length pincode "12345678" and mobile "123456789012" on Franchisee form
    Then Franchisee truncates pincode to "123456", mobile to "1234567890" and rejects non-6-9 start

  @Parametric @Functional
  Scenario: Verify conditional Enquiry/Store/Capital dropdowns and Reset button behavior
    Given guest opens FirstCry Become a Franchisee page
    When guest switches conditional Franchisee enquiry and store dropdowns then clicks Reset
    Then Franchisee adapts Capital options for Firstcry vs Babyhug and Reset clears form
