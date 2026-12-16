/**
 * Page Object containing FirstCry Toys and Gaming category, filter, sort, and grid locators.
 */
class FirstCryToysAndGamingPage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
    this.toysUrl =
      'https://www.firstcry.com/toys-and-gaming/5/0/0?sort=bestseller&ref2=menu_dd_catlanding';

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

    this.priceFilterSearch = page
      .locator('.brand_cn input.intp[placeholder="Search By Price"]')
      .filter({ visible: true })
      .first();
    this.skillFilterSearch = page
      .locator('.brand_cn input.intp[placeholder="Search By Skill"]')
      .filter({ visible: true })
      .first();
    this.brandFilterSearch = page
      .locator('.brand_cn input.intp[placeholder="Search By Brand"]')
      .filter({ visible: true })
      .first();

    this.sortDropdown = page.locator('.sort-select').first();
    this.sortSelectedLabel = page.locator('.sort-select-content').first();
    this.sortVisibleOptions = page.locator('.sort-menu li:visible');
    this.sortPriceOption = page.locator('.sort-menu li.sortpr').first();

    this.clearAllLink = page.locator('a[onclick*="clearall(\'filter\',\'pf\')"]').first();
    this.activeFilterChips = page.locator('.shop .scmid');
  }

  /**
   * Locate the .brand_cn container wrapping the Brand sidebar search box.
   * @returns {import('@playwright/test').Locator}
   */
  brandSection() {
    return this.brandFilterSearch.locator('xpath=ancestor::div[contains(@class,"brand_cn")][1]');
  }

  /**
   * Locate visible brand checkbox list items in the Brand sidebar section.
   * @returns {import('@playwright/test').Locator}
   */
  visibleBrandOptions() {
    return this.brandSection().locator('ul li').filter({ visible: true });
  }

  /**
   * Locate a sidebar filter checkbox link by its label prefix (e.g., "0 to 250", "Motor Skills", "Only On FC").
   * @param {string} label
   * @returns {import('@playwright/test').Locator}
   */
  filterCheckboxLink(label) {
    return this.page.locator(`a[aria-label^="Sort by ${label} ("]`).first();
  }
}

module.exports = FirstCryToysAndGamingPage;
