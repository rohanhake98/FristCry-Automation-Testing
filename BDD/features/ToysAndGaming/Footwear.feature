@TS_FOOTWEAR_01 @Footwear
Feature: FirstCry Footwear Category Browsing, Pincode, Filters and Sorting

  @Static
  Scenario: Verify Footwear heading, active Footwear chip, pincode input and sort combobox
    Given guest opens FirstCry Footwear page
    When guest inspects Footwear static page elements
    Then Footwear page displays heading containing "Clothes & Shoes" and active "Footwear" chip
    And Footwear pincode input and sort combobox are visible

  @DataDriven @CSV
  Scenario: Verify delivery pincode serviceability across Mumbai, Bengaluru and Pune from CSV
    Given guest opens FirstCry Footwear page
    When guest checks all delivery pincodes from Footwear CSV fixture
    Then each Footwear CSV pincode displays expected delivery banner without error

  @Negative
  Scenario: Verify all-zero and empty pincodes trigger inline error on Footwear page
    Given guest opens FirstCry Footwear page
    When guest submits invalid Footwear pincodes:
      | pincode | expectedError              |
      | 000000  | Please Enter Valid Pincode |
      | <empty> | Please Enter Valid Pincode |
    Then Footwear pincode box shows inline error without delivery banner

  @Boundary
  Scenario Outline: Verify 5-digit, 6-digit and 7-digit pincode boundaries on Footwear page
    Given guest opens FirstCry Footwear page
    When guest submits boundary pincode "<pincode>" on Footwear page
    Then Footwear pincode outcome is "<outcome>" with text "<expectedText>"

    Examples:
      | pincode | outcome  | expectedText               |
      | 40000   | rejected | Please Enter Valid Pincode |
      | 400001  | accepted | DELIVER TO PINCODE 400001  |
      | 4000012 | rejected | Please Enter Valid Pincode |

  @Parametric @Functional
  Scenario: Filter Footwear by Pine Kids and sort by Discount
    Given guest opens FirstCry Footwear page
    When guest filters Footwear by brand "Pine Kids" and sorts by "Discount"
    Then Footwear URL hash preserves brand "brand@" and sort "sort=HighestDiscount"
