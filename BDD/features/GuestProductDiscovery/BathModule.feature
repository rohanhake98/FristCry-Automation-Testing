@TS_BATH_MIX_10
Feature: FirstCry Bath Module Scenarios

  @TC_BATH_01 @Positive
  Scenario: TC_BATH_01 Guest searches for a valid Bath product
    Given the guest user opens the Bath page
    When the user searches for "Cetaphil Baby"
    Then search results should load with title "Cetaphil" and show products

  @TC_BATH_02 @Negative
  Scenario: TC_BATH_02 Searching an invalid product keyword shows spelling suggestions without crashing
    Given the guest user opens the Bath page
    When the user searches for "zzzqqq123!!@@"
    Then a "Did you mean" suggestion should appear for "zzzqqq123" and the page should load without errors

  @TC_BATH_03 @Boundary
  Scenario: TC_BATH_03 Empty search shows a validation message and keeps the page
    Given the guest user opens the Bath page
    When the user clears the search box and clicks the search icon
    Then the page should not reload and should show "Please enter"

  @TC_BATH_04 @Boundary
  Scenario: TC_BATH_04 Cart badge persists at 10 items across page reload without opening drawer
    Given the guest user opens the Bath page
    When the user adds 10 different Bath products to the cart
    Then the cart badge should show "10" before and after reload with the cart drawer closed

  @TC_BATH_05 @Static
  Scenario: TC_BATH_05 Bath landing page loads with correct title, heading, and products
    When the guest user loads the Bath page freshly
    Then the page title and heading should contain "Bath" with products and no asset errors

  @TC_BATH_06 @Parameterized
  Scenario Outline: TC_BATH_06 Browse Bath sidebar subcategories
    Given the guest user opens the Bath page
    When the user selects the Bath sidebar subcategory "<subcategory>"
    Then the subcategory "<subcategory>" should load with matching item count and products

    Examples:
      | subcategory                 |
      | Baby Creams & Ointments     |
      | Bathing Accessories         |
      | Grooming                    |
      | Lotions, Oils & Powders     |
      | Soaps, Shampoos & Body Wash |

  @TC_BATH_07 @DataDrivenJSON
  Scenario: TC_BATH_07 Search multiple keywords from a JSON file
    When the guest user searches all keywords from JSON file "BDD/TestData/GuestProductDiscovery/bath_keywords.json"
    Then every JSON keyword search should return status 200 with products

  @TC_BATH_08 @DataDrivenCSV
  Scenario: TC_BATH_08 Search mixed keywords from a CSV file
    When the guest user searches all rows from CSV file "BDD/TestData/GuestProductDiscovery/bath_keywords.csv"
    Then every CSV keyword search should match its expected result behavior

  @TC_BATH_09 @Integration
  Scenario: TC_BATH_09 Product detail page matches clicked search card title and price
    Given the guest user opens the Bath page
    When the user searches for "Baby Shampoo"
    And the user clicks the first product card
    Then the product detail page should match the card title and price with an active Add to Cart button

  @TC_BATH_10 @DataDrivenExcel
  Scenario: TC_BATH_10 Search mixed keywords from an Excel file
    When the guest user searches all rows from Excel file "BDD/TestData/GuestProductDiscovery/bath_keywords.xlsx" sheet "BathKeywords"
    Then every Excel keyword search should match its expected result behavior

  @TC_BATH_11 @DataDrivenExcel @DynamicExcel
  Scenario: TC_BATH_11 Validate Bath keyword search across multiple Excel files, sheets, and cell references
    When the guest user searches and verifies Bath keywords using dynamic Excel Data
      | excelFile                  | sheetName        | cellRef |
      | bath_keywords.xlsx         | BathKeywords     | A2      |
      | bath_keywords.xlsx         | BathMatrix       | B3      |
      | bath_dynamic_keywords.xlsx | ValidSearches    | A4      |
      | bath_dynamic_keywords.xlsx | FallbackSearches | A3      |
    Then all dynamic Excel Bath search outcomes should pass

  @TC_BATH_12 @DeliberateFail
  Scenario: TC_BATH_12 Deliberate failure on mismatched Bath product search title
    Given the guest user opens the Bath page
    When the user searches for "Cetaphil Baby"
    And search results should load with title "Cetaphil" and show products
    And the user searches for "Baby Shampoo"
    Then search results should load with title "WrongExpectedBathBrandXYZ" and show products
