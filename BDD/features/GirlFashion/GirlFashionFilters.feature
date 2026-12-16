@GirlFashion @TS_GF_03 @Filters
Feature: FirstCry Girl Fashion Catalog Filters
  As a guest user on FirstCry
  I want to filter Girl Fashion products by age, brand, discount, and category and verify incompatible or refreshed states
  So that the Girl Fashion catalog filtering behavior is verified

  @Parameterized @TC_GF_03_01
  Scenario Outline: TC_GF_03_01 Filter by age <age>
    Given the guest user opens the Girl Fashion catalog
    When the user selects age filter "<age>"
    Then the "age" filter "<age>" should be selected

    Examples:
      | age        |
      | 0-3 Months |
      | 3-6 Months |
      | 2-3 Years  |
      | 4-6 Years  |

  @Positive @TC_GF_03_02
  Scenario: TC_GF_03_02 Filter by Babyhug brand
    Given the guest user opens the Girl Fashion catalog
    When the user selects brand filter "Babyhug"
    Then the "brand" filter "Babyhug" should be selected

  @Positive @TC_GF_03_03
  Scenario: TC_GF_03_03 Filter by discount of 30 percent and above
    Given the guest user opens the Girl Fashion catalog
    When the user selects discount buckets "30%-40%" and "More than 40%"
    Then both discount buckets should be selected

  @Negative @TC_GF_03_04
  Scenario: TC_GF_03_04 Incompatible age and Lehenga Choli filters
    Given the guest user opens the Girl Fashion catalog
    When the user selects age filter "0-3 Months"
    And the user attempts subcategory filter "Lehenga Choli"
    Then the incompatible filter should be unavailable or show no results

  @Parameterized @TC_GF_03_05
  Scenario Outline: TC_GF_03_05 Select multiple ages <ageOne> and <ageTwo>
    Given the guest user opens the Girl Fashion catalog
    When the user selects age filters "<ageOne>" and "<ageTwo>"
    Then both age filters should remain selected

    Examples:
      | ageOne     | ageTwo     |
      | 0-3 Months | 3-4 Years  |
      | 4-6 Years  | 8-10 Years |

  @Boundary @TC_GF_03_06
  Scenario: TC_GF_03_06 Verify filters after refresh
    Given the guest user opens the Girl Fashion catalog
    When the user selects age filter "2-3 Years"
    And the user selects brand filter "Babyhug"
    And the user refreshes the catalog
    Then the page should retain its filters or reset cleanly
