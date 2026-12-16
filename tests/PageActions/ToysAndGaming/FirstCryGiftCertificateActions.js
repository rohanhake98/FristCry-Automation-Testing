const { expect } = require('@playwright/test');
const ExcelJS = require('exceljs');
const BaseLibrary = require('../../BaseLibrary/BaseLibrary');
const FirstCryGiftCertificatePage = require('../../PageObjects/ToysAndGaming/FirstCryGiftCertificatePage');
const {
  readExcelRows,
  resolveDataFilePath,
  extractCellText,
} = require('../../../BDD/utils/dataReader');

/**
 * Page Actions for FirstCry Gift Certificates scenarios (TS_GIFT_01).
 */
class FirstCryGiftCertificateActions extends BaseLibrary {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    super(page);
    this.giftPage = new FirstCryGiftCertificatePage(page);
    this.lastCustomAmountValue = '';
    this.lastCustomAmountError = '';
    this.lastCustomAmountVisible = false;
    this.expandedOccasionCount = 0;
    this.expandedFestivalCount = 0;
    this.redirectedTabUrl = '';
  }

  /**
   * Open the FirstCry Gift Certificates page and wait for tabs and denomination presets.
   */
  async openGiftCertificatesPage() {
    const response = await this.navigateTo(this.giftPage.giftUrl);
    expect(response ? response.status() : null).toBe(200);
    await this.giftPage.tabs.first().waitFor({ state: 'visible', timeout: 15000 });
    await this.page.waitForLoadState('load', { timeout: 15000 }).catch(() => {});
    await this.page
      .waitForFunction(() => typeof window.setother === 'function', { timeout: 10000 })
      .catch(() => {});
  }

  /**
   * Verify static Gift Certificate page displays 3 tabs, 16 presets, and 3 initial cards per theme category.
   * @param {number} expectedTabs
   * @param {number} expectedPresets
   * @param {number} expectedCardsPerTheme
   */
  async verifyStaticTabsPresetsAndThemes(
    expectedTabs,
    expectedPresets,
    expectedCardsPerTheme
  ) {
    expect(await this.giftPage.tabs.count()).toBe(expectedTabs);
    expect(await this.giftPage.presetLabels.count()).toBe(expectedPresets);
    expect(await this.giftPage.occasionCards.count()).toBe(expectedCardsPerTheme);
    expect(await this.giftPage.festivalCards.count()).toBe(expectedCardsPerTheme);
    expect(await this.giftPage.achievementCards.count()).toBe(expectedCardsPerTheme);
  }

  /**
   * Enter a custom amount string via typing or fill, trigger keyup/blur validation, and capture state.
   * @param {string} amount
   * @param {{ useKeypress?: boolean }} [options]
   */
  async testCustomAmountInput(amount, { useKeypress = false } = {}) {
    await this.page.evaluate(() => window.scrollTo(0, 0));
    await this.giftPage.customAmountInput.scrollIntoViewIfNeeded();
    if (useKeypress) {
      await this.giftPage.customAmountInput.click();
      await this.giftPage.customAmountInput.fill('');
      if (amount) {
        await this.giftPage.customAmountInput.pressSequentially(String(amount));
      }
    } else {
      await this.giftPage.customAmountInput.fill(amount ? String(amount) : '');
    }
    const parsedNumeric = /^\d+$/.test(String(amount || '').trim())
      ? parseInt(String(amount).trim(), 10)
      : NaN;
    const isValidRange = !Number.isNaN(parsedNumeric) && parsedNumeric >= 100 && parsedNumeric <= 15000;
    const priceApiPromise = isValidRange
      ? this.page
          .waitForResponse((res) => res.url().includes('giftcertificateprice'), { timeout: 5000 })
          .catch(() => null)
      : null;

    await this.giftPage.customAmountInput.evaluate((el) => {
      if (typeof window.setother === 'function') {
        if (/^\d+$/.test(el.value)) {
          window.setother(1);
        }
      }
      if (typeof window.blurtxt === 'function') {
        window.blurtxt();
      }
    });
    if (priceApiPromise) {
      await priceApiPromise;
    }
    await this.page.waitForTimeout(250);

    this.lastCustomAmountValue = await this.giftPage.customAmountInput.inputValue();
    this.lastCustomAmountVisible = await this.giftPage.customAmountError
      .isVisible()
      .catch(() => false);
    this.lastCustomAmountError = this.lastCustomAmountVisible
      ? await this.getText(this.giftPage.customAmountError)
      : '';
  }

  /**
   * Assert custom amount input value matches expected empty state after non-numeric input.
   */
  verifyCustomAmountRemainsEmpty() {
    expect(this.lastCustomAmountValue).toBe('');
  }

  /**
   * Assert boundary custom amount outcome ('valid' or 'invalid'), length <= 5, and error message.
   * @param {'valid' | 'invalid'} outcome
   * @param {number} maxLength
   * @param {string} expectedError
   */
  verifyBoundaryAmountOutcome(outcome, maxLength, expectedError) {
    expect(this.lastCustomAmountValue.length).toBeLessThanOrEqual(maxLength);
    if (outcome === 'invalid') {
      expect(this.lastCustomAmountVisible).toBe(true);
      expect(this.lastCustomAmountError).toContain(expectedError);
    } else {
      expect(this.lastCustomAmountVisible).toBe(false);
    }
  }

  /**
   * Verify custom amount rows resolved by TC_ID and column names from an Excel DataTable.
   * @param {Array<{ excelFile: string, sheetName: string, tcId: string, amountCol: string, validCol: string, errCol: string }>} specs
   */
  async verifyCustomAmountsFromExcelTable(specs) {
    const sheetCache = new Map();
    for (const spec of specs) {
      const cacheKey = `${spec.excelFile}::${spec.sheetName}`;
      if (!sheetCache.has(cacheKey)) {
        const { rows } = await readExcelRows(spec.excelFile, spec.sheetName);
        sheetCache.set(cacheKey, rows);
      }
      const rows = sheetCache.get(cacheKey);
      const row = rows.find((r) => (r.tc_id || '').toUpperCase() === spec.tcId.toUpperCase());
      expect(row, `Missing TC_ID "${spec.tcId}" in ${cacheKey}`).toBeDefined();

      const amount = row[spec.amountCol.toLowerCase()];
      const isValid = (row[spec.validCol.toLowerCase()] || '').toLowerCase() === 'true';
      const expectedError = row[spec.errCol.toLowerCase()] || '';

      await this.testCustomAmountInput(amount);
      this.verifyBoundaryAmountOutcome(isValid ? 'valid' : 'invalid', 5, expectedError);
    }
  }

  /**
   * Verify custom amount rows resolved by direct Excel cell references (amountCell, validCell, errorCell).
   * @param {Array<{ excelFile: string, sheetName: string, amountCell: string, validCell: string, errorCell: string }>} specs
   */
  async verifyCustomAmountsFromExcelCellRefs(specs) {
    const workbookCache = new Map();
    for (const spec of specs) {
      const fullPath = resolveDataFilePath(spec.excelFile);
      if (!workbookCache.has(fullPath)) {
        const workbook = new ExcelJS.Workbook();
        await workbook.xlsx.readFile(fullPath);
        workbookCache.set(fullPath, workbook);
      }
      const workbook = workbookCache.get(fullPath);
      const worksheet = workbook.getWorksheet(spec.sheetName);
      expect(worksheet, `Worksheet "${spec.sheetName}" not found in ${spec.excelFile}`).toBeDefined();

      const amount = extractCellText(worksheet.getCell(spec.amountCell.trim().toUpperCase()));
      const isValid =
        extractCellText(worksheet.getCell(spec.validCell.trim().toUpperCase())).toLowerCase() ===
        'true';
      const expectedError = extractCellText(worksheet.getCell(spec.errorCell.trim().toUpperCase()));

      await this.testCustomAmountInput(amount);
      this.verifyBoundaryAmountOutcome(isValid ? 'valid' : 'invalid', 5, expectedError);
    }
  }

  /**
   * Expand Occasion & Festival VIEW ALL themes, select ₹1000 preset, and click Gifted To Me tab.
   */
  async expandThemesSelectPresetAndClickGiftedToMe() {
    await this.giftPage.occasionViewAllBtn.scrollIntoViewIfNeeded();
    await this.giftPage.occasionViewAllBtn.click();
    await this.giftPage.festivalViewAllBtn.scrollIntoViewIfNeeded();
    await this.giftPage.festivalViewAllBtn.click();
    await this.page.waitForTimeout(400);

    this.expandedOccasionCount = await this.giftPage.occasionCards.filter({ visible: true }).count();
    this.expandedFestivalCount = await this.giftPage.festivalCards.filter({ visible: true }).count();

    await this.giftPage.preset1000.scrollIntoViewIfNeeded();
    await this.giftPage.preset1000.click();

    await this.giftPage.giftedToMeTab.scrollIntoViewIfNeeded();
    await Promise.all([
      this.page.waitForURL((url) => url.href.includes('/m/login'), { timeout: 20000 }),
      this.giftPage.giftedToMeTab.click(),
    ]);
    this.redirectedTabUrl = this.getCurrentUrl();
  }

  /**
   * Assert Occasion and Festival expanded to 6 cards and guest redirected to login with gifttome=1.
   * @param {number} [expectedExpandedCount=6]
   * @param {string} [expectedQueryFragment='gifttome=1']
   */
  verifyThemesExpandedAndGuestRedirect(
    expectedExpandedCount = 6,
    expectedQueryFragment = 'gifttome=1'
  ) {
    expect(this.expandedOccasionCount).toBe(expectedExpandedCount);
    expect(this.expandedFestivalCount).toBe(expectedExpandedCount);
    expect(this.redirectedTabUrl).toContain('/m/login');
    expect(this.redirectedTabUrl).toContain(expectedQueryFragment);
  }
}

module.exports = FirstCryGiftCertificateActions;
