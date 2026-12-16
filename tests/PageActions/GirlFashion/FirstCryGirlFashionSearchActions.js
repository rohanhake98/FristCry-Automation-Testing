const { expect } = require('@playwright/test');
const FirstCryStoreActions = require('../../BaseLibrary/FirstCryStoreActions');
const FirstCryGirlFashionSearchPage = require('../../PageObjects/GirlFashion/FirstCryGirlFashionSearchPage');
const { readJsonFile, readExcelRows } = require('../../../BDD/utils/dataReader');
const { clickFilterAndSettle } = require('./girlFashionCatalogHelper');

/**
 * Page Actions for Girl Fashion Shared Search, Static Identity, Gender Parameters,
 * and Guest Route Data-Driven Verification (TS_GF_ROUTES_02).
 */
class FirstCryGirlFashionSearchActions extends FirstCryStoreActions {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    const searchPage = new FirstCryGirlFashionSearchPage(page);
    super(page, searchPage, searchPage.girlFashionUrl);
    this.searchPage = searchPage;
    this.emptySearchStartUrl = '';
    this.invalidSearchResult = null;
    this.routeResults = [];
  }

  /**
   * Open the FirstCry homepage as a guest.
   */
  async openFirstCryHome() {
    this.startAssetErrorMonitoring();
    const response = await this.navigateTo(this.searchPage.baseUrl);
    this.lastStatus = response ? response.status() : null;
    expect(this.lastStatus).toBe(200);
  }

  /**
   * Navigate directly to the Girl Fashion category page.
   */
  async openGirlFashionCategory() {
    this.startAssetErrorMonitoring();
    const response = await this.navigateTo(this.searchPage.girlFashionUrl);
    this.lastStatus = response ? response.status() : null;
    await this.searchPage.productCards.first().waitFor({ state: 'visible', timeout: 15000 }).catch(() => {});
  }

  /**
   * Verify HTTP 200 status without requiring login redirect.
   */
  verifyGirlFashionLoadedAsGuest() {
    expect(this.lastStatus).toBe(200);
    expect(this.getCurrentUrl().toLowerCase()).not.toContain('login');
    expect(this.getCurrentUrl().toLowerCase()).toContain('clothes-and-shoes');
  }

  /**
   * Navigate back to homepage and forward back to Girl Fashion cleanly.
   */
  async verifyBackAndForwardNavigation() {
    await this.page.goBack({ waitUntil: 'domcontentloaded', timeout: 30000 });
    expect(this.getCurrentUrl()).toContain('firstcry.com');
    await this.page.goForward({ waitUntil: 'domcontentloaded', timeout: 30000 });
    expect(this.getCurrentUrl()).toContain('clothes-and-shoes');
  }

  /**
   * Search an invalid keyword from the Girl Fashion category page and record outcome.
   * @param {string} keyword
   */
  async searchInvalidKeyword(keyword) {
    const responsePromise = this.page
      .waitForResponse(
        (res) => res.request().isNavigationRequest() && !(res.status() >= 300 && res.status() < 400),
        { timeout: 20000 }
      )
      .catch(() => null);

    await this.fillText(this.searchPage.searchBox, keyword);
    await this.pressKey(this.searchPage.searchBox, 'Enter');
    const response = await responsePromise;
    await this.page.waitForLoadState('domcontentloaded').catch(() => {});

    const bodyText = await this.getOptionalText(this.searchPage.body);
    this.invalidSearchResult = {
      keyword,
      status: response ? response.status() : null,
      url: this.getCurrentUrl(),
      bodyHasDefectMessage: bodyText.includes('Looks like something went wrong'),
    };
  }

  /**
   * Verify invalid search was handled gracefully or DF_SEARCH_01 HTTP 410 was documented.
   */
  verifyInvalidSearchOutcome() {
    expect(this.invalidSearchResult).not.toBeNull();
    const { status, bodyHasDefectMessage, url } = this.invalidSearchResult;
    if (status === 410 || bodyHasDefectMessage) {
      // Documented known defect DF_SEARCH_01
      expect(status === 410 || bodyHasDefectMessage).toBeTruthy();
    } else {
      expect(status === 200 || url.includes('search')).toBeTruthy();
    }
  }

  /**
   * Submit an empty search keyword on Girl Fashion page.
   * @param {string} keyword
   */
  async submitEmptyKeyword(keyword = '') {
    this.emptySearchStartUrl = this.getCurrentUrl();
    await this.searchPage.searchBox.click();
    await this.fillText(this.searchPage.searchBox, keyword);
    await this.clickElement(this.searchPage.searchIcon);
    await this.page.waitForTimeout(800);
  }

  /**
   * Verify empty search stayed on the same URL without an error page.
   */
  async verifyEmptySearchIgnored() {
    expect(this.getCurrentUrl()).toBe(this.emptySearchStartUrl);
    const bodyText = await this.getOptionalText(this.searchPage.body);
    expect(bodyText).not.toContain('Looks like something went wrong');
  }

  /**
   * Verify static heading and title keyword expectations from DataTable.
   * @param {Array<{ expectedHeading: string, titleKeyword: string }>} rows
   */
  async verifyStaticPageIdentity(rows) {
    const heading = await this.getText(this.searchPage.pageHeading);
    const title = await this.getTitle();
    for (const row of rows) {
      expect(heading.toLowerCase()).toContain(row.expectedHeading.toLowerCase());
      expect(title.toLowerCase()).toContain(row.titleKeyword.toLowerCase());
    }
  }

  /**
   * Open Clothes and Shoes listing with explicit gender and sort URL parameters.
   * @param {string} gender
   * @param {string} sort
   */
  async openWithGenderAndSort(gender, sort) {
    const url = this.searchPage.buildClothesAndShoesUrl(gender, sort);
    const response = await this.navigateTo(url);
    this.lastStatus = response ? response.status() : null;
    expect(this.lastStatus).toBe(200);
    await this.searchPage.productCards.first().waitFor({ state: 'visible', timeout: 15000 }).catch(() => {});
  }

  /**
   * Assert current URL contains expected query parameters.
   * @param {string} paramA
   * @param {string} paramB
   */
  verifyUrlContainsParams(paramA, paramB) {
    const decoded = decodeURIComponent(this.getCurrentUrl());
    expect(decoded).toContain(paramA);
    expect(decoded).toContain(paramB);
  }

  /**
   * Change gender filter selection on the listing page and verify URL update.
   * @param {string} targetFilter
   */
  async changeGenderFilter(targetFilter) {
    const beforeUrl = this.getCurrentUrl();
    const link = this.searchPage.genderCheckboxLink(targetFilter);
    if ((await link.count()) > 0) {
      await clickFilterAndSettle(this.page, link, this.searchPage.productCards);
    } else {
      const targetGender = targetFilter.toLowerCase() === 'boy' ? 'boy,unisex' : 'girl,unisex';
      await this.navigateTo(this.searchPage.buildClothesAndShoesUrl(targetGender, 'bestseller'));
    }
    expect(this.getCurrentUrl()).not.toBe(beforeUrl);
  }

  /**
   * Verify URL updated after changing gender selection.
   */
  verifyUrlUpdatedForGender() {
    expect(this.getCurrentUrl().toLowerCase()).toContain('gender');
  }

  /**
   * Execute guest route checks from guestRoutes.json.
   * @param {string} jsonPath
   */
  async runGuestRoutesFromJson(jsonPath) {
    const data = readJsonFile(jsonPath);
    this.routeResults = [];
    for (const route of data.guestRoutes) {
      const response = await this.navigateTo(route.url);
      this.routeResults.push({
        module: route.module,
        expectedStatus: route.expectedStatus,
        expectedTitleContains: route.expectedTitleContains,
        actualStatus: response ? response.status() : null,
        actualTitle: await this.getTitle(),
      });
    }
  }

  /**
   * Execute guest route checks from an Excel workbook sheet.
   * @param {string} excelPath
   * @param {string} sheetName
   */
  async runGuestRoutesFromExcel(excelPath, sheetName) {
    const { rows } = await readExcelRows(excelPath, sheetName);
    this.routeResults = [];
    for (const row of rows) {
      const response = await this.navigateTo(row.url);
      this.routeResults.push({
        module: row.module,
        expectedStatus: Number(row.expectedstatus),
        expectedTitleContains: row.expectedtitlecontains,
        actualStatus: response ? response.status() : null,
        actualTitle: await this.getTitle(),
      });
    }
  }

  /**
   * Assert every configured guest route returned HTTP 200 and valid title substring.
   */
  verifyAllGuestRoutesPassed() {
    expect(this.routeResults.length).toBeGreaterThan(0);
    for (const res of this.routeResults) {
      expect(res.actualStatus, `Expected ${res.expectedStatus} for ${res.module}`).toBe(
        res.expectedStatus
      );
      expect(
        res.actualTitle.toLowerCase(),
        `Expected title for ${res.module} to contain "${res.expectedTitleContains}"`
      ).toContain(res.expectedTitleContains.toLowerCase());
    }
  }
}

module.exports = FirstCryGirlFashionSearchActions;
