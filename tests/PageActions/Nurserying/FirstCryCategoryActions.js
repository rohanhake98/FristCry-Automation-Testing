const { expect } = require('@playwright/test');
const FirstCryStoreActions = require('../../BaseLibrary/FirstCryStoreActions');
const FirstCryCategoryPage = require('../../PageObjects/Nurserying/FirstCryCategoryPage');

/** Actions for category scenarios supplied in the Nurserying feature set. */
class FirstCryCategoryActions extends FirstCryStoreActions {
  constructor(page, categoryName, categoryUrl) {
    const pageObjects = new FirstCryCategoryPage(page, categoryUrl);
    super(page, pageObjects, categoryUrl);
    this.categoryName = categoryName;
    this.categoryPage = pageObjects;
  }

  async open() {
    const response = await this.navigateTo(this.categoryUrl);
    this.lastStatus = response ? response.status() : null;
    expect(this.lastStatus, `${this.categoryName} page should return HTTP 200`).toBe(200);
    if (this.categoryUrl.includes('/boutiques')) {
      await this.categoryPage.searchBox.waitFor({ state: 'visible', timeout: 15000 });
      await this.page.locator('img').first().waitFor({ state: 'visible', timeout: 15000 }).catch(() => {});
    } else {
      await this.categoryPage.productCards.first().waitFor({ state: 'visible', timeout: 15000 });
    }
  }

  async search(keyword) {
    await this.searchViaHeader(keyword);
  }

  async verifyListing() {
    if (this.categoryUrl.includes('/boutiques')) {
      const boutiqueVisuals = await this.page.locator('a[href*="boutique"] img, .list_block, .b_list, img').count();
      expect(boutiqueVisuals).toBeGreaterThan(0);
      return;
    }
    expect(await this.categoryPage.productCards.count()).toBeGreaterThan(0);
  }

  async verifySearchResults() {
    expect(this.lastStatus).toBe(200);
    expect(await this.categoryPage.productCards.count()).toBeGreaterThan(0);
  }

  async verifySearchBoxUsable() {
    expect(await this.categoryPage.searchBox.isVisible()).toBe(true);
    expect(await this.categoryPage.searchBox.isEnabled()).toBe(true);
    expect((await this.getTitle()).toLowerCase()).not.toContain('error');
    expect(this.getCurrentUrl()).not.toContain('chrome-error');
  }

  async runJsonSearches(filePath) {
    await this.searchKeywordsFromJson(filePath);
  }

  async runCsvSearches(filePath) {
    await this.searchKeywordsFromCsv(filePath);
  }
}

module.exports = FirstCryCategoryActions;
