@GirlFashion @TS_GF_ROUTES_02
Feature: FirstCry Girl Fashion Shared Search & Guest Route Validation
  As a guest visitor on FirstCry
  I want to validate Girl Fashion page loading, header search boundaries, static page identity, gender URL parameters, and JSON/Excel guest routes
  So that Girl Fashion routing and search edge cases work reliably without authentication

  @Positive @TC_GIRL_04_01
  Scenario: TC_GIRL_04_01 Verify Girl Fashion Page Loading for Guest User
    Given the guest user opens the FirstCry website
    When the user navigates to the Girl Fashion category page
    Then the page should load with HTTP status 200 without requiring login
    And the user should be able to navigate back and forward cleanly

  @Negative @TC_GIRL_04_02 @DF_SEARCH_01
  Scenario: TC_GIRL_04_02 Verify Search with Invalid Keyword
    Given the guest user is on the Girl Fashion category page
    When the user searches for the invalid keyword "zzqv_no_product_7291"
    Then the application should handle the invalid search and document any DF_SEARCH_01 HTTP 410 error

  @Boundary @TC_GIRL_04_03
  Scenario: TC_GIRL_04_03 Verify Empty Search Input Validation
    Given the guest user is on the Girl Fashion category page
    When the user submits an empty search keyword ""
    Then the empty search should be ignored and the page URL should remain unchanged
    And no error page should be displayed

  @Static @TC_GIRL_04_04
  Scenario: TC_GIRL_04_04 Verify Girl Fashion Page Content and Identity
    Given the guest user is on the Girl Fashion category page
    Then the page identity should match the following static expectations:
      | expectedHeading                            | titleKeyword |
      | bestsellers In Baby & Kids Clothes & Shoes | Clothes      |

  @Parameterized @TC_GIRL_04_05
  Scenario Outline: TC_GIRL_04_05 Verify Girl Fashion Gender Filter and URL Parameters
    Given the guest user opens the Clothes and Shoes page with gender "<gender>" and sort "<sort>"
    Then the URL should contain parameter "gender=<gender>" and "sort=<sort>"
    When the user changes the gender filter selection to "<targetFilter>"
    Then the page URL should update to reflect the changed gender selection

    Examples:
      | gender      | sort       | targetFilter |
      | girl,unisex | bestseller | Boy          |
      | boy,unisex  | bestseller | Girl         |

  @DataDrivenJSON @TC_GIRL_04_06
  Scenario: TC_GIRL_04_06 Verify Guest Navigation Using JSON Data-Driven Testing
    When the user executes guest navigation from JSON data file "BDD/TestData/GirlFashion/guestRoutes.json"
    Then all configured guest routes should return HTTP 200 with valid titles

  @DataDrivenExcel @TC_GIRL_04_06_EXCEL
  Scenario: TC_GIRL_04_06_EXCEL Verify Guest Navigation Using Excel Data-Driven Testing
    When the user executes guest navigation from Excel file "BDD/TestData/GirlFashion/firstCryTestData.xlsx" sheet "GuestRoutes"
    Then all Excel-configured guest routes should return HTTP 200 with valid titles
