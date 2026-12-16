@TS_TOYS_01 @Toys
Feature: FirstCry Toys and Gaming Price Buckets, Brand Search, Scroll and Skills

  @Static
  Scenario: Verify Toys & Gaming heading, 20 initial cards, price/skills filters and sort combobox
    Given guest opens FirstCry Toys and Gaming page
    When guest inspects Toys and Gaming static page elements
    Then Toys page displays heading "Best Baby & Kids Toys" with 20 initial product cards
    And Toys price filter, skills filter and sort combobox are visible

  @DataDriven @CSV
  Scenario: Verify Toys sale prices match CSV price range buckets (0-250, 250-500, 500-1000)
    Given guest opens FirstCry Toys and Gaming page
    When guest filters Toys by all price buckets from CSV fixture
    Then sample product sale prices fall within each CSV price range

  @Negative
  Scenario: Verify non-existent and special-character brand queries yield zero matches and recover
    Given guest opens FirstCry Toys and Gaming page
    When guest searches Toys brand sidebar with invalid queries:
      | brandQuery   |
      | NoSuchToy999 |
      | @@@###       |
    Then zero brand checkboxes appear for invalid brand queries
    When guest recovers Toys brand sidebar search with "Ratnas"
    Then matching brand options reappear in Toys sidebar

  @Boundary
  Scenario: Verify 20->40 infinite scroll batch and Only On FC narrow result boundary
    Given guest opens FirstCry Toys and Gaming page
    When guest scrolls down Toys product grid for next batch
    Then Toys grid loads from 20 to at least 40 cards
    When guest applies narrow curated collection filter "Only On FC"
    Then Toys grid renders between 1 and 5 curated products

  @Parametric @Functional
  Scenario: Filter Toys by Motor Skills, sort by Top Rated and reset via Clear All
    Given guest opens FirstCry Toys and Gaming page
    When guest filters Toys by skill "Motor Skills", sorts by "Top Rated" and clicks Clear All
    Then Toys URL hash preserves skill "skill", sort "sort=Rating" and Clear All resets filters
