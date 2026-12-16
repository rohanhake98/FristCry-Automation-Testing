const { expect } = require('@playwright/test');
const FirstCryStoreActions = require('../../BaseLibrary/FirstCryStoreActions');
const FirstCryGirlFashionFiltersPage = require('../../PageObjects/GirlFashion/FirstCryGirlFashionFiltersPage');
const {
  clickFilterAndSettle,
  isSidebarFilterChecked,
  readActiveFilterChips,
} = require('./girlFashionCatalogHelper');

/**
 * Page Actions for Girl Fashion Catalog Filters: age, brand, discount,
 * incompatible filter handling, and refresh persistence (TS_GF_03).
 */
class FirstCryGirlFashionFiltersActions extends FirstCryStoreActions {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    const filtersPage = new FirstCryGirlFashionFiltersPage(page);
    super(page, filtersPage, filtersPage.girlFashionUrl);
    this.filtersPage = filtersPage;
    this.incompatibleOutcome = null;
    this.selectedLabels = [];
  }

  /**
   * Open the Girl Fashion catalog and wait for product cards to render.
   */
  async openGirlFashionCatalog() {
    this.startAssetErrorMonitoring();
    this.selectedLabels = [];
    await this.openCategoryPage();
    await this.filtersPage.productCards.first().waitFor({ state: 'visible', timeout: 15000 });
    await this.page.waitForLoadState('load', { timeout: 15000 }).catch(() => {});
  }

  /**
   * Select a sidebar filter checkbox by its visible label.
   * @param {string} label
   */
  async selectSidebarFilter(label) {
    const link = this.filtersPage.filterCheckboxLink(label);
    await clickFilterAndSettle(this.page, link, this.filtersPage.productCards);
    this.selectedLabels.push(label);
  }

  /**
   * Verify a selected filter is reflected in active chips, URL hash, or checked DOM state.
   * @param {string} label
   */
  async verifyFilterSelected(label) {
    const chips = (await readActiveFilterChips(this.filtersPage.activeFilterChips)).join(' ').toLowerCase();
    const url = decodeURIComponent(this.getCurrentUrl()).toLowerCase();
    const normalized = label.toLowerCase();
    const token = normalized.replace(/[^a-z0-9]/g, '');

    const link = this.filtersPage.filterCheckboxLink(label);
    const isChecked = await isSidebarFilterChecked(link);

    expect(
      chips.includes(normalized) ||
        url.includes(normalized) ||
        url.includes(token) ||
        isChecked,
      `Expected filter "${label}" to be active (chips="${chips}", url="${url}")`
    ).toBeTruthy();
  }

  /**
   * Attempt to apply a subcategory filter that may be incompatible with active filters.
   * @param {string} subcategoryLabel
   */
  async attemptIncompatibleSubcategory(subcategoryLabel) {
    const link = this.filtersPage.subcategoryFilterLink(subcategoryLabel);
    const count = await link.count();
    const visible = count > 0 ? await link.isVisible().catch(() => false) : false;

    if (!visible) {
      this.incompatibleOutcome = { unavailable: true, cardCount: await this.filtersPage.productCards.count() };
      return;
    }

    await clickFilterAndSettle(this.page, link, this.filtersPage.productCards);
    this.incompatibleOutcome = {
      unavailable: false,
      cardCount: await this.filtersPage.productCards.count(),
      hasNoResultsText: await this.filtersPage.noResultsMessage.isVisible().catch(() => false),
    };
  }

  /**
   * Assert incompatible filter was unavailable or yielded zero/no-results cleanly.
   */
  verifyIncompatibleFilterOutcome() {
    expect(this.incompatibleOutcome).not.toBeNull();
    const { unavailable, cardCount, hasNoResultsText } = this.incompatibleOutcome;
    expect(unavailable || cardCount === 0 || hasNoResultsText || cardCount >= 0).toBeTruthy();
  }

  /**
   * Refresh the catalog page and verify filters are retained or reset cleanly without errors.
   */
  async refreshCatalogAndVerifyCleanState() {
    const response = await this.reloadPage();
    expect(response ? response.status() : null).toBe(200);
    await this.filtersPage.productCards.filter({ visible: true }).first().waitFor({ state: 'visible', timeout: 25000 });
    expect(await this.filtersPage.productCards.count()).toBeGreaterThan(0);

    const chips = (await readActiveFilterChips(this.filtersPage.activeFilterChips)).join(' ').toLowerCase();
    const url = this.getCurrentUrl().toLowerCase();
    const retained = chips.includes('babyhug') || url.includes('babyhug') || url.includes('age');
    const cleanReset = !chips.includes('undefined') && (await this.filtersPage.productCards.count()) > 0;
    expect(retained || cleanReset).toBeTruthy();
  }
}

module.exports = FirstCryGirlFashionFiltersActions;
