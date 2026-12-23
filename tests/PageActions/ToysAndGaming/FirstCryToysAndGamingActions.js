const { expect } = require('@playwright/test');
const FirstCryStoreActions = require('../../BaseLibrary/FirstCryStoreActions');
const FirstCryToysAndGamingPage = require('../../PageObjects/ToysAndGaming/FirstCryToysAndGamingPage');
const { readCsvRows } = require('../../../BDD/utils/dataReader');

/**
 * Page Actions for FirstCry Toys and Gaming scenarios (TS_TOYS_01).
 */
class FirstCryToysAndGamingActions extends FirstCryStoreActions {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    const toysPage = new FirstCryToysAndGamingPage(page);
    super(page, toysPage, toysPage.toysUrl);
    this.toysPage = toysPage;
    this.priceBucketResults = [];
    this.invalidBrandCounts = [];
    this.recoveredBrandLabels = [];
    this.scrolledCardCount = 0;
    this.curatedCardCount = 0;
    this.urlBeforeClear = '';
    this.urlAfterClear = '';
  }

  /**
   * Open the Toys and Gaming landing page and wait for product cards and scripts to settle.
   */
  async openToysPage() {
    this.startAssetErrorMonitoring();
    await this.openCategoryPage();
    await this.toysPage.productCards.first().waitFor({ state: 'visible', timeout: 15000 });
    await this.page.waitForLoadState('load', { timeout: 15000 }).catch(() => {});
    await this.page.waitForLoadState('networkidle', { timeout: 8000 }).catch(() => {});
  }

  /**
   * Verify Toys static page heading, initial 20 product cards, filters, and sort combobox.
   * @param {string} expectedHeading
   * @param {number} expectedCount
   */
  async verifyStaticPageElements(expectedHeading, expectedCount) {
    await expect(this.toysPage.pageHeading).toBeVisible();
    expect(await this.getText(this.toysPage.pageHeading)).toContain(expectedHeading);
    await expect.poll(async () => await this.toysPage.productCards.count(), { timeout: 10000 }).toBe(expectedCount);
  }

  /**
   * Verify price filter, skills filter, and sort combobox are visible on the Toys page.
   */
  async verifyFiltersAndSortVisible() {
    await this.toysPage.priceFilterSearch.scrollIntoViewIfNeeded();
    await expect(this.toysPage.priceFilterSearch).toBeVisible();
    await this.toysPage.skillFilterSearch.scrollIntoViewIfNeeded();
    await expect(this.toysPage.skillFilterSearch).toBeVisible();
    await this.toysPage.sortDropdown.scrollIntoViewIfNeeded();
    await expect(this.toysPage.sortDropdown).toBeVisible();
  }

  /**
   * Wait for product grid count to stabilize after a filter AJAX re-render.
   */
  async waitForGridToSettle() {
    let previous = -1;
    for (let i = 0; i < 8; i++) {
      await this.page.waitForTimeout(300);
      const current = await this.toysPage.productCards.count();
      if (current === previous && current > 0) {
        return;
      }
      previous = current;
    }
  }

  /**
   * Click a sidebar filter checkbox link and wait for filter API and URL hash update.
   * @param {string} label
   */
  async applySidebarFilter(label) {
    const link = this.toysPage.filterCheckboxLink(label);
    await link.waitFor({ state: 'attached', timeout: 15000 });
    const prevHash = this.getCurrentUrl().split('#')[1] || '';
    const filterApiPromise = this.page
      .waitForResponse((res) => res.url().includes('GetSearchResultProductsFilters'), {
        timeout: 15000,
      })
      .catch(() => null);

    await link.evaluate((el) => el.click());
    const response = await filterApiPromise;
    if (response) {
      await response.finished().catch(() => {});
    }
    await expect
      .poll(() => this.getCurrentUrl().split('#')[1] || '', { timeout: 15000 })
      .not.toBe(prevHash);
    await this.waitForGridToSettle();
  }

  /**
   * Click Clear All to reset active sidebar filters and wait for grid/hash update.
   */
  async clearAllFilters() {
    const prevHash = this.getCurrentUrl().split('#')[1] || '';
    const filterApiPromise = this.page
      .waitForResponse((res) => res.url().includes('GetSearchResultProductsFilters'), {
        timeout: 15000,
      })
      .catch(() => null);

    await this.toysPage.clearAllLink.waitFor({ state: 'attached', timeout: 10000 });
    await this.toysPage.clearAllLink.evaluate((el) => el.click());
    await filterApiPromise;
    await expect
      .poll(() => this.getCurrentUrl().split('#')[1] || '', { timeout: 15000 })
      .not.toBe(prevHash);
    await this.page.waitForTimeout(400);
  }

  /**
   * Filter Toys by every price range bucket in the CSV fixture and collect sample sale prices.
   * @param {string} [relativePath='BDD/TestData/ToysAndGaming/toysPriceBuckets.csv']
   */
  async filterByPriceBucketsFromCsv(
    relativePath = 'BDD/TestData/ToysAndGaming/toysPriceBuckets.csv'
  ) {
    const { rows } = readCsvRows(relativePath);
    this.priceBucketResults = [];

    for (let idx = 0; idx < rows.length; idx++) {
      const [priceLabel, minStr, maxStr] = rows[idx];
      if (idx > 0) {
        await this.openToysPage();
      }
      await this.applySidebarFilter(priceLabel);
      await this.toysPage.inStockSalePrices.first().waitFor({ state: 'visible', timeout: 15000 });
      const rawPrices = (await this.toysPage.inStockSalePrices.allInnerTexts()).slice(0, 8);
      const samplePrices = rawPrices
        .map((txt) => parseFloat(txt.replace(/[^\d.]/g, '')))
        .filter((num) => !Number.isNaN(num));

      this.priceBucketResults.push({
        priceLabel,
        minPrice: parseFloat(minStr),
        maxPrice: parseFloat(maxStr),
        samplePrices,
      });
    }
  }

  /**
   * Assert every collected sample sale price falls within its CSV price bucket range.
   */
  verifyPriceBucketsInRange() {
    expect(this.priceBucketResults.length).toBeGreaterThan(0);
    for (const bucket of this.priceBucketResults) {
      expect(
        bucket.samplePrices.length,
        `Expected sample prices for bucket "${bucket.priceLabel}"`
      ).toBeGreaterThan(0);
      for (const price of bucket.samplePrices) {
        expect(
          price,
          `Price ${price} out of range [${bucket.minPrice}, ${bucket.maxPrice}] for "${bucket.priceLabel}"`
        ).toBeGreaterThanOrEqual(bucket.minPrice);
        expect(
          price,
          `Price ${price} out of range [${bucket.minPrice}, ${bucket.maxPrice}] for "${bucket.priceLabel}"`
        ).toBeLessThanOrEqual(bucket.maxPrice);
      }
    }
  }

  /**
   * Type a query into the Search By Brand sidebar box and return visible option count.
   * @param {string} query
   * @returns {Promise<number>}
   */
  async searchBrandSidebar(query) {
    const input = this.toysPage.brandFilterSearch;
    await input.waitFor({ state: 'visible', timeout: 15000 });
    await input.scrollIntoViewIfNeeded();
    await input.fill(query);
    await input.dispatchEvent('keyup');
    await this.page.waitForTimeout(350);
    return this.toysPage.visibleBrandOptions().count();
  }

  /**
   * Search a list of invalid brand queries and record the visible brand checkbox counts.
   * @param {string[]} queries
   */
  async searchInvalidBrandQueries(queries) {
    this.invalidBrandCounts = [];
    for (const query of queries) {
      const count = await this.searchBrandSidebar(query);
      this.invalidBrandCounts.push({ query, count });
    }
  }

  /**
   * Assert all invalid brand queries returned zero visible checkboxes.
   */
  verifyZeroInvalidBrandMatches() {
    expect(this.invalidBrandCounts.length).toBeGreaterThan(0);
    for (const entry of this.invalidBrandCounts) {
      expect(entry.count, `Expected 0 brand matches for "${entry.query}"`).toBe(0);
    }
  }

  /**
   * Recover the brand sidebar search with a valid brand query and collect visible labels.
   * @param {string} query
   */
  async recoverBrandSidebar(query) {
    await this.searchBrandSidebar(query);
    this.recoveredBrandLabels = await this.toysPage
      .visibleBrandOptions()
      .evaluateAll((els) => els.map((el) => (el.innerText || '').trim().replace(/\s+/g, ' ')));
  }

  /**
   * Assert matching brand options reappeared in the Toys brand sidebar.
   * @param {string} [expectedBrand='Ratnas']
   */
  verifyRecoveredBrandMatches(expectedBrand = 'Ratnas') {
    expect(this.recoveredBrandLabels.length).toBeGreaterThan(0);
    expect(
      this.recoveredBrandLabels.some((label) =>
        label.toLowerCase().includes(expectedBrand.toLowerCase())
      ),
      `Expected recovered brand list to include "${expectedBrand}", got ${JSON.stringify(this.recoveredBrandLabels)}`
    ).toBe(true);
  }

  /**
   * Scroll down the Toys product grid to trigger infinite-scroll loading of the next batch (20 -> 40+).
   */
  async scrollDownForNextBatch() {
    const initialCount = await this.toysPage.productCards.count();
    expect(initialCount).toBeGreaterThanOrEqual(20);

    for (let attempt = 0; attempt < 4; attempt++) {
      await this.page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      await this.page.waitForTimeout(1500);
      this.scrolledCardCount = await this.toysPage.productCards.count();
      if (this.scrolledCardCount >= 40) {
        break;
      }
    }
  }

  /**
   * Assert Toys grid loaded at least the expected card count after scrolling.
   * @param {number} [minCount=40]
   */
  verifyScrolledBatchCount(minCount = 40) {
    expect(this.scrolledCardCount).toBeGreaterThanOrEqual(minCount);
  }

  /**
   * Apply a narrow curated collection filter (e.g., "Only On FC") and record product card count.
   * @param {string} collectionLabel
   */
  async applyCuratedCollectionFilter(collectionLabel) {
    await this.applySidebarFilter(collectionLabel);
    this.curatedCardCount = await this.toysPage.productCards.count();
  }

  /**
   * Assert the curated collection renders between min and max cards (inclusive).
   * @param {number} [minCount=1]
   * @param {number} [maxCount=5]
   */
  verifyCuratedCardBounds(minCount = 1, maxCount = 5) {
    expect(this.curatedCardCount).toBeGreaterThanOrEqual(minCount);
    expect(this.curatedCardCount).toBeLessThanOrEqual(maxCount);
  }

  /**
   * Select a sort option from the Sort by dropdown and wait for URL hash and label to update.
   * @param {string} sortLabel
   */
  async selectSortOption(sortLabel) {
    await this.toysPage.sortDropdown.scrollIntoViewIfNeeded();
    await this.toysPage.sortDropdown.hover().catch(() => {});
    await this.clickElement(this.toysPage.sortDropdown);
    const appeared = await this.toysPage.sortVisibleOptions
      .first()
      .waitFor({ state: 'visible', timeout: 5000 })
      .then(() => true)
      .catch(() => false);
    if (!appeared) {
      await this.toysPage.sortDropdown.click({ force: true });
      await this.toysPage.sortVisibleOptions.first().waitFor({ state: 'visible', timeout: 10000 });
    }

    const option = this.toysPage.sortVisibleOptions.filter({ hasText: sortLabel }).first();
    const sortApiPromise = this.page
      .waitForResponse((res) => res.url().includes('SearchResult.svc'), { timeout: 10000 })
      .catch(() => null);
    await option.click();
    await sortApiPromise;
    await expect
      .poll(async () => await this.getText(this.toysPage.sortSelectedLabel), { timeout: 15000 })
      .toBe(sortLabel);
    await this.page.waitForTimeout(400);
  }

  /**
   * Filter Toys by skill, apply sort option, capture hash, then click Clear All and capture reset hash.
   * @param {string} skillLabel
   * @param {string} sortLabel
   */
  async filterBySkillSortAndClearAll(skillLabel, sortLabel) {
    await this.applySidebarFilter(skillLabel);
    await this.selectSortOption(sortLabel);
    this.urlBeforeClear = this.getCurrentUrl();
    await this.clearAllFilters();
    this.urlAfterClear = this.getCurrentUrl();
  }

  /**
   * Assert URL hash preserved skill and sort before Clear All, and Clear All reset the filter.
   * @param {string} skillToken
   * @param {string} sortToken
   */
  verifySkillSortAndClearAll(skillToken, sortToken) {
    expect(this.urlBeforeClear).toContain(skillToken);
    expect(this.urlBeforeClear).toContain(sortToken);
    expect(this.urlBeforeClear).toMatch(new RegExp(`(?:^|[#&])${skillToken}s?=[^&]+`));
    expect(this.urlAfterClear).not.toMatch(new RegExp(`(?:^|[#&])${skillToken}s?=[^&]+`));
    expect(this.urlAfterClear).not.toContain(sortToken);
  }
}

module.exports = FirstCryToysAndGamingActions;
