const { locateSidebarFilterLink } = require('../../PageActions/GirlFashion/girlFashionCatalogHelper');

/**
 * Page Object containing FirstCry Girl Fashion catalog age, brand, discount,
 * and subcategory filter locators.
 */
class FirstCryGirlFashionFiltersPage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
    this.girlFashionUrl =
      'https://www.firstcry.com/clothes-and-shoes/6/0/0?gender=girl,unisex&sort=bestseller&ref2=menu_dd_catlanding';

    this.searchBox = page.locator('#search_box');
    this.searchIcon = page.locator('.search-button').first();
    this.searchError = page.locator('#search-error');
    this.pageHeading = page.locator('h1').first();
    this.headerItemCount = page.locator('span.topr').first();
    this.productCards = page.locator('#maindiv .list_block');
    this.cartLink = page.locator('a[href*="checkout.firstcry.com"]').first();
    this.cartDrawer = page.locator('#cart_drawer, .cart-drawer, .mini-cart, .cart_popup').first();
    this.body = page.locator('body');
    this.activeFilterChips = page.locator('.shop .scmid');
    this.noResultsMessage = page.locator('#noresult, .no-result, .noresult').first();
  }

  /**
   * Locate a sidebar filter checkbox link by label prefix.
   * @param {string} label
   * @returns {import('@playwright/test').Locator}
   */
  filterCheckboxLink(label) {
    return locateSidebarFilterLink(this.page, label);
  }

  /**
   * Locate a sidebar category/subcategory link by text.
   * @param {string} categoryLabel
   * @returns {import('@playwright/test').Locator}
   */
  subcategoryFilterLink(categoryLabel) {
    return locateSidebarFilterLink(this.page, categoryLabel);
  }
}

module.exports = FirstCryGirlFashionFiltersPage;
