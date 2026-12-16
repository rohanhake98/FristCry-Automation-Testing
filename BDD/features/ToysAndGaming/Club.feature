@TS_CLUB_01 @Club
Feature: FirstCry Club Membership Plans, Savings Calculator, Coupon and FAQs

  @Static
  Scenario: Verify Club plan prices (259, 511, 942), 9 benefits and 32 brand offers
    Given guest opens FirstCry Club membership page
    When guest inspects FirstCry Club static plans and benefits
    Then Club page displays plan prices "259", "511", "942" with 9 benefits and 32 brand offers

  @DataDriven @CSV
  Scenario: Verify Club savings slider updates 3M, 6M and 12M savings across CSV spend values
    Given guest opens FirstCry Club membership page
    When guest tests Club savings slider across all rows in Club CSV fixture
    Then Club savings outputs match expected 3M, 6M and 12M values for every CSV row

  @Negative
  Scenario: Verify clicking APPLY with empty coupon input triggers inline error
    Given guest opens FirstCry Club membership page
    When guest clicks APPLY on Club coupon box with empty input
    Then Club coupon box shows "Apply Coupon code" error with border highlight

  @Boundary
  Scenario: Verify savings slider clamps to [1000, 9000] and carousel prev arrow is disabled initially
    Given guest opens FirstCry Club membership page
    When guest checks Club savings slider limits and carousel prev control
    Then Club slider clamps between "1000" and "9000" and carousel prev arrow is disabled

  @Parametric @Functional
  Scenario: Verify 3M, 6M and 12M plan SKUs and Club FAQs accordion navigation
    Given guest opens FirstCry Club membership page
    When guest inspects all 3 Club plan SKUs and opens Club FAQs
    Then Club plan SKUs are distinct and Club FAQs accordion loads with 7+ topics
