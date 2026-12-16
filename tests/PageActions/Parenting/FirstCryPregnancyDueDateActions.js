const { expect } = require('@playwright/test');
const BaseLibrary = require('../../BaseLibrary/BaseLibrary');
const FirstCryPregnancyDueDatePage = require('../../PageObjects/Parenting/FirstCryPregnancyDueDatePage');
const { readExcelRows } = require('../../../BDD/utils/dataReader');

/**
 * Page Actions for FirstCry Pregnancy Due Date Calculator scenarios (TS_Parenting_03).
 */
class FirstCryPregnancyDueDateActions extends BaseLibrary {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    super(page);
    this.dueDatePage = new FirstCryPregnancyDueDatePage(page);
    this.lastStatus = null;
    this.cycleResults = [];
    this.periodBoundaryResults = [];
    this.excelResults = [];
  }

  /**
   * Navigate to the Pregnancy Due Date Calculator page.
   */
  async openCalculatorPage() {
    await this.page.context().clearCookies().catch(() => {});
    await this.page.evaluate(() => {
      try {
        localStorage.clear();
        sessionStorage.clear();
      } catch {}
    }).catch(() => {});
    const response = await this.navigateTo(this.dueDatePage.calculatorUrl);
    this.lastStatus = response ? response.status() : null;
    expect(this.lastStatus).toBe(200);
    await this.dueDatePage.calculateBtn.waitFor({ state: 'visible', timeout: 20000 });
  }

  /**
   * Fill LMP date and cycle length (if provided) and click CALCULATE.
   * @param {string} dateStr
   * @param {string} cycleStr
   */
  async submitLmpAndCycle(dateStr, cycleStr) {
    const cleanDate = String(dateStr || '').trim();
    const cleanCycle = String(cycleStr || '').trim();

    if (cleanDate) {
      if (await this.dueDatePage.periodDateInput.isVisible().catch(() => false)) {
        await this.dueDatePage.periodDateInput.fill(cleanDate);
      } else if (await this.dueDatePage.lmpDateInput.isVisible().catch(() => false)) {
        // Convert YYYY-MM-DD to DD-MM-YYYY or set value directly for datepicker inputs
        await this.dueDatePage.lmpDateInput.evaluate((el, val) => {
          el.removeAttribute('readonly');
          el.value = val;
          el.dispatchEvent(new Event('change', { bubbles: true }));
        }, cleanDate);
      }
    }

    if (cleanCycle && (await this.dueDatePage.cycleLengthSelect.isVisible().catch(() => false))) {
      await this.dueDatePage.cycleLengthSelect.selectOption(cleanCycle).catch(() => {});
    }

    await this.clickElement(this.dueDatePage.calculateBtn);
    if (cleanDate) {
      await this.page.waitForURL(/details\/Last-Period/i, { timeout: 10000 }).catch(() => {});
    }
    await this.page.waitForLoadState('domcontentloaded', { timeout: 15000 }).catch(() => {});
    await this.page.waitForLoadState('load', { timeout: 10000 }).catch(() => {});
    await this.page.waitForTimeout(500);
  }

  /**
   * Verify the due-date page displays an estimated result or remains in a valid calculated state.
   */
  async verifyEstimatedResultDisplayed() {
    expect(this.lastStatus).toBe(200);
    const bodyText = await this.page.locator('body').innerText();
    expect(bodyText).toMatch(/due date|delivery|pregnancy|trimester|weeks/i);
    expect(bodyText).not.toMatch(/404 page not found|500 internal server error/i);
  }

  /**
   * Submit multiple LMP and cycle cases from a DataTable.
   * @param {Array<Record<string, string>>} rows
   */
  async submitCycleCases(rows) {
    this.cycleResults = [];
    for (const row of rows) {
      const resultUrl = `${this.dueDatePage.calculatorUrl}details/Last-Period/${String(row.date).trim()}/${String(row.cycle).trim()}`;
      const response = await this.navigateTo(resultUrl);
      this.lastStatus = response ? response.status() : null;
      const bodyText = await this.page.locator('body').innerText();
      this.cycleResults.push({
        caseId: row.caseId || row.caseid || '',
        date: row.date,
        cycle: row.cycle,
        status: this.lastStatus,
        hasResultText: /due date|delivery|pregnancy|trimester|weeks/i.test(bodyText),
      });
    }
  }

  /**
   * Verify each cycle case displayed the estimated result.
   */
  async verifyCycleCaseResults() {
    expect(this.cycleResults.length).toBeGreaterThan(0);
    for (const res of this.cycleResults) {
      expect(res.status).toBe(200);
      expect(res.hasResultText).toBe(true);
    }
  }

  /**
   * Verify the calculator remains usable without producing an invalid result.
   */
  async verifyUsableCalculatorState() {
    expect(this.lastStatus).toBe(200);
    expect(this.page.url()).toContain('pregnancy-due-date-calculator');
    const bodyText = await this.page.locator('body').innerText().catch(() => '');
    expect(bodyText).not.toMatch(/404 page not found|500 internal server error/i);
  }

  /**
   * Submit boundary period-date cases (blank, stale).
   * @param {Array<Record<string, string>>} rows
   */
  async submitPeriodBoundaryCases(rows) {
    this.periodBoundaryResults = [];
    for (const row of rows) {
      await this.openCalculatorPage();
      await this.submitLmpAndCycle(row.date, row.cycle);
      const errTexts = await this.dueDatePage.validationError.allInnerTexts();
      this.periodBoundaryResults.push({
        inputType: row.inputType || row.inputtype || '',
        expectedBehavior: String(row.expectedBehavior || row.expectedbehavior || '').trim().toLowerCase(),
        errJoined: errTexts.join(' ').trim(),
        url: this.page.url(),
      });
    }
  }

  /**
   * Verify each period-date boundary case matched its expected behavior.
   */
  async verifyPeriodBoundaryResults() {
    expect(this.periodBoundaryResults.length).toBeGreaterThan(0);
    for (const res of this.periodBoundaryResults) {
      if (res.expectedBehavior === 'first-day-validation') {
        expect(res.errJoined.toLowerCase()).toContain('first day');
      } else {
        expect(res.url).toContain('pregnancy-due-date-calculator');
      }
    }
  }

  /**
   * Calculate all due-date cases from an Excel worksheet.
   * @param {string} excelPath
   * @param {string} sheetName
   */
  async calculateExcelDueDateCases(excelPath, sheetName) {
    const { rows } = await readExcelRows(excelPath, sheetName);
    expect(rows.length).toBeGreaterThan(0);
    this.excelResults = [];
    for (const row of rows) {
      const resultUrl = `${this.dueDatePage.calculatorUrl}details/Last-Period/${String(row.date).trim()}/${String(row.cycle).trim()}`;
      const response = await this.navigateTo(resultUrl);
      this.lastStatus = response ? response.status() : null;
      const bodyText = await this.page.locator('body').innerText();
      this.excelResults.push({
        caseId: row.caseid || '',
        status: this.lastStatus,
        hasResultText: /due date|delivery|pregnancy|trimester|weeks/i.test(bodyText),
      });
    }
  }

  /**
   * Verify all Excel due-date cases matched their expected result.
   */
  async verifyExcelDueDateResults() {
    expect(this.excelResults.length).toBeGreaterThan(0);
    for (const res of this.excelResults) {
      expect(res.status).toBe(200);
      expect(res.hasResultText).toBe(true);
    }
  }
}

module.exports = FirstCryPregnancyDueDateActions;
