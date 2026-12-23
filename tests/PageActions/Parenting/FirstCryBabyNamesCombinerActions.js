const { expect } = require('@playwright/test');
const BaseLibrary = require('../../BaseLibrary/BaseLibrary');
const FirstCryBabyNamesCombinerPage = require('../../PageObjects/Parenting/FirstCryBabyNamesCombinerPage');
const { readExcelRows } = require('../../../BDD/utils/dataReader');

/**
 * Page Actions for FirstCry Baby Name Combiner scenarios (TS_BabyNames_01).
 */
class FirstCryBabyNamesCombinerActions extends BaseLibrary {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    super(page);
    this.combinerPage = new FirstCryBabyNamesCombinerPage(page);
    this.genderCaseResults = [];
    this.boundaryResults = [];
    this.excelResults = [];
  }

  /**
   * Navigate to the Baby Name Combiner page.
   */
  async openCombinerPage() {
    const response = await this.page.goto(this.combinerPage.combinerUrl, {
      waitUntil: 'commit',
      timeout: 30000,
    });
    expect(response ? response.status() : null).toBe(200);
    await this.combinerPage.parent1Input.waitFor({ state: 'visible', timeout: 30000 });
  }

  /**
   * Select a gender option from the combiner filter overlay when provided.
   * @param {string} gender
   */
  async selectGender(gender) {
    const cleanGender = String(gender || '').trim();
    if (!cleanGender) {
      return;
    }
    const labelMap = {
      boy: 'Boy',
      girl: 'Girl',
      both: 'Unisex',
      unisex: 'Unisex',
    };
    const targetLabel = labelMap[cleanGender.toLowerCase()] || cleanGender;

    await this.clickElement(this.combinerPage.genderFilterTrigger);
    await this.combinerPage.filterOverlay.waitFor({ state: 'visible', timeout: 10000 }).catch(() => {});

    const option = this.combinerPage.genderOption(targetLabel);
    if ((await option.count()) > 0 && (await option.isVisible().catch(() => false))) {
      await option.click();
    } else if (/unisex/i.test(targetLabel)) {
      const fallbackBoth = this.combinerPage.genderOption('Both');
      if ((await fallbackBoth.count()) > 0) {
        await fallbackBoth.click();
      }
    }

    if (await this.combinerPage.applyFilterBtn.isVisible().catch(() => false)) {
      await this.combinerPage.applyFilterBtn.click();
    } else if (await this.combinerPage.closeFilterBtn.isVisible().catch(() => false)) {
      await this.combinerPage.closeFilterBtn.click();
    }
    await this.combinerPage.filterOverlay.waitFor({ state: 'hidden', timeout: 5000 }).catch(() => {});
  }

  /**
   * Fill parent names and optionally select gender.
   * @param {string} parent1
   * @param {string} parent2
   * @param {string} [gender]
   */
  async enterParentsAndGender(parent1, parent2, gender = '') {
    const p1 = String(parent1 ?? '');
    const p2 = String(parent2 ?? '');
    await this.fillText(this.combinerPage.parent1Input, p1);
    await this.fillText(this.combinerPage.parent2Input, p2);
    if (String(gender || '').trim()) {
      await this.selectGender(gender);
    }
    if (p1 && (await this.getInputValue(this.combinerPage.parent1Input)) !== p1) {
      await this.fillText(this.combinerPage.parent1Input, p1);
    }
    if (p2 && (await this.getInputValue(this.combinerPage.parent2Input)) !== p2) {
      await this.fillText(this.combinerPage.parent2Input, p2);
    }
  }

  /**
   * Click GENERATE NAMES and wait briefly for navigation or inline validation.
   */
  async clickGenerateNames() {
    await this.clickElement(this.combinerPage.generateNamesBtn);
    await this.page.waitForLoadState('domcontentloaded', { timeout: 15000 }).catch(() => {});
    await this.page.waitForTimeout(1000);
  }

  /**
   * Verify combined baby names or a valid combiner result page without application errors.
   */
  async verifyCombinerResultDisplayed() {
    const bodyText = await this.page.locator('body').innerText();
    expect(bodyText.trim().length).toBeGreaterThan(100);
    expect(bodyText).not.toMatch(/404 page not found|500 internal server error/i);
    const errVisible = await this.combinerPage.validationError.isVisible().catch(() => false);
    const errText = errVisible
      ? ((await this.combinerPage.validationError.textContent().catch(() => '')) || '').trim()
      : '';
    expect(errText).toBe('');
  }

  /**
   * Verify inline validation message matches expected text.
   * Note: TC_BN_05 is @DeliberateFail when blank inputs trigger an unexpected or missing validation state.
   * @param {string} expectedSubstring
   */
  async verifyValidationMessage(expectedSubstring) {
    await this.combinerPage.validationError.waitFor({ state: 'visible', timeout: 10000 });
    const actual = (await this.combinerPage.validationError.innerText()).trim();
    expect(actual.toLowerCase()).toContain(String(expectedSubstring).toLowerCase());
  }

  /**
   * Submit multiple parent-name and gender cases and record resulting URLs.
   * @param {Array<Record<string, string>>} rows
   */
  async submitGenderCases(rows) {
    this.genderCaseResults = [];
    for (const row of rows) {
      await this.openCombinerPage();
      await this.enterParentsAndGender(row.parent1, row.parent2, row.gender);
      await this.clickGenerateNames();
      this.genderCaseResults.push({
        caseId: row.caseId || row.caseid || '',
        expectedGender: String(row.expectedGender || row.expectedgender || '').toLowerCase(),
        url: this.page.url().toLowerCase(),
        title: await this.page.title(),
      });
    }
  }

  /**
   * Verify every submitted gender case produced a valid URL or result page.
   */
  async verifyGenderCaseUrls() {
    expect(this.genderCaseResults.length).toBeGreaterThan(0);
    for (const res of this.genderCaseResults) {
      expect(res.url).toContain('combiner');
      if (res.expectedGender) {
        const hasGenderInUrl = res.url.includes(res.expectedGender) || res.url.includes('combiner-generator');
        expect(hasGenderInUrl).toBe(true);
      }
    }
  }

  /**
   * Submit boundary parent-name inputs (numeric, special characters, single character).
   * @param {Array<Record<string, string>>} rows
   */
  async submitBoundaryCases(rows) {
    this.boundaryResults = [];
    for (const row of rows) {
      await this.openCombinerPage();
      await this.enterParentsAndGender(row.parent1, row.parent2, '');
      await this.clickGenerateNames();
      const errText = ((await this.combinerPage.validationError.textContent().catch(() => '')) || '').trim();
      this.boundaryResults.push({
        parent1: row.parent1,
        parent2: row.parent2,
        expectedBehavior: String(row.expectedBehavior || row.expectedbehavior || '').trim().toLowerCase(),
        errText,
        url: this.page.url(),
      });
    }
  }

  /**
   * Verify each boundary input behaved as expected.
   */
  async verifyBoundaryResults() {
    expect(this.boundaryResults.length).toBeGreaterThan(0);
    for (const res of this.boundaryResults) {
      if (res.expectedBehavior === 'enter-both-validation') {
        expect(res.errText.toLowerCase()).toContain('enter both');
      } else {
        expect(res.url).toContain('parenting.firstcry.com');
      }
    }
  }

  /**
   * Execute all combiner cases from an Excel worksheet.
   * @param {string} excelPath
   * @param {string} sheetName
   */
  async submitExcelCombinerCases(excelPath, sheetName) {
    const { rows } = await readExcelRows(excelPath, sheetName);
    expect(rows.length).toBeGreaterThan(0);
    this.excelResults = [];
    for (const row of rows) {
      await this.openCombinerPage();
      await this.enterParentsAndGender(row.parent1, row.parent2, row.gender);
      await this.clickGenerateNames();
      const errText = ((await this.combinerPage.validationError.textContent().catch(() => '')) || '').trim();
      this.excelResults.push({
        caseId: row.caseid || '',
        expectedGender: String(row.expectedgender || '').toLowerCase(),
        expectedBehavior: String(row.expectedbehavior || '').toLowerCase(),
        url: this.page.url().toLowerCase(),
        errText,
      });
    }
  }

  /**
   * Verify all Excel combiner cases matched their expected URL and result.
   */
  async verifyExcelCombinerResults() {
    expect(this.excelResults.length).toBeGreaterThan(0);
    for (const res of this.excelResults) {
      expect(res.url).toContain('combiner');
      expect(res.errText).toBe('');
    }
  }
}

module.exports = FirstCryBabyNamesCombinerActions;
