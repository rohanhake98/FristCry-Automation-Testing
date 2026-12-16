const { locateSidebarFilterLink } = require('../../PageActions/GirlFashion/girlFashionCatalogHelper');

/**
 * Page Object containing FirstCry Girl Fashion guest entry, homepage, search entry,
 * pincode modal, and gender mode filter locators.
 */
class FirstCryGirlFashionGuestEntryPage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
    this.homeUrl = 'https://www.firstcry.com/';
    this.girlFashionUrl =
      'https://www.firstcry.com/clothes-and-shoes/6/0/0?gender=girl,unisex&sort=bestseller&ref2=menu_dd_catlanding';

    this.searchBox = page.locator('#search_box');
    this.searchIcon = page.locator('.search-button').first();
    this.searchError = page.locator('#search-error');
    this.pageHeading = page.locator('h1').first();
    this.headerItemCount = page.locator('span.topr').first();
    this.productCards = page.locator('#maindiv .list_block');
    this.productTitles = page.locator('#maindiv .list_block a.R13_42, .list_block .li_txt1 a');
    this.cartLink = page.locator('a[href*="checkout.firstcry.com"]').first();
    this.cartDrawer = page.locator('#cart_drawer, .cart-drawer, .mini-cart, .cart_popup').first();
    this.body = page.locator('body');

    this.locationTrigger = page.locator('#geoLocation').first();
    this.locationModal = page.locator('#NonLoginLocation').first();
    this.enterPincodeLink = page.locator('#pincodetext .text-location').first();
    this.pincodeInput = page.locator('#nonlpincode').first();
    this.applyButton = page.locator('#epincode .appl-but').first();

    this.activeFilterChips = page.locator('.shop .scmid');
    this.clearAllLink = page.locator('a[onclick*="clearall"]').first();
  }

  /**
   * Locate a sidebar filter checkbox link by label prefix (e.g. "Girl", "Unisex", "Frocks and Dresses").
   * @param {string} label
   * @returns {import('@playwright/test').Locator}
   */
  filterCheckboxLink(label) {
    return locateSidebarFilterLink(this.page, label);
  }

  /**
   * Locate a gender filter checkbox/link by gender label or facet value (female/both/male).
   * @param {string} genderLabel
   * @returns {import('@playwright/test').Locator}
   */
  genderFilterOption(genderLabel) {
    const normalized = String(genderLabel || '').trim();
    const facet = normalized.toLowerCase() === 'girl' ? 'female' : normalized.toLowerCase() === 'unisex' ? 'both' : 'male';
    return this.page
      .locator(`#fltgender li a:has([data-val="${facet}"]), #fltgender li a:has-text("${normalized}")`)
      .first();
  }
}

module.exports = FirstCryGirlFashionGuestEntryPage;
