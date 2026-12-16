/**
 * Page Object containing FirstCry Footwear category, delivery pincode, filter, and sort locators.
 */
class FirstCryFootwearPage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
    this.footwearUrl =
      'https://www.firstcry.com/clothes-and-shoes/6/170/0?sort=bestseller&ref2=menu_dd_catlanding';

    this.searchBox = page.locator('#search_box');
    this.searchIcon = page.locator('.search-button').first();
    this.searchError = page.locator('#search-error');
    this.pageHeading = page.locator('h1').first();
    this.activeFilterChips = page.locator('.shop .scmid');
    this.productCards = page.locator('#maindiv .list_block');
    this.cartLink = page.locator('a[href*="checkout.firstcry.com"]').first();
    this.cartDrawer = page.locator('#cart_drawer, .cart-drawer, .mini-cart, .cart_popup').first();
    this.body = page.locator('body');

    this.pincodeInput = page.locator('#tatpin');
    this.pincodeCheckBtn = page.locator('#pincode .check_txt').first();
    this.pincodeError = page.locator('#taterr');
    this.pincodeBanner = page.locator('#showpincode');
    this.pincodeEditIcon = page.locator('#showpincode .edit_icon').first();

    this.sortDropdown = page.locator('.sort-select').first();
    this.sortSelectedLabel = page.locator('.sort-select-content').first();
    this.sortVisibleOptions = page.locator('.sort-menu li:visible');
  }

  /**
   * Locate a sidebar brand checkbox link by its brand name prefix.
   * @param {string} brandName
   * @returns {import('@playwright/test').Locator}
   */
  brandCheckboxLink(brandName) {
    return this.page.locator(`a[aria-label^="Sort by ${brandName} ("]`).first();
  }
}

module.exports = FirstCryFootwearPage;
