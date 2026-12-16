/**
 * Page Object containing FirstCry Homepage top navigation menu, Girl Fashion tab,
 * hover submenu, and catalog landing locators.
 */
class FirstCryGirlFashionNavigationPage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
    this.homeUrl = 'https://www.firstcry.com/';

    this.searchBox = page.locator('#search_box');
    this.searchIcon = page.locator('.search-button').first();
    this.searchError = page.locator('#search-error');
    this.pageHeading = page.locator('h1').first();
    this.productCards = page.locator('#maindiv .list_block');
    this.cartLink = page.locator('a[href*="checkout.firstcry.com"]').first();
    this.cartDrawer = page.locator('#cart_drawer, .cart-drawer, .mini-cart, .cart_popup').first();
    this.body = page.locator('body');

    this.menuTabs = page.locator('.menu-container > ul > li > a');
    this.girlFashionTab = page
      .locator('.menu-container > ul > li > a')
      .filter({ hasText: /Girl\s*Fashion/i })
      .first();
    this.girlFashionHoverMenu = page.locator('.menu-option-container.menu2').filter({ visible: true }).first();
    this.activeFilterChips = page.locator('.shop .scmid');
  }

  /**
   * Locate a Girl Fashion hover submenu link by text label or href marker.
   * @param {string} label
   * @param {string} [hrefMarker]
   * @returns {import('@playwright/test').Locator}
   */
  subcategoryMenuLink(label, hrefMarker) {
    const escaped = String(label || '').trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const exactPattern = new RegExp(`^\\s*${escaped}\\s*$`, 'i');
    if (hrefMarker) {
      return this.page
        .locator(`a[href*="${hrefMarker}"]`)
        .filter({ hasText: exactPattern })
        .filter({ visible: true })
        .first();
    }
    return this.page
      .locator('a[href*="menu_dd_girl-fashion"]')
      .filter({ hasText: exactPattern })
      .filter({ visible: true })
      .first();
  }
}

module.exports = FirstCryGirlFashionNavigationPage;
