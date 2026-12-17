const { locateSidebarFilterLink } = require('../../PageActions/GirlFashion/girlFashionCatalogHelper');

/**
 * Page Object containing FirstCry search results listing, sidebar filters,
 * active filter chips, and clear-all locators.
 */
class FirstCrySearchResultsPage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
    this.baseUrl = 'https://www.firstcry.com';

    this.searchBox = page.locator('#search_box');
    this.searchIcon = page.locator('.search-button').first();
    this.searchError = page.locator('#search-error');
    this.pageHeading = page.locator('h1').first();
    this.headerItemCount = page.locator('span.topr').first();
    this.productCards = page.locator('#maindiv .list_block');
    this.activeFilterChips = page.locator('.shop .scmid');
    this.clearAllLink = page
      .locator('a:has-text("Clear All"), .clear-all, .clr_all, #clearAll')
      .first();
    this.noResultsMessage = page
      .locator('#noresult, .no-result, .noresult, .empty-search, .no-products')
      .first();
    this.body = page.locator('body');
  }

  /**
   * Locate a sidebar filter checkbox or link by label text.
   * @param {string} label
   * @returns {import('@playwright/test').Locator}
   */
  filterCheckboxLink(label) {
    return locateSidebarFilterLink(this.page, label);
  }
}

module.exports = FirstCrySearchResultsPage;
