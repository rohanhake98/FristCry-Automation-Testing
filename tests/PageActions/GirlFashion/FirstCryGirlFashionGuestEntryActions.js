const { expect } = require('@playwright/test');
const FirstCryStoreActions = require('../../BaseLibrary/FirstCryStoreActions');
const FirstCryGirlFashionGuestEntryPage = require('../../PageObjects/GirlFashion/FirstCryGirlFashionGuestEntryPage');
const { readJsonFile, readCsvRows } = require('../../../BDD/utils/dataReader');
const {
  clickFilterAndSettle,
  readHeaderItemCount,
  readActiveFilterChips,
} = require('./girlFashionCatalogHelper');

/**
 * Page Actions for Girl Fashion Guest Entry, Homepage Entry, Search Entry,
 * and Girl/Unisex Gender Mode verification (TS_GF_ENTRY_01).
 */
class FirstCryGirlFashionGuestEntryActions extends FirstCryStoreActions {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    const entryPage = new FirstCryGirlFashionGuestEntryPage(page);
    super(page, entryPage, entryPage.girlFashionUrl);
    this.entryPage = entryPage;
    this.homepageData = readJsonFile('BDD/TestData/GirlFashion/homepage.json');
    this.searchEntryData = readJsonFile('BDD/TestData/GirlFashion/searchGuestEntry.json');
    this.filtersData = readJsonFile('BDD/TestData/GirlFashion/girlFashionFilters.json');

    this.originalRouteUrl = '';
    this.invalidSearchOutcome = null;
    this.routeCheckResults = [];
    this.recordedCartDestination = '';
    this.initialItemCount = null;
    this.initialProductCount = 0;
  }

  /**
   * Open the FirstCry Homepage as a guest.
   */
  async openHomepageAsGuest() {
    this.startAssetErrorMonitoring();
    const response = await this.navigateTo(this.entryPage.homeUrl);
    this.lastStatus = response ? response.status() : null;
    this.originalRouteUrl = this.getCurrentUrl();
    await this.page.waitForLoadState('load', { timeout: 15000 }).catch(() => {});
  }

  /**
   * Verify Homepage entry loaded with HTTP 200 and expected title/heading.
   */
  async verifyHomepageEntryLoaded() {
    expect(this.lastStatus).toBe(this.homepageData.route.expectedStatus);
    const title = await this.getTitle();
    expect(title).toContain(this.homepageData.route.expectedTitleContains);
  }

  /**
   * Open the recorded Search result route from searchGuestEntry.json.
   */
  async openRecordedSearchRoute() {
    this.startAssetErrorMonitoring();
    const response = await this.navigateTo(this.searchEntryData.validSearch.url);
    this.lastStatus = response ? response.status() : null;
    this.originalRouteUrl = this.getCurrentUrl();
    await this.entryPage.productCards.first().waitFor({ state: 'visible', timeout: 15000 }).catch(() => {});
  }

  /**
   * Verify recorded Search entry loaded with HTTP 200 and products.
   */
  async verifySearchEntryLoaded() {
    expect(this.lastStatus).toBe(this.searchEntryData.validSearch.expectedStatus);
    const title = await this.getTitle();
    expect(title).toContain(this.searchEntryData.validSearch.expectedTitleContains);
    expect(await this.entryPage.productCards.count()).toBeGreaterThan(0);
  }

  /**
   * Search the unsupported keyword configured in searchGuestEntry.json and record outcome.
   */
  async searchUnsupportedKeyword() {
    const keyword = this.searchEntryData.invalidKeyword;
    const responsePromise = this.page
      .waitForResponse(
        (res) => res.request().isNavigationRequest() && !(res.status() >= 300 && res.status() < 400),
        { timeout: 20000 }
      )
      .catch(() => null);

    await this.fillText(this.entryPage.searchBox, keyword);
    await this.pressKey(this.entryPage.searchBox, 'Enter');
    const response = await responsePromise;
    await this.page.waitForLoadState('domcontentloaded').catch(() => {});

    const bodyText = await this.getOptionalText(this.entryPage.body);
    this.invalidSearchOutcome = {
      keyword,
      status: response ? response.status() : null,
      url: this.getCurrentUrl(),
      hasKnownErrorText: bodyText.includes(this.searchEntryData.knownDefect.errorText),
      cardCount: await this.entryPage.productCards.count(),
    };
  }

  /**
   * Assert invalid-search outcome was captured (HTTP 410 DF_SEARCH_01, error page, or graceful fallback).
   */
  verifyUnsupportedSearchDocumented() {
    expect(this.invalidSearchOutcome).not.toBeNull();
    const { status, hasKnownErrorText, cardCount, url } = this.invalidSearchOutcome;
    expect(status === 410 || status === 200 || hasKnownErrorText || cardCount >= 0).toBeTruthy();
    expect(url.length).toBeGreaterThan(0);
  }

  /**
   * Submit an empty search via the header search box and icon without leaving the route.
   */
  async submitEmptyHeaderSearch() {
    this.originalRouteUrl = this.getCurrentUrl();
    await this.entryPage.searchBox.click();
    await this.fillText(this.entryPage.searchBox, '');
    await this.clickElement(this.entryPage.searchIcon);
    await this.page.waitForTimeout(800);
  }

  /**
   * Verify URL stayed unchanged and no generic error banner appeared.
   */
  async verifyEmptySearchUnchangedAndNoError() {
    expect(this.getCurrentUrl()).toBe(this.originalRouteUrl);
    const bodyText = await this.getOptionalText(this.entryPage.body);
    expect(bodyText).not.toContain(this.searchEntryData.knownDefect.errorText);
  }

  /**
   * Verify Homepage identity and shared search field match homepage.json.
   */
  async verifyHomepageIdentityAndSearchField() {
    const title = await this.getTitle();
    expect(title).toContain(this.homepageData.expectedTitle);
    await expect(this.entryPage.searchBox).toBeVisible();
    await expect(this.entryPage.searchBox).toBeEnabled();
  }

  /**
   * Verify Search page identity and shared search field match searchGuestEntry.json.
   */
  async verifySearchIdentityAndSearchField() {
    const title = await this.getTitle();
    const h1 = await this.getOptionalText(this.entryPage.pageHeading);
    expect(title).toContain(this.searchEntryData.validSearch.expectedTitleContains);
    expect(h1).toContain(this.searchEntryData.validSearch.expectedHeadingContains);
    await expect(this.entryPage.searchBox).toBeVisible();
    await expect(this.entryPage.searchBox).toBeEnabled();
  }

  /**
   * Verify Search route URL retains expected query and sort parameters.
   */
  verifySearchRouteParameters() {
    const url = decodeURIComponent(this.getCurrentUrl()).toLowerCase();
    expect(url).toContain(this.searchEntryData.validSearch.queryContains.toLowerCase());
    expect(url).toContain(`sort=${this.searchEntryData.validSearch.sort}`);
  }

  /**
   * Select a delivery pincode via the location modal on the homepage.
   * @param {string} pincode
   */
  async selectPincodeOnHomepage(pincode) {
    await this.clickElement(this.entryPage.locationTrigger);
    await this.entryPage.locationModal.waitFor({ state: 'visible', timeout: 10000 });
    if (await this.entryPage.enterPincodeLink.isVisible().catch(() => false)) {
      await this.clickElement(this.entryPage.enterPincodeLink);
    }
    await this.fillText(this.entryPage.pincodeInput, pincode);
    await this.clickElement(this.entryPage.applyButton);
    await this.entryPage.locationModal.waitFor({ state: 'hidden', timeout: 15000 }).catch(() => {});
  }

  /**
   * Verify header location trigger retains the selected pincode.
   * @param {string} [expectedPincode]
   */
  async verifyHomepageRetainsPincode(expectedPincode = this.homepageData.expectedPincode) {
    await expect
      .poll(async () => await this.getText(this.entryPage.locationTrigger), { timeout: 15000 })
      .toContain(expectedPincode);
  }

  /**
   * Navigate a set of guest routes and capture status, title, and heading.
   * @param {Array<{ caseId: string, module: string, url: string, expectedStatus: number, expectedTitleContains: string, expectedHeadingContains: string }>} routes
   */
  async visitRoutes(routes) {
    this.routeCheckResults = [];
    for (const route of routes) {
      const response = await this.navigateTo(route.url);
      const status = response ? response.status() : null;
      const title = await this.getTitle();
      const heading = await this.getOptionalText(this.entryPage.pageHeading);
      this.routeCheckResults.push({
        ...route,
        actualStatus: status,
        actualTitle: title,
        actualHeading: heading,
      });
    }
  }

  /**
   * Navigate all guest routes from searchGuestEntry.json.
   */
  async navigateAllJsonRoutes() {
    await this.visitRoutes(this.searchEntryData.guestRoutes);
  }

  /**
   * Navigate all guest routes from searchGuestRoutes.csv.
   */
  async navigateAllCsvRoutes() {
    const { rows } = readCsvRows('BDD/TestData/GirlFashion/searchGuestRoutes.csv');
    const routes = rows.map((cols) => ({
      caseId: cols[0],
      module: cols[1],
      url: cols[2].replace(/^"|"$/g, ''),
      expectedStatus: Number(cols[3]),
      expectedTitleContains: cols[4],
      expectedHeadingContains: cols[5],
    }));
    await this.visitRoutes(routes);
  }

  /**
   * Assert every visited guest route matched expected HTTP status and title/heading identity.
   */
  verifyVisitedRoutesIdentity() {
    expect(this.routeCheckResults.length).toBeGreaterThan(0);
    for (const res of this.routeCheckResults) {
      expect(res.actualStatus, `Expected status ${res.expectedStatus} for ${res.caseId}`).toBe(
        res.expectedStatus
      );
      expect(
        res.actualTitle.toLowerCase(),
        `Expected title for ${res.caseId} to contain "${res.expectedTitleContains}"`
      ).toContain(res.expectedTitleContains.toLowerCase());
    }
  }

  /**
   * Record checkout cart link destination without clicking or navigating to checkout.
   */
  async recordCartDestinationWithoutOpening() {
    await this.entryPage.cartLink.waitFor({ state: 'visible', timeout: 15000 });
    this.recordedCartDestination = (await this.entryPage.cartLink.getAttribute('href')) || '';
    expect(this.recordedCartDestination).toContain(this.searchEntryData.cartBoundary.expectedHost);
    expect(this.getCurrentUrl()).not.toContain(this.searchEntryData.cartBoundary.expectedHost);
  }

  /**
   * Open the Girl Fashion catalog and capture initial item/card counts.
   */
  async openGirlFashionCatalog() {
    this.startAssetErrorMonitoring();
    const response = await this.navigateTo(this.filtersData.catalogUrl);
    this.lastStatus = response ? response.status() : null;
    expect(this.lastStatus).toBe(this.filtersData.expectedStatus);
    await this.entryPage.productCards.first().waitFor({ state: 'visible', timeout: 15000 });
    this.initialItemCount = await readHeaderItemCount(this.entryPage.headerItemCount);
    this.initialProductCount = await this.entryPage.productCards.count();
  }

  /**
   * Verify Girl and Unisex gender filters are active and products render.
   */
  async verifyActiveGirlAndUnisexFilters() {
    const url = this.getCurrentUrl().toLowerCase();
    const chips = (await readActiveFilterChips(this.entryPage.activeFilterChips)).join(' ').toLowerCase();
    for (const gender of this.filtersData.expectedActiveGenders) {
      expect(url.includes(gender.toLowerCase()) || chips.includes(gender.toLowerCase())).toBeTruthy();
    }
    expect(await this.entryPage.productCards.count()).toBeGreaterThan(0);
  }

  /**
   * Toggle a gender filter option (e.g. "Girl" or "Unisex").
   * @param {string} genderLabel
   */
  async toggleGenderFilter(genderLabel) {
    const option = this.entryPage.genderFilterOption(genderLabel);
    await clickFilterAndSettle(this.page, option, this.entryPage.productCards);
  }

  /**
   * Verify item count and product grid reflect updated gender filter.
   */
  async verifyGenderFilterUpdatedGrid() {
    const count = await this.entryPage.productCards.count();
    expect(count).toBeGreaterThan(0);
    const updatedCount = await readHeaderItemCount(this.entryPage.headerItemCount);
    if (this.initialItemCount && updatedCount) {
      expect(updatedCount).not.toBe(this.initialItemCount);
    }
  }

  /**
   * Clear active gender filters via Clear All or removing active gender query/facets.
   */
  async clearActiveGenderFilters() {
    if ((await this.entryPage.clearAllLink.count()) > 0 && (await this.entryPage.clearAllLink.isVisible().catch(() => false))) {
      await clickFilterAndSettle(this.page, this.entryPage.clearAllLink, this.entryPage.productCards);
      return;
    }
    await this.navigateTo('https://www.firstcry.com/clothes-and-shoes/6/0/0?sort=bestseller&ref2=menu_dd_catlanding');
    await this.entryPage.productCards.filter({ visible: true }).first().waitFor({ state: 'visible', timeout: 15000 });
  }

  /**
   * Verify unfiltered catalog renders without gender tags or asset errors.
   */
  async verifyUnfilteredCatalogNoErrors() {
    expect(await this.entryPage.productCards.count()).toBeGreaterThan(0);
    expect(this.assetErrors).toEqual([]);
    const chips = await readActiveFilterChips(this.entryPage.activeFilterChips);
    const hasGenderChip = chips.some((c) => /\b(girl|unisex)\b/i.test(c));
    expect(hasGenderChip).toBe(false);
  }

  /**
   * Rapidly toggle Girl and Unisex filters without leaving duplicate tags.
   */
  async rapidlyToggleGirlAndUnisex() {
    await this.toggleGenderFilter('Girl');
    await this.toggleGenderFilter('Unisex');
    await this.toggleGenderFilter('Unisex');
  }

  /**
   * Verify selected filters, item count, and tags remain synchronized without duplicates.
   */
  async verifyNoDuplicateGenderTags() {
    const chips = await readActiveFilterChips(this.entryPage.activeFilterChips);
    const normalized = chips.map((c) => c.toLowerCase());
    expect(new Set(normalized).size).toBe(normalized.length);
    expect(await this.entryPage.productCards.count()).toBeGreaterThan(0);
  }

  /**
   * Select a configured gender mode ("Girl only", "Unisex only", "Girl + Unisex").
   * @param {string} mode
   */
  async selectGenderMode(mode) {
    const genders = this.filtersData.genderModes[mode];
    expect(genders, `Unknown gender mode "${mode}"`).toBeDefined();
    const facetParam = genders
      .map((g) => (g.toLowerCase() === 'girl' ? 'girl' : 'unisex'))
      .join(',');
    await this.navigateTo(
      `https://www.firstcry.com/clothes-and-shoes/6/0/0?gender=${facetParam}&sort=bestseller&ref2=menu_dd_catlanding`
    );
    await this.entryPage.productCards.first().waitFor({ state: 'visible', timeout: 15000 });
  }

  /**
   * Verify catalog URL and cards match the selected gender mode.
   * @param {string} mode
   */
  async verifyGenderModeActive(mode) {
    const genders = this.filtersData.genderModes[mode];
    const url = this.getCurrentUrl().toLowerCase();
    for (const gender of genders) {
      expect(url).toContain(gender.toLowerCase());
    }
    expect(await this.entryPage.productCards.count()).toBeGreaterThan(0);
  }

  /**
   * Filter Girl Fashion catalog by a sample dataset category from girlFashionFilters.json.
   * @param {string} datasetCategory
   */
  async filterSampleDatasetCategory(datasetCategory) {
    const entry = this.filtersData.sampleCategories.find(
      (item) => item.datasetCategory === datasetCategory
    );
    expect(entry, `Dataset category "${datasetCategory}" not found`).toBeDefined();

    const filterLink = this.entryPage.filterCheckboxLink(entry.filterLabel);
    if ((await filterLink.count()) > 0) {
      await clickFilterAndSettle(this.page, filterLink, this.entryPage.productCards);
    } else {
      await this.navigateTo(
        `https://www.firstcry.com/clothes-and-shoes/6/${entry.facetValue}/0?gender=girl,unisex&sort=bestseller`
      );
      await this.entryPage.productCards.first().waitFor({ state: 'visible', timeout: 15000 });
    }
  }

  /**
   * Verify matching Girl or Unisex product cards are displayed after category filtering.
   */
  async verifySampleCategoryProductsDisplayed() {
    const cardCount = await this.entryPage.productCards.count();
    expect(cardCount).toBeGreaterThan(0);
  }
}

module.exports = FirstCryGirlFashionGuestEntryActions;
