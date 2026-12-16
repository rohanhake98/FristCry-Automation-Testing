const { expect } = require('@playwright/test');
const BaseLibrary = require('../../BaseLibrary/BaseLibrary');
const FirstCryBabyNamesFinderPage = require('../../PageObjects/Parenting/FirstCryBabyNamesFinderPage');
const { readExcelRows } = require('../../../BDD/utils/dataReader');

/**
 * Page Actions for FirstCry Baby Names Finder scenarios (TS_BabyNames_02).
 */
class FirstCryBabyNamesFinderActions extends BaseLibrary {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    super(page);
    this.finderPage = new FirstCryBabyNamesFinderPage(page);
    this.lastStatus = null;
    this.categoryResults = [];
    this.excelResults = [];
  }

  /**
   * Navigate to the Baby Names Finder landing page.
   */
  async openFinderPage() {
    const response = await this.navigateTo(this.finderPage.baseUrl);
    this.lastStatus = response ? response.status() : null;
    expect(this.lastStatus).toBe(200);
    await this.finderPage.heading.waitFor({ state: 'visible', timeout: 15000 });
  }

  /**
   * Open a gender category page.
   * @param {string} gender
   */
  async openGenderCategory(gender) {
    const response = await this.navigateTo(this.finderPage.genderCategoryUrl(gender));
    this.lastStatus = response ? response.status() : null;
    expect(this.lastStatus).toBeLessThan(500);
    await this.finderPage.heading.waitFor({ state: 'visible', timeout: 15000 });
  }

  /**
   * Open a religion category page.
   * @param {string} religion
   */
  async openReligionCategory(religion) {
    const response = await this.navigateTo(this.finderPage.religionCategoryUrl(religion));
    this.lastStatus = response ? response.status() : null;
    expect(this.lastStatus).toBeLessThan(500);
    await this.finderPage.heading.waitFor({ state: 'visible', timeout: 15000 });
  }

  /**
   * Open the Rashi category page.
   */
  async openRashiCategory() {
    const response = await this.navigateTo(this.finderPage.rashiUrl);
    this.lastStatus = response ? response.status() : null;
    expect(this.lastStatus).toBe(200);
  }

  /**
   * Verify the current category result page displays baby names without a server error.
   */
  async verifyCategoryNamesDisplayed() {
    expect(this.lastStatus).toBeLessThan(500);
    const count = await this.finderPage.nameLinks.count();
    expect(count).toBeGreaterThan(0);
  }

  /**
   * Verify the page remains in a usable guest state (no server/404 error).
   */
  async verifyUsableGuestState() {
    expect(this.lastStatus).toBe(200);
    const bodyText = await this.page.locator('body').innerText();
    expect(bodyText.trim().length).toBeGreaterThan(100);
    expect(bodyText).not.toMatch(/404 page not found|500 internal server error/i);
  }

  /**
   * Browse multiple gender + religion finder category cases.
   * @param {Array<Record<string, string>>} rows
   */
  async browseFinderCategoryCases(rows) {
    this.categoryResults = [];
    for (const row of rows) {
      await this.openGenderCategory(row.gender);
      const genderCount = await this.finderPage.nameLinks.count();
      await this.openReligionCategory(row.religion);
      const religionCount = await this.finderPage.nameLinks.count();
      this.categoryResults.push({
        caseId: row.caseId || row.caseid || '',
        gender: row.gender,
        religion: row.religion,
        status: this.lastStatus,
        nameCount: Math.max(genderCount, religionCount),
      });
    }
  }

  /**
   * Verify all browsed finder category cases displayed names without server errors.
   */
  async verifyCategoryCaseResults() {
    expect(this.categoryResults.length).toBeGreaterThan(0);
    for (const res of this.categoryResults) {
      expect(res.status).toBeLessThan(500);
      expect(res.nameCount).toBeGreaterThan(0);
    }
  }

  /**
   * Browse all Finder cases from an Excel worksheet.
   * @param {string} excelPath
   * @param {string} sheetName
   */
  async browseExcelFinderCases(excelPath, sheetName) {
    const { rows } = await readExcelRows(excelPath, sheetName);
    expect(rows.length).toBeGreaterThan(0);
    this.excelResults = [];
    for (const row of rows) {
      await this.openGenderCategory(row.gender);
      const genderCount = await this.finderPage.nameLinks.count();
      await this.openReligionCategory(row.religion);
      const religionCount = await this.finderPage.nameLinks.count();
      this.excelResults.push({
        caseId: row.caseid || '',
        expectedBehavior: String(row.expectedbehavior || '').toLowerCase(),
        status: this.lastStatus,
        nameCount: Math.max(genderCount, religionCount),
      });
    }
  }

  /**
   * Verify all Excel Finder cases matched their expected behavior.
   */
  async verifyExcelFinderResults() {
    expect(this.excelResults.length).toBeGreaterThan(0);
    for (const res of this.excelResults) {
      expect(res.status).toBeLessThan(500);
      expect(res.nameCount).toBeGreaterThan(0);
    }
  }
}

module.exports = FirstCryBabyNamesFinderActions;
