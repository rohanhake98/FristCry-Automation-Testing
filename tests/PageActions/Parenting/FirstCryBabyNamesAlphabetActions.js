const { expect } = require('@playwright/test');
const BaseLibrary = require('../../BaseLibrary/BaseLibrary');
const FirstCryBabyNamesAlphabetPage = require('../../PageObjects/Parenting/FirstCryBabyNamesAlphabetPage');
const { readExcelRows } = require('../../../BDD/utils/dataReader');

/**
 * Page Actions for FirstCry Baby Names by Alphabet scenarios (TS_BabyNames_03).
 */
class FirstCryBabyNamesAlphabetActions extends BaseLibrary {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    super(page);
    this.alphabetPage = new FirstCryBabyNamesAlphabetPage(page);
    this.lastStatus = null;
    this.lastGender = '';
    this.lastLetter = '';
    this.alphabetResults = [];
    this.excelResults = [];
  }

  /**
   * Navigate to the Baby Names starting-with index page.
   */
  async openAlphabetIndexPage() {
    const response = await this.navigateTo(this.alphabetPage.startingWithIndexUrl);
    this.lastStatus = response ? response.status() : null;
    expect(this.lastStatus).toBe(200);
  }

  /**
   * Browse baby names for a specific gender and starting letter.
   * @param {string} gender
   * @param {string} letter
   */
  async browseByGenderAndLetter(gender, letter) {
    this.lastGender = String(gender || '').trim();
    this.lastLetter = String(letter || '').trim();
    const url = this.alphabetPage.alphabetUrl(this.lastGender, this.lastLetter);
    const response = await this.navigateTo(url);
    this.lastStatus = response ? response.status() : null;
    expect(this.lastStatus).toBe(200);
  }

  /**
   * Open an invalid numeric alphabet route to test boundary handling.
   */
  async openInvalidNumericRoute() {
    const response = await this.navigateTo(this.alphabetPage.invalidAlphabetUrl);
    this.lastStatus = response ? response.status() : null;
  }

  /**
   * Verify the current alphabet page displays a matching heading/title and names.
   * @param {string} [expectedGender]
   * @param {string} [expectedLetter]
   */
  async verifyAlphabetPageAndNames(expectedGender, expectedLetter) {
    const gender = expectedGender || this.lastGender;
    const letter = expectedLetter || this.lastLetter;
    const title = await this.page.title();
    expect(title.toLowerCase()).toContain(gender.toLowerCase());
    expect(this.page.url().toLowerCase()).toContain(`starting-with-${letter.toLowerCase()}`);
    const count = await this.alphabetPage.nameLinks.count();
    expect(count).toBeGreaterThan(0);
  }

  /**
   * Browse multiple alphabet cases from a DataTable.
   * @param {Array<Record<string, string>>} rows
   */
  async browseAlphabetCases(rows) {
    this.alphabetResults = [];
    for (const row of rows) {
      await this.browseByGenderAndLetter(row.gender, row.letter);
      this.alphabetResults.push({
        gender: row.gender,
        letter: row.letter,
        status: this.lastStatus,
        url: this.page.url().toLowerCase(),
        nameCount: await this.alphabetPage.nameLinks.count(),
      });
    }
  }

  /**
   * Verify each selected alphabet page displays matching names.
   */
  async verifyAlphabetCaseResults() {
    expect(this.alphabetResults.length).toBeGreaterThan(0);
    for (const res of this.alphabetResults) {
      expect(res.status).toBe(200);
      expect(res.url).toContain(`starting-with-${res.letter.toLowerCase()}`);
      expect(res.nameCount).toBeGreaterThan(0);
    }
  }

  /**
   * Verify the page remains in a usable guest state on invalid alphabet routes.
   */
  async verifyUsableGuestState() {
    expect(this.lastStatus).toBeLessThan(500);
    const bodyText = await this.page.locator('body').innerText();
    expect(bodyText.trim().length).toBeGreaterThan(50);
  }

  /**
   * Browse all alphabet cases from an Excel worksheet.
   * @param {string} excelPath
   * @param {string} sheetName
   */
  async browseExcelAlphabetCases(excelPath, sheetName) {
    const { rows } = await readExcelRows(excelPath, sheetName);
    expect(rows.length).toBeGreaterThan(0);
    this.excelResults = [];
    for (const row of rows) {
      await this.browseByGenderAndLetter(row.gender, row.letter);
      this.excelResults.push({
        caseId: row.caseid || '',
        gender: row.gender,
        letter: row.letter,
        status: this.lastStatus,
        url: this.page.url().toLowerCase(),
        nameCount: await this.alphabetPage.nameLinks.count(),
      });
    }
  }

  /**
   * Verify all Excel alphabet cases matched their expected page.
   */
  async verifyExcelAlphabetResults() {
    expect(this.excelResults.length).toBeGreaterThan(0);
    for (const res of this.excelResults) {
      expect(res.status).toBe(200);
      expect(res.url).toContain(`starting-with-${res.letter.toLowerCase()}`);
      expect(res.nameCount).toBeGreaterThan(0);
    }
  }
}

module.exports = FirstCryBabyNamesAlphabetActions;
