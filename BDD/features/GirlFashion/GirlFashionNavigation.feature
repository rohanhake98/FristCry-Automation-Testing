@GirlFashion @TS_GF_01
Feature: FirstCry Girl Fashion Menu & Subcategory Navigation
  As a FirstCry visitor
  I want to navigate the Girl Fashion catalog via main tab clicks, hover submenus, and supported desktop widths
  So that Girl Fashion listings and subcategories stay accessible without menu overlap

  Background:
    Given the visitor opens the FirstCry homepage

  @Positive @TC_GF_01_01
  Scenario: Click Girl Fashion and verify the catalog
    When the visitor clicks the Girl Fashion tab
    Then the Girl Fashion catalog loads with active gender tags and products

  @Positive @TC_GF_01_02
  Scenario: Hover Girl Fashion and open a subcategory
    When the visitor opens the "Frocks & Dresses" subcategory from the hover menu
    Then the "Frocks & Dresses" catalog loads with products

  @Negative @TC_GF_01_03
  Scenario: Rapidly moving the pointer away closes the menu
    When the visitor rapidly hovers over and away from Girl Fashion
    Then the subcategory menu closes cleanly

  @Responsive @TC_GF_01_04
  Scenario: Resize the page without overlapping navigation tabs
    When the visitor resizes the page to the supported desktop widths
    Then the Girl Fashion tab stays visible and the neighboring tabs do not overlap

  @Parameterized @TC_GF_01_05
  Scenario Outline: Open Girl Fashion using a configured entry path
    When the visitor opens Girl Fashion using the "<entryPath>" entry path
    Then the configured Girl Fashion destination loads with products

    Examples:
      | entryPath                |
      | Main Girl Fashion tab    |
      | Frocks & Dresses submenu |

  @DataDrivenJSON @TC_GF_01_06
  Scenario: Navigate each configured Girl Fashion subcategory
    When the visitor opens every subcategory from the navigation dataset
    Then every subcategory catalog loads with relevant products
