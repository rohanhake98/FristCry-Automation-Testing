@GirlFashion @TS_GF_ENTRY_01
Feature: FirstCry Girl Fashion Guest Entry, Search & Gender Mode Discovery
  As a guest shopper exploring Girl Fashion on FirstCry
  I want to verify public Homepage entry, Search entry, pincode retention, guest route fixtures, and Girl/Unisex gender filters
  So that Girl Fashion storefront entry points and gender modes behave consistently without gated login

  @Homepage @TS_HOME_MIX_01
  Rule: Homepage guest entry
    @Positive @TC_HOME_01_01
    Scenario: TC_HOME_01_01 Open the Homepage as a guest
      Given the guest opens the FirstCry homepage
      Then the Homepage entry should load successfully for a guest

    @Negative @TC_HOME_01_02 @DF_SEARCH_01
    Scenario: TC_HOME_01_02 Record unsupported search behavior from the Homepage
      Given the guest opens the FirstCry homepage
      When the guest searches for the unsupported keyword
      Then the invalid-search outcome should be documented

    @Boundary @TC_HOME_01_03
    Scenario: TC_HOME_01_03 Empty search does not change the Homepage route
      Given the guest opens the FirstCry homepage
      When the guest submits an empty search
      Then the original route should remain unchanged
      And no generic error page should be shown

    @Static @TC_HOME_01_04
    Scenario: TC_HOME_01_04 Verify Homepage identity and shared search field
      Given the guest opens the FirstCry homepage
      Then the Homepage identity and shared search field should match the workbook

    @Parameterized @TC_HOME_01_05
    Scenario: TC_HOME_01_05 Select and verify the observed delivery pincode
      Given the guest opens the FirstCry homepage
      When the guest selects pincode "411004"
      Then the Homepage should retain the selected pincode context

    @DataDrivenJSON @TC_HOME_01_06
    Scenario: TC_HOME_01_06 Verify guest routes from JSON data
      When the guest navigates all routes in the JSON fixture
      Then every JSON route should load with its expected identity

    @DataDrivenCSV @TC_HOME_01_07
    Scenario: TC_HOME_01_07 Verify guest routes from CSV data
      When the guest navigates all routes in the CSV fixture
      Then every CSV route should load with its expected identity

    @Boundary @TC_HOME_01_08
    Scenario: TC_HOME_01_08 Record the cart destination without opening checkout
      Given the guest opens the FirstCry homepage
      Then the cart destination should be recorded without opening it

  @SearchGuestEntry @TS_SEARCH_MIX_02
  Rule: Search guest entry
    @Positive @TC_SEARCH_02_01
    Scenario: TC_SEARCH_02_01 Open the recorded Search result as a guest
      Given the guest opens the recorded Search result route
      Then the Search entry should load successfully for a guest

    @Negative @TC_SEARCH_02_02 @DF_SEARCH_01
    Scenario: TC_SEARCH_02_02 Record unsupported search behavior
      Given the guest opens the recorded Search result route
      When the guest searches for the unsupported keyword
      Then the invalid-search outcome should be documented

    @Boundary @TC_SEARCH_02_03
    Scenario: TC_SEARCH_02_03 Empty search does not change the route
      Given the guest opens the recorded Search result route
      When the guest submits an empty search
      Then the original route should remain unchanged
      And no generic error page should be shown

    @Static @TC_SEARCH_02_04
    Scenario: TC_SEARCH_02_04 Verify Search page identity and header field
      Given the guest opens the recorded Search result route
      Then the Search identity and shared search field should match the workbook

    @Parameterized @TC_SEARCH_02_05
    Scenario: TC_SEARCH_02_05 Verify Search route parameters
      Given the guest opens the recorded Search result route
      Then the Search route should retain the expected query parameters

    @DataDrivenJSON @TC_SEARCH_02_06
    Scenario: TC_SEARCH_02_06 Verify guest routes from JSON data
      When the guest navigates all routes in the JSON fixture
      Then every JSON route should load with its expected identity

    @DataDrivenCSV @TC_SEARCH_02_07
    Scenario: TC_SEARCH_02_07 Verify guest routes from CSV data
      When the guest navigates all routes in the CSV fixture
      Then every CSV route should load with its expected identity

    @Boundary @TC_SEARCH_02_08
    Scenario: TC_SEARCH_02_08 Record the cart destination without opening checkout
      Given the guest opens the FirstCry homepage
      Then the cart destination should be recorded without opening it

  @GirlGenderMode @TS_GF_02
  Rule: Girl and Unisex gender filters inside the Girl Fashion catalog
    @Positive @TC_GF_02_01
    Scenario: Verify Girl and Unisex filters are active and matching items display
      Given the guest opens the Girl Fashion catalog
      Then the Girl Fashion catalog should show active Girl and Unisex filters with products

    @Positive @TC_GF_02_02
    Scenario: Toggle Girl filter and verify the catalog count and products update
      Given the guest opens the Girl Fashion catalog
      When the guest toggles the "Girl" gender filter
      Then the selected gender filter should update the item count and product grid

    @Boundary @TC_GF_02_03
    Scenario: Clear active gender selections and verify the unfiltered catalog
      Given the guest opens the Girl Fashion catalog
      When the guest clears the active gender filters
      Then the unfiltered catalog should display without gender tags or errors

    @Boundary @TC_GF_02_04
    Scenario: Rapidly toggle Girl and Unisex filters without duplicate tags
      Given the guest opens the Girl Fashion catalog
      When the guest rapidly toggles Girl and Unisex filters
      Then the selected filters, item count, and tags should remain synchronized

    @Parameterized @TC_GF_02_05
    Scenario Outline: Verify the catalog for the "<mode>" gender mode
      Given the guest opens the Girl Fashion catalog
      When the guest selects the "<mode>" gender mode
      Then the catalog should reflect the "<mode>" gender mode

      Examples:
        | mode          |
        | Girl only     |
        | Unisex only   |
        | Girl + Unisex |

    @DataDrivenJSON @TC_GF_02_06
    Scenario Outline: Verify sample products for the "<category>" dataset category
      Given the guest opens the Girl Fashion catalog
      When the guest filters the sample category "<category>"
      Then the Girl Fashion catalog should show matching Girl or Unisex products

      Examples:
        | category     |
        | Frocks       |
        | Sets & Suits |
        | Shoes/Boots  |
        | Skirts/Jeans |
