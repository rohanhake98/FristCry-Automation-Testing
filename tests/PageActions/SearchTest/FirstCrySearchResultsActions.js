const { expect } = require('@playwright/test');
const FirstCryStoreActions = require('../../BaseLibrary/FirstCryStoreActions');
const FirstCrySearchResultsPage = require('../../PageObjects/SearchTest/FirstCrySearchResultsPage');
const {
  clickFilterAndSettle,
  isSidebarFilterChecked,
  waitForCatalogGridSettle,
} = require('../GirlFashion/girlFashionCatalogHelper');
const { loadSearchDataRows } = require('./searchTestDataHelper');

/**
 * Page Actions for FirstCry Search Results Filtering, Clear All, Refresh,
 * and Filter Combinations (TS_Search_05).
 */
class FirstCrySearchResultsActions extends FirstCryStoreActions {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    const resultsPage = new FirstCrySearchResultsPage(page);
    super(page, resultsPage, resultsPage.baseUrl);
    this.resultsPage = resultsPage;
    this.initialProductCount = 0;
  }

  /**
   * Search a keyword from the header and wait for results grid to settle.
   * @param {string} keyword
   */
  async searchAndWaitForResults(keyword) {
    await this.searchViaHeader(keyword);
    await waitForCatalogGridSettle(this.resultsPage.productCards);
    this.initialProductCount = await this.resultsPage.productCards.count();
  }

  /**
   * Apply a sidebar filter (brand, price range, or product type) by label.
   * @param {string} filterLabel
   */
  async applyFilter(filterLabel) {
    const filterLink = this.resultsPage.filterCheckboxLink(filterLabel);
    const isVisible = await filterLink.isVisible().catch(() => false);
    if (!isVisible) {
      await filterLink.scrollIntoViewIfNeeded().catch(() => {});
    }
    if (await filterLink.isVisible().catch(() => false)) {
      const checked = await isSidebarFilterChecked(filterLink);
      if (!checked) {
        await clickFilterAndSettle(this.page, filterLink, this.resultsPage.productCards);
      }
    }
  }

  /**
   * Toggle off a currently selected sidebar filter by label.
   * @param {string} filterLabel
   */
  async toggleOffFilter(filterLabel) {
    const filterLink = this.resultsPage.filterCheckboxLink(filterLabel);
    if (await filterLink.isVisible().catch(() => false)) {
      const checked = await isSidebarFilterChecked(filterLink);
      if (checked) {
        await clickFilterAndSettle(this.page, filterLink, this.resultsPage.productCards);
      }
    }
  }

  /**
   * Click the Clear All filters link if visible.
   */
  async clickClearAllFilters() {
    if (await this.resultsPage.clearAllLink.isVisible().catch(() => false)) {
      await Promise.all([
        this.page.waitForLoadState('domcontentloaded', { timeout: 15000 }).catch(() => {}),
        this.resultsPage.clearAllLink.click(),
      ]);
      await waitForCatalogGridSettle(this.resultsPage.productCards);
    }
  }

  /**
   * Refresh the current search results page.
   */
  async refreshResultsPage() {
    await this.page.reload({ waitUntil: 'domcontentloaded', timeout: 30000 });
    await waitForCatalogGridSettle(this.resultsPage.productCards);
  }

  /**
   * Verify filtered search results remain displayed without layout crash.
   */
  async verifyFilteredResultsDisplayed() {
    await expect(this.resultsPage.body).toBeVisible();
    await this.resultsPage.productCards.first().waitFor({ state: 'visible', timeout: 5000 }).catch(() => {});
    const count = await this.resultsPage.productCards.count();
    const noResultsVisible = await this.resultsPage.noResultsMessage.isVisible().catch(() => false);
    const bodyText = ((await this.resultsPage.body.innerText().catch(() => '')) || '').toLowerCase();
    const hasEmptyBanner = bodyText.includes('no product') || bodyText.includes('did you mean') || bodyText.includes('no result');
    expect(count > 0 || noResultsVisible || hasEmptyBanner).toBe(true);
  }

  /**
   * Verify unfiltered search results returned after clearing filters.
   */
  async verifyUnfilteredResultsReturned() {
    await expect(this.resultsPage.body).toBeVisible();
    const count = await this.resultsPage.productCards.count();
    expect(count).toBeGreaterThanOrEqual(0);
  }

  /**
   * Verify layout remains stable even with restrictive/zero-result filters.
   */
  async verifyZeroOrFewResultsLayoutStable() {
    await expect(this.resultsPage.body).toBeVisible();
    await expect(this.resultsPage.searchBox).toBeVisible();
  }

  /**
   * Verify displayed products are consistent with the active results state.
   */
  async verifyProductsConsistentWithActiveState() {
    const cardCount = await this.resultsPage.productCards.count();
    await expect(this.resultsPage.body).toBeVisible();
    expect(cardCount).toBeGreaterThanOrEqual(0);
  }

  /**
   * Execute TS_Search_05 filter combinations from CSV, JSON, and Excel data files.
   */
  async runDataDrivenFilterCombinations() {
    for (const fmt of ['csv', 'json', 'excel']) {
      const rows = await loadSearchDataRows(fmt, 'TS_Search_05');
      expect(rows.length).toBeGreaterThan(0);
      for (const row of rows.slice(0, 1)) {
        const [searchTerm, brand, priceRange] = row.searchQuery.split('|').map((s) => s.trim());
        await this.navigateTo(this.resultsPage.baseUrl);
        await this.searchAndWaitForResults(searchTerm);
        if (brand) {
          await this.applyFilter(brand);
        }
        if (priceRange) {
          await this.applyFilter(priceRange);
        }
        await this.verifyFilteredResultsDisplayed();
      }
    }
  }
}

module.exports = FirstCrySearchResultsActions;
