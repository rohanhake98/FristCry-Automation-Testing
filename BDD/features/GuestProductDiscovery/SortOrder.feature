@TS_SORT_ORDER
Feature: FirstCry Bath Sorting Accuracy Scenarios

  @TC_SORT_04_01 @Positive
  Scenario: TC_SORT_04_01 Sort products by Price Low To High in ascending order
    Given I am on the FirstCry Bath listing page
    When I select "Price: Low To High" from the Sort by dropdown
    Then the URL hash should contain "sort=PriceLowToHigh" and the top 5 prices should be ascending

  @TC_SORT_04_02 @Positive
  Scenario: TC_SORT_04_02 Toggle Price sort to High To Low in descending order
    Given I am on the FirstCry Bath listing page
    And I select "Price: Low To High" from the Sort by dropdown
    When I select "Price: High To Low" from the Sort by dropdown
    Then the URL hash should contain "sort=PriceHighToLow" and the top 5 prices should be descending

  @TC_SORT_04_03 @Negative
  Scenario: TC_SORT_04_03 Opening the Bath page with an invalid sort option in the web address still works
    When I open the Bath listing page with an invalid sort option in the web address
    Then the page should load normally and display products without errors

  @TC_SORT_04_04 @Boundary
  Scenario: TC_SORT_04_04 Price sorting works accurately on a 3-item filtered set
    Given I am on the FirstCry Bath listing page
    When I apply sidebar filters "Babyhug" and "Upto 10%"
    Then the 3 filtered products should sort cleanly in both ascending and descending price order

  @TC_SORT_04_05 @Static
  Scenario: TC_SORT_04_05 Verify default Sort by label and all 6 static dropdown options
    Given I am on the FirstCry Bath listing page
    Then the Sort by dropdown should show all 6 expected static options

  @TC_SORT_04_06 @Parameterized
  Scenario Outline: TC_SORT_04_06 Apply each Sort By option
    Given I am on the FirstCry Bath listing page
    When I select "<sort_label>" from the Sort by dropdown
    Then the URL hash contains "sort=<hash_param>" and at least 1 product card is displayed

    Examples:
      | sort_label         | hash_param      |
      | Price: Low To High | PriceLowToHigh  |
      | Price: High To Low | PriceHighToLow  |
      | Discount           | HighestDiscount |
      | New Arrivals       | NewArrivals     |
      | Top Rated          | Rating          |

  @TC_SORT_04_07 @DataDrivenJSON
  Scenario: TC_SORT_04_07 Verify numerical sort rules from JSON fixture
    Given I am on the FirstCry Bath listing page
    When I run all sort modes from JSON file "BDD/TestData/GuestProductDiscovery/sort_modes.json"
    Then every JSON sort mode should match its expected numerical order without errors

  @TC_SORT_04_08 @DataDrivenCSV
  Scenario: TC_SORT_04_08 Verify sort order stays intact with sidebar filters from CSV
    When I run all sort and filter rows from CSV file "BDD/TestData/GuestProductDiscovery/sort_filter_matrix.csv"
    Then every CSV row should keep the active sort and expected price order

  @TC_SORT_04_09 @Persistence
  Scenario: TC_SORT_04_09 Selected sort and active filters persist across browser Back
    Given I am on the FirstCry Bath listing page
    And I apply sidebar filters "Babyhug" and "Upto 10%"
    And I select "Price: High To Low" from the Sort by dropdown
    When I navigate to the homepage and go back
    Then the sort label "Price: High To Low" and 3 filtered items should remain in descending order

  @TC_SORT_04_10 @DeliberateFail
  Scenario: TC_SORT_04_10 Deliberate failure asserting ascending prices on High To Low sort
    Given I am on the FirstCry Bath listing page
    When I select "Price: Low To High" from the Sort by dropdown
    And the URL hash should contain "sort=PriceLowToHigh" and the top 5 prices should be ascending
    And I select "Price: High To Low" from the Sort by dropdown
    Then the URL hash should contain "sort=PriceHighToLow" and the top 5 prices should be ascending
