@GirlFashion @TS_GF_05 @ProductCart
Feature: FirstCry Girl Fashion Product Details and Guest Cart
  As a guest user on FirstCry
  I want to inspect Girl Fashion product details, enforce size selection rules, and add products to the guest cart
  So that Girl Fashion PDP and cart behavior is verified

  @Static @TC_GF_05_01
  Scenario: TC_GF_05_01 Verify product details page
    Given the guest user opens the Girl Fashion catalog
    When the user opens the first product
    Then the product page should show title, price, images, and size options

  @Positive @TC_GF_05_02
  Scenario: TC_GF_05_02 Add a product to cart with a valid 2-3 Years size
    Given the guest user opens the Girl Fashion catalog
    When the user opens a product with an available "2-3 Years" size
    And the user selects size "2 - 3 Y"
    And the user adds the product to the cart
    Then the cart counter should increase

  @Negative @TC_GF_05_03
  Scenario: TC_GF_05_03 Add a product without selecting a size
    Given the guest user opens the Girl Fashion catalog
    When the user opens a product without choosing a size
    And the user attempts to add it to the cart
    Then the product page should validate the missing size

  @Boundary @TC_GF_05_04
  Scenario: TC_GF_05_04 Verify out of stock size cannot be selected
    Given the guest user opens the Girl Fashion catalog
    When the user opens a product with an unavailable size
    Then the unavailable size should not be selectable

  @Integration @TC_GF_05_05
  Scenario: TC_GF_05_05 Add two different products and verify cart contents
    Given the guest user opens the Girl Fashion catalog
    When the user adds two products with available sizes to the cart
    Then the cart should contain both products with sizes and subtotal

  @Parameterized @TC_GF_05_06
  Scenario Outline: TC_GF_05_06 Add a product from <subcategory> to cart
    Given the guest user opens the Girl Fashion catalog
    When the user opens the "<subcategory>" subcategory and adds an available size to cart
    Then the selected subcategory product should be added to the cart

    Examples:
      | subcategory  |
      | Ethnic Wear  |
      | Sets & Suits |
