const { locateSidebarFilterLink } = require('../../PageActions/GirlFashion/girlFashionCatalogHelper');

/**
 * Page Object containing FirstCry Girl Fashion price bucket, category, Clear All,
 * and Sort dropdown locators.
 */
class FirstCryGirlFashionPriceSortPage {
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
    this.productCards = page.locator('#maindiv .list_block');
    this.inStockSalePrices = page.locator(
      '#maindiv .list_block:not(:has-text("Out Of Stock")) .r1.B14_42'
    );
    this.cartLink = page.locator('a[href*="checkout.firstcry.com"]').first();
    this.cartDrawer = page.locator('#cart_drawer, .cart-drawer, .mini-cart, .cart_popup').first();
    this.body = page.locator('body');
    this.activeFilterChips = page.locator('.shop .scmid');
    this.clearAllLink = page.locator('a[onclick*="clearall"]').first();

    this.sortDropdown = page.locator('.sort-select').first();
    this.sortSelectedLabel = page.locator('.sort-select-content').first();
    this.sortVisibleOptions = page.locator('.sort-menu li:visible');
    this.sortPriceOption = page.locator('.sort-menu li.sortpr').first();
  }

  /**
   * Locate a sidebar filter checkbox link by label prefix (e.g., "250 to 500", "2-3 Years", "Babyhug").
   * @param {string} label
   * @returns {import('@playwright/test').Locator}
   */
  filterCheckboxLink(label) {
    return locateSidebarFilterLink(this.page, label);
  }
}

module.exports = FirstCryGirlFashionPriceSortPage;
