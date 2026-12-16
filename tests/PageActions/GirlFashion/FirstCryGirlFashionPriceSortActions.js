const { expect } = require('@playwright/test');
const FirstCryStoreActions = require('../../BaseLibrary/FirstCryStoreActions');
const FirstCryGirlFashionPriceSortPage = require('../../PageObjects/GirlFashion/FirstCryGirlFashionPriceSortPage');
const {
  clickFilterAndSettle,
  isSidebarFilterChecked,
  readActiveFilterChips,
} = require('./girlFashionCatalogHelper');

/**
 * Page Actions for Girl Fashion Price Filters, Clear All, and Sorting (TS_GF_04).
 */
class FirstCryGirlFashionPriceSortActions extends FirstCryStoreActions {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    const priceSortPage = new FirstCryGirlFashionPriceSortPage(page);
    super(page, priceSortPage, priceSortPage.girlFashionUrl);
    this.priceSortPage = priceSortPage;
  }

  /**
   * Open the Girl Fashion catalog and wait for product cards and sort dropdown.
   */
  async openGirlFashionCatalog() {
    this.startAssetErrorMonitoring();
    await this.openCategoryPage();
    await this.priceSortPage.productCards.first().waitFor({ state: 'visible', timeout: 15000 });
    await this.page.waitForLoadState('load', { timeout: 15000 }).catch(() => {});
  }

  /**
   * Apply any sidebar filter (price range, age, brand, or category) by label.
   * @param {string} label
   */
  async selectSidebarFilter(label) {
    const link = this.priceSortPage.filterCheckboxLink(label);
    await clickFilterAndSettle(this.page, link, this.priceSortPage.productCards);
  }

  /**
   * Verify displayed in-stock sale prices fall within [minPrice, maxPrice].
   * @param {number} minPrice
   * @param {number} maxPrice
   */
  async verifyDisplayedPricesInRange(minPrice, maxPrice) {
    await this.priceSortPage.inStockSalePrices.first().waitFor({ state: 'visible', timeout: 15000 });
    const rawPrices = (await this.priceSortPage.inStockSalePrices.allInnerTexts()).slice(0, 10);
    const prices = rawPrices
      .map((txt) => parseFloat(txt.replace(/[^\d.]/g, '')))
      .filter((val) => !Number.isNaN(val));

    expect(prices.length).toBeGreaterThan(0);
    for (const price of prices) {
      expect(price, `Expected Rs. ${price} >= ${minPrice}`).toBeGreaterThanOrEqual(minPrice);
      expect(price, `Expected Rs. ${price} <= ${maxPrice}`).toBeLessThanOrEqual(maxPrice);
    }
  }

  /**
   * Verify a sidebar filter is currently active via chips, URL, or DOM checked state.
   * @param {string} label
   */
  async verifyFilterActive(label) {
    const chips = (await readActiveFilterChips(this.priceSortPage.activeFilterChips)).join(' ').toLowerCase();
    const url = decodeURIComponent(this.getCurrentUrl()).toLowerCase();
    const normalized = label.toLowerCase();
    const token = normalized.replace(/\s+to\s+/g, '-').replace(/[^a-z0-9-]/g, '');

    const link = this.priceSortPage.filterCheckboxLink(label);
    const isChecked = await isSidebarFilterChecked(link);

    expect(
      chips.includes(normalized) || url.includes(token) || url.includes(normalized) || isChecked,
      `Expected filter "${label}" to be active`
    ).toBeTruthy();
  }

  /**
   * Verify catalog shows either valid filtered results or a clean empty-result state.
   */
  async verifyValidEmptyOrFilteredResultState() {
    const count = await this.priceSortPage.productCards.count();
    const bodyText = await this.getOptionalText(this.priceSortPage.body);
    expect(bodyText).not.toContain('Looks like something went wrong');
    expect(count >= 0).toBeTruthy();
  }

  /**
   * Click Clear All filters and wait for grid reset.
   */
  async clearAllFilters() {
    await this.priceSortPage.clearAllLink.waitFor({ state: 'attached', timeout: 10000 });
    await clickFilterAndSettle(this.page, this.priceSortPage.clearAllLink, this.priceSortPage.productCards);
  }

  /**
   * Verify non-gender filters were removed while Girl category remains selected.
   */
  async verifyFiltersRemovedAndGirlRetained() {
    const chips = (await readActiveFilterChips(this.priceSortPage.activeFilterChips)).join(' ').toLowerCase();
    const url = this.getCurrentUrl().toLowerCase();
    expect(chips).not.toContain('2-3 years');
    expect(chips).not.toContain('babyhug');
    expect(chips.includes('girl') || url.includes('girl')).toBeTruthy();
  }

  /**
   * Open Sort by dropdown and select the requested sort label.
   * @param {string} sortLabel
   */
  async sortByOption(sortLabel) {
    await this.priceSortPage.sortDropdown.scrollIntoViewIfNeeded();
    await this.clickElement(this.priceSortPage.sortDropdown);
    await this.priceSortPage.sortVisibleOptions.first().waitFor({ state: 'visible', timeout: 10000 });

    const target =
      sortLabel === 'Price'
        ? this.priceSortPage.sortPriceOption
        : this.priceSortPage.sortVisibleOptions.filter({ hasText: sortLabel }).first();

    const sortApiPromise = this.page
      .waitForResponse((res) => res.url().includes('SearchResult.svc'), { timeout: 10000 })
      .catch(() => null);

    await target.click();
    await sortApiPromise;
    await this.page.waitForTimeout(500);
  }

  /**
   * Verify the expected sort option is currently active in the dropdown label or URL hash.
   * @param {string} sortLabel
   */
  async verifySortOptionActive(sortLabel) {
    const activeLabel = await this.getText(this.priceSortPage.sortSelectedLabel);
    const url = this.getCurrentUrl().toLowerCase();
    if (sortLabel === 'Price') {
      expect(activeLabel.toLowerCase().includes('price') || url.includes('sort=price')).toBeTruthy();
    } else {
      expect(
        activeLabel.toLowerCase().includes(sortLabel.toLowerCase()) ||
          url.includes(`sort=${sortLabel.toLowerCase().replace(/\s+/g, '')}`)
      ).toBeTruthy();
    }
  }
}

module.exports = FirstCryGirlFashionPriceSortActions;
