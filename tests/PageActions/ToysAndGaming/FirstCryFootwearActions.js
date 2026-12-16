const { expect } = require('@playwright/test');
const FirstCryStoreActions = require('../../BaseLibrary/FirstCryStoreActions');
const FirstCryFootwearPage = require('../../PageObjects/ToysAndGaming/FirstCryFootwearPage');
const { readCsvRows } = require('../../../BDD/utils/dataReader');

/**
 * Page Actions for FirstCry Footwear Category Browsing, Pincode, Filters, and Sorting (TS_FOOTWEAR_01).
 */
class FirstCryFootwearActions extends FirstCryStoreActions {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    const footwearPage = new FirstCryFootwearPage(page);
    super(page, footwearPage, footwearPage.footwearUrl);
    this.footwearPage = footwearPage;
    this.csvPincodeResults = [];
    this.invalidPincodeResults = [];
    this.lastBoundaryResult = null;
  }

  /**
   * Open the Footwear listing page and wait for product cards and pincode control to load.
   */
  async openFootwearPage() {
    this.startAssetErrorMonitoring();
    await this.openCategoryPage();
    await this.footwearPage.productCards.first().waitFor({ state: 'visible', timeout: 15000 });
    await this.page.waitForLoadState('load', { timeout: 15000 }).catch(() => {});
    await this.page.waitForLoadState('networkidle', { timeout: 8000 }).catch(() => {});
  }

  /**
   * Verify Footwear heading and active Footwear subcategory chip.
   * @param {string} headingFragment
   * @param {string} chipText
   */
  async verifyHeadingAndActiveChip(headingFragment, chipText) {
    const h1 = await this.getText(this.footwearPage.pageHeading);
    expect(h1.toLowerCase()).toContain(headingFragment.toLowerCase());
    const chips = (await this.footwearPage.activeFilterChips.allInnerTexts()).join(' ');
    expect(chips.toLowerCase()).toContain(chipText.toLowerCase());
  }

  /**
   * Verify pincode input and sort combobox are visible.
   */
  async verifyPincodeAndSortVisible() {
    await expect(this.footwearPage.pincodeInput).toBeVisible();
    await expect(this.footwearPage.sortDropdown).toBeVisible();
  }

  /**
   * Submit a delivery pincode in the Footwear pincode widget and capture banner/error state.
   * @param {string} rawPincode
   * @returns {Promise<{ pincode: string, bannerVisible: boolean, bannerText: string, errorVisible: boolean, errorText: string }>}
   */
  async submitDeliveryPincode(rawPincode) {
    const value = rawPincode === '<empty>' ? '' : String(rawPincode || '');
    if (await this.footwearPage.pincodeBanner.isVisible().catch(() => false)) {
      await this.footwearPage.pincodeEditIcon.click();
      await this.footwearPage.pincodeInput.waitFor({ state: 'visible', timeout: 10000 });
    }

    await this.footwearPage.pincodeInput.fill(value);
    await this.footwearPage.pincodeCheckBtn.click();
    await this.page.waitForTimeout(800);

    const bannerVisible = await this.footwearPage.pincodeBanner.isVisible().catch(() => false);
    const bannerText = bannerVisible
      ? (await this.footwearPage.pincodeBanner.innerText()).trim().replace(/\s+/g, ' ')
      : '';
    const errorVisible = await this.footwearPage.pincodeError.isVisible().catch(() => false);
    const errorText = errorVisible
      ? (await this.footwearPage.pincodeError.innerText()).trim().replace(/\s+/g, ' ')
      : '';

    return { pincode: rawPincode, bannerVisible, bannerText, errorVisible, errorText };
  }

  /**
   * Check all delivery pincodes from the Footwear CSV fixture.
   * @param {string} [relativePath='BDD/TestData/ToysAndGaming/footwearPincodes.csv']
   */
  async checkPincodesFromCsv(relativePath = 'BDD/TestData/ToysAndGaming/footwearPincodes.csv') {
    const { rows } = readCsvRows(relativePath);
    this.csvPincodeResults = [];
    for (const [pincode, city, expectedPrefix] of rows) {
      const outcome = await this.submitDeliveryPincode(pincode);
      this.csvPincodeResults.push({ ...outcome, city, expectedPrefix });
    }
  }

  /**
   * Assert every CSV pincode displayed its expected delivery banner without error.
   */
  verifyCsvPincodeBanners() {
    expect(this.csvPincodeResults.length).toBeGreaterThan(0);
    for (const res of this.csvPincodeResults) {
      expect(res.errorVisible, `Unexpected error for ${res.city} (${res.pincode})`).toBe(false);
      expect(res.bannerVisible, `Expected delivery banner for ${res.city}`).toBe(true);
      expect(res.bannerText).toContain(res.expectedPrefix);
    }
  }

  /**
   * Submit invalid pincode rows and record outcomes.
   * @param {Array<{ pincode: string, expectedError: string }>} rows
   */
  async submitInvalidPincodes(rows) {
    this.invalidPincodeResults = [];
    for (const row of rows) {
      const outcome = await this.submitDeliveryPincode(row.pincode);
      this.invalidPincodeResults.push({ ...outcome, expectedError: row.expectedError });
    }
  }

  /**
   * Assert invalid pincodes triggered inline error without displaying the delivery banner.
   */
  verifyInvalidPincodeErrors() {
    expect(this.invalidPincodeResults.length).toBeGreaterThan(0);
    for (const res of this.invalidPincodeResults) {
      expect(res.bannerVisible, `Banner should not show for "${res.pincode}"`).toBe(false);
      expect(res.errorVisible, `Error should show for "${res.pincode}"`).toBe(true);
      expect(res.errorText).toContain(res.expectedError);
    }
  }

  /**
   * Submit a single boundary pincode and store the outcome for assertion.
   * @param {string} pincode
   */
  async submitBoundaryPincode(pincode) {
    this.lastBoundaryResult = await this.submitDeliveryPincode(pincode);
  }

  /**
   * Assert boundary pincode outcome ('accepted' or 'rejected') and expected text.
   * @param {'accepted' | 'rejected'} outcome
   * @param {string} expectedText
   */
  verifyBoundaryPincodeOutcome(outcome, expectedText) {
    const res = this.lastBoundaryResult;
    expect(res).not.toBeNull();
    if (outcome === 'accepted') {
      expect(res.errorVisible).toBe(false);
      expect(res.bannerVisible).toBe(true);
      expect(res.bannerText).toContain(expectedText);
    } else {
      expect(res.bannerVisible).toBe(false);
      expect(res.errorVisible).toBe(true);
      expect(res.errorText).toContain(expectedText);
    }
  }

  /**
   * Filter Footwear by brand and sort by the given sort label.
   * @param {string} brandName
   * @param {string} sortLabel
   */
  async filterByBrandAndSort(brandName, sortLabel) {
    const brandLink = this.footwearPage.brandCheckboxLink(brandName);
    await brandLink.waitFor({ state: 'attached', timeout: 15000 });
    const prevHash = this.getCurrentUrl().split('#')[1] || '';
    const filterApiPromise = this.page
      .waitForResponse((res) => res.url().includes('GetSearchResultProductsFilters'), {
        timeout: 15000,
      })
      .catch(() => null);
    await brandLink.evaluate((el) => el.click());
    await filterApiPromise;
    await expect
      .poll(() => this.getCurrentUrl().split('#')[1] || '', { timeout: 15000 })
      .not.toBe(prevHash);

    await this.footwearPage.sortDropdown.scrollIntoViewIfNeeded();
    await this.clickElement(this.footwearPage.sortDropdown);
    await this.footwearPage.sortVisibleOptions.first().waitFor({ state: 'visible', timeout: 10000 });
    const sortApiPromise = this.page
      .waitForResponse((res) => res.url().includes('SearchResult.svc'), { timeout: 10000 })
      .catch(() => null);
    await this.footwearPage.sortVisibleOptions.filter({ hasText: sortLabel }).first().click();
    await sortApiPromise;
    await expect
      .poll(async () => await this.getText(this.footwearPage.sortSelectedLabel), { timeout: 15000 })
      .toBe(sortLabel);
  }

  /**
   * Assert Footwear URL hash preserves brand and sort parameters.
   * @param {string} brandFragment
   * @param {string} sortFragment
   */
  verifyBrandAndSortHash(brandFragment, sortFragment) {
    const url = this.getCurrentUrl();
    expect(url).toContain(brandFragment);
    expect(url).toContain(sortFragment);
  }
}

module.exports = FirstCryFootwearActions;
