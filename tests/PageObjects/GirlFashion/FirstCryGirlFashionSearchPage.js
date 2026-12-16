/**
 * Page Object containing FirstCry Girl Fashion shared search, static identity,
 * gender URL parameter, and guest route locators.
 */
class FirstCryGirlFashionSearchPage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
    this.baseUrl = 'https://www.firstcry.com';
    this.girlFashionUrl =
      'https://www.firstcry.com/clothes-and-shoes/6/0/0?gender=girl,unisex&sort=bestseller&ref2=menu_dd_catlanding';

    this.searchBox = page.locator('#search_box');
    this.searchIcon = page.locator('.search-button').first();
    this.searchError = page.locator('#search-error');
    this.pageHeading = page.locator('h1').first();
    this.productCards = page.locator('#maindiv .list_block');
    this.cartLink = page.locator('a[href*="checkout.firstcry.com"]').first();
    this.cartDrawer = page.locator('#cart_drawer, .cart-drawer, .mini-cart, .cart_popup').first();
    this.body = page.locator('body');
    this.activeFilterChips = page.locator('.shop .scmid');
  }

  /**
   * Build the Clothes and Shoes URL for a given gender and sort query combination.
   * @param {string} gender
   * @param {string} sort
   * @returns {string}
   */
  buildClothesAndShoesUrl(gender, sort) {
    return `${this.baseUrl}/clothes-and-shoes/6/0/0?gender=${encodeURIComponent(gender)}&sort=${encodeURIComponent(sort)}&ref2=menu_dd_catlanding`;
  }

  /**
   * Locate a gender filter checkbox link by label prefix (e.g., "Boy", "Girl", "Unisex").
   * @param {string} label
   * @returns {import('@playwright/test').Locator}
   */
  genderCheckboxLink(label) {
    const normalized = String(label || '').trim();
    const facet = normalized.toLowerCase() === 'girl' ? 'female' : normalized.toLowerCase() === 'unisex' ? 'both' : 'male';
    return this.page
      .locator(`#fltgender li a:has([data-val="${facet}"]), #fltgender li a:has-text("${normalized}")`)
      .first();
  }
}

module.exports = FirstCryGirlFashionSearchPage;
