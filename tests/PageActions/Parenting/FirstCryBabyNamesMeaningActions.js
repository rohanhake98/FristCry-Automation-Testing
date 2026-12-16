const { expect } = require('@playwright/test');
const BaseLibrary = require('../../BaseLibrary/BaseLibrary');
const FirstCryBabyNamesMeaningPage = require('../../PageObjects/Parenting/FirstCryBabyNamesMeaningPage');
const { readExcelRows } = require('../../../BDD/utils/dataReader');

/**
 * Page Actions for FirstCry Baby Names Meaning & Theme scenarios (TS_BabyNames_04).
 */
class FirstCryBabyNamesMeaningActions extends BaseLibrary {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    super(page);
    this.meaningPage = new FirstCryBabyNamesMeaningPage(page);
    this.lastStatus = null;
    this.meaningResults = [];
    this.excelResults = [];
  }

  /**
   * Navigate to the Baby Names Theme/Meaning landing page.
   */
  async openMeaningLandingPage() {
    const response = await this.navigateTo(this.meaningPage.themeUrl);
    this.lastStatus = response ? response.status() : null;
    expect(this.lastStatus).toBe(200);
  }

  /**
   * Open a specific meaning category page.
   * @param {string} meaning
   */
  async openMeaningCategory(meaning) {
    const response = await this.navigateTo(this.meaningPage.meaningUrl(meaning));
    this.lastStatus = response ? response.status() : null;
  }

  /**
   * Open the Theme index page.
   * Note: TC_BN_20 is @DeliberateFail because /theme/ is an index page with 0 direct name links.
   */
  async openThemeCategory() {
    const response = await this.navigateTo(this.meaningPage.themeUrl);
    this.lastStatus = response ? response.status() : null;
  }

  /**
   * Verify meaning names are displayed without an application error.
   */
  async verifyMeaningNamesDisplayed() {
    expect(this.lastStatus).toBe(200);
    const count = await this.meaningPage.nameLinks.count();
    expect(count).toBeGreaterThan(0);
  }

  /**
   * Browse multiple meaning categories from a DataTable.
   * @param {Array<Record<string, string>>} rows
   */
  async openMeaningCategories(rows) {
    this.meaningResults = [];
    for (const row of rows) {
      await this.openMeaningCategory(row.meaning);
      this.meaningResults.push({
        meaning: row.meaning,
        status: this.lastStatus,
        nameCount: await this.meaningPage.nameLinks.count(),
      });
    }
  }

  /**
   * Verify all selected meaning categories displayed names without an application error.
   */
  async verifyAllMeaningCategoriesDisplayed() {
    expect(this.meaningResults.length).toBeGreaterThan(0);
    for (const res of this.meaningResults) {
      expect(res.status).toBe(200);
      expect(res.nameCount).toBeGreaterThan(0);
    }
  }

  /**
   * Verify the meaning page remains in a usable guest state on boundary/unmatched inputs.
   */
  async verifyUsableGuestState() {
    expect(this.lastStatus).toBeLessThan(500);
    const bodyText = await this.page.locator('body').innerText();
    expect(bodyText.trim().length).toBeGreaterThan(50);
  }

  /**
   * Browse all meaning cases from an Excel worksheet.
   * @param {string} excelPath
   * @param {string} sheetName
   */
  async browseExcelMeaningCases(excelPath, sheetName) {
    const { rows } = await readExcelRows(excelPath, sheetName);
    expect(rows.length).toBeGreaterThan(0);
    this.excelResults = [];
    for (const row of rows) {
      await this.openMeaningCategory(row.meaning);
      this.excelResults.push({
        caseId: row.caseid || '',
        meaning: row.meaning,
        status: this.lastStatus,
        url: this.page.url().toLowerCase(),
        nameCount: await this.meaningPage.nameLinks.count(),
      });
    }
  }

  /**
   * Verify all Excel meaning cases matched their expected page.
   */
  async verifyExcelMeaningResults() {
    expect(this.excelResults.length).toBeGreaterThan(0);
    for (const res of this.excelResults) {
      expect(res.status).toBe(200);
      expect(res.url).toContain(`meaning-${String(res.meaning).trim().toLowerCase()}`);
      expect(res.nameCount).toBeGreaterThan(0);
    }
  }
}

module.exports = FirstCryBabyNamesMeaningActions;
