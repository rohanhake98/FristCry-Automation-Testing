/**
 * Page Object containing FirstCry Pregnancy Due Date Calculator locators and URLs.
 */
class FirstCryPregnancyDueDatePage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
    this.calculatorUrl = 'https://parenting.firstcry.com/tools/pregnancy-due-date-calculator/';

    this.lmpRadio = page.locator('#lmp');
    this.periodDateInput = page.locator('#period-date');
    this.lmpDateInput = page.locator('#FirstDateOfLMP');
    this.cycleLengthSelect = page.locator('#avgCycleDays');
    this.calculateBtn = page.locator('button.submit-btn').first();

    this.validationError = page.locator('[class*="err" i], [id*="err" i], .error, .err-msg');
    this.heading = page.locator('h1').first();
    this.resultContainer = page.locator('.due-date-result, .result-section, #result, .dd_result, main');
  }
}

module.exports = FirstCryPregnancyDueDatePage;
