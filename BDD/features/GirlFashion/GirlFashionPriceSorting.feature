@GirlFashion @TS_GF_04 @PriceSort
Feature: FirstCry Girl Fashion Price Buckets and Sorting
  As a guest user on FirstCry
  I want to filter Girl Fashion products by price buckets, clear filters while retaining Girl context, and sort catalog results
  So that Girl Fashion price and sorting behavior is verified

  @Positive @TC_GF_04_01
  Scenario: TC_GF_04_01 Filter by price from Rs. 250 to 500
    Given the guest user opens the Girl Fashion catalog
    When the user selects price filter "250 to 500"
    Then all displayed product prices should be between 250 and 500 rupees

  @Integration @TC_GF_04_02
  Scenario: TC_GF_04_02 Combine price and age filters
    Given the guest user opens the Girl Fashion catalog
    When the user selects price filter "250 to 500"
    And the user selects age filter "2-3 Years"
    Then the price and age filters should both be selected

  @Boundary @TC_GF_04_03
  Scenario: TC_GF_04_03 Filter Party Wear by Rs. 0 to 250
    Given the guest user opens the Girl Fashion catalog
    When the user selects price filter "0 to 250"
    And the user selects category filter "Party Wear"
    Then the catalog should show a valid empty or filtered result state

  @Boundary @TC_GF_04_04
  Scenario: TC_GF_04_04 Clear all filters and retain Girl category
    Given the guest user opens the Girl Fashion catalog
    When the user selects age filter "2-3 Years"
    And the user selects price filter "250 to 500"
    And the user selects brand filter "Babyhug"
    And the user clears all filters
    Then all filters should be removed and Girl category should remain selected

  @Parameterized @TC_GF_04_05
  Scenario Outline: TC_GF_04_05 Sort catalog by <sort>
    Given the guest user opens the Girl Fashion catalog
    When the user sorts products by "<sort>"
    Then the "<sort>" sorting option should be active

    Examples:
      | sort         |
      | New Arrivals |
      | Best Seller  |
      | Discount     |
      | Price        |
      | Name         |

  @Integration @TC_GF_04_06
  Scenario: TC_GF_04_06 Keep Discount sorting with age filter
    Given the guest user opens the Girl Fashion catalog
    When the user sorts products by "Discount"
    And the user selects age filter "2-3 Years"
    Then Discount sorting should remain active
