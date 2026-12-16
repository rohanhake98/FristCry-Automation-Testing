const { expect } = require('@playwright/test');
const BaseLibrary = require('../../BaseLibrary/BaseLibrary');
const FirstCryFranchiseePage = require('../../PageObjects/ToysAndGaming/FirstCryFranchiseePage');
const { readCsvRows } = require('../../../BDD/utils/dataReader');

/**
 * Page Actions for FirstCry Become a Franchisee Enquiry Form scenarios (TS_FRANCHISEE_01).
 */
class FirstCryFranchiseeActions extends BaseLibrary {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    super(page);
    this.franPage = new FirstCryFranchiseePage(page);
    this.csvValidationResults = [];
    this.truncatedPinValue = '';
    this.truncatedMobileValue = '';
    this.non6To9MobileError = '';
    this.firstcryCapitalOptions = [];
    this.babyhugCapitalOptions = [];
  }

  /**
   * Open the Become a Franchisee page and wait for form inputs to load.
   */
  async openFranchiseePage() {
    const response = await this.navigateTo(this.franPage.franchiseeUrl);
    expect(response ? response.status() : null).toBe(200);
    await this.franPage.pageHeading.waitFor({ state: 'visible', timeout: 15000 });
    await this.page.waitForLoadState('load', { timeout: 15000 }).catch(() => {});
  }

  /**
   * Verify Franchisee heading, disabled State/City inputs, and +91 mobile prefix.
   * @param {string} expectedHeading
   * @param {string} expectedPrefix
   */
  async verifyStaticDefaults(expectedHeading, expectedPrefix) {
    expect(await this.getText(this.franPage.pageHeading)).toContain(expectedHeading);
    expect(await this.franPage.stateInput.isDisabled()).toBe(true);
    expect(await this.franPage.cityInput.isDisabled()).toBe(true);

    const prefixValue = await this.franPage.mobilePrefixInput.inputValue();
    const prefixPlaceholder = (await this.franPage.mobilePrefixInput.getAttribute('placeholder')) || '';
    expect(prefixValue === expectedPrefix || prefixPlaceholder === expectedPrefix).toBe(true);
  }

  /**
   * Trigger form validation cleanly without pointer interception from floating bottom banners.
   */
  async triggerFormSubmit() {
    await this.franPage.submitButton.evaluate((el) => el.click());
    await this.page.waitForTimeout(300);
  }

  /**
   * Test all invalid email, mobile, and pincode rows from the Franchisee CSV fixture.
   * @param {string} [relativePath='BDD/TestData/ToysAndGaming/franchiseeInvalidData.csv']
   */
  async testInvalidRowsFromCsv(
    relativePath = 'BDD/TestData/ToysAndGaming/franchiseeInvalidData.csv'
  ) {
    const { rows } = readCsvRows(relativePath);
    this.csvValidationResults = [];

    for (const [email, mobile, pincode, expectedEmailErr, expectedMobErr, expectedPinErr] of rows) {
      await this.franPage.emailInput.fill(email);
      await this.franPage.mobileInput.fill(mobile);
      await this.franPage.pincodeInput.fill(pincode);
      await this.triggerFormSubmit();

      this.csvValidationResults.push({
        email,
        mobile,
        pincode,
        expectedEmailErr,
        expectedMobErr,
        expectedPinErr,
        actualEmailErr: await this.getOptionalText(this.franPage.emailError),
        actualMobErr: await this.getOptionalText(this.franPage.mobileError),
        actualPinErr: await this.getOptionalText(this.franPage.pincodeError),
      });
    }
  }

  /**
   * Assert every CSV row produced exact email, mobile, and pincode inline errors.
   */
  verifyCsvValidationErrors() {
    expect(this.csvValidationResults.length).toBeGreaterThan(0);
    for (const res of this.csvValidationResults) {
      expect(res.actualEmailErr).toContain(res.expectedEmailErr);
      expect(res.actualMobErr).toContain(res.expectedMobErr);
      expect(res.actualPinErr).toContain(res.expectedPinErr);
    }
  }

  /**
   * Trigger empty form submission by pressing Enter on the First Name field.
   */
  async submitEmptyViaEnter() {
    await this.franPage.firstNameInput.click();
    await this.franPage.firstNameInput.press('Enter');
    await this.page.waitForTimeout(400);
  }

  /**
   * Assert all mandatory field error messages become visible on empty submission.
   */
  async verifyAllMandatoryErrorsDisplayed() {
    const mandatoryPairs = [
      [this.franPage.firstNameError, 'Please enter first name.'],
      [this.franPage.lastNameError, 'Please enter last name.'],
      [this.franPage.pincodeError, 'Please enter pincode.'],
      [this.franPage.cityError, 'Please enter city.'],
      [this.franPage.mobileError, 'Please enter Mobile No.'],
      [this.franPage.emailError, 'Please Enter Email Address'],
      [this.franPage.enquiryTypeError, 'Please Select Enquiry Type'],
      [this.franPage.commentError, 'Please describe yourself'],
      [this.franPage.aboutUsError, 'Please select source medium'],
      [this.franPage.captchaError, 'Please Enter Captcha'],
    ];

    for (const [locator, expectedText] of mandatoryPairs) {
      await expect(locator).toBeVisible();
      expect(await this.getText(locator)).toContain(expectedText);
    }
  }

  /**
   * Enter over-length pincode and mobile values via typing to verify maxlength truncation and [6-9] start check.
   * @param {string} overPin
   * @param {string} overMobile
   */
  async enterOverLengthPinAndMobile(overPin, overMobile) {
    await this.franPage.pincodeInput.fill('');
    await this.franPage.pincodeInput.click();
    await this.franPage.pincodeInput.pressSequentially(overPin);
    this.truncatedPinValue = await this.franPage.pincodeInput.inputValue();

    await this.franPage.mobileInput.fill('');
    await this.franPage.mobileInput.click();
    await this.franPage.mobileInput.pressSequentially(overMobile);
    this.truncatedMobileValue = await this.franPage.mobileInput.inputValue();

    await this.triggerFormSubmit();
    this.non6To9MobileError = await this.getOptionalText(this.franPage.mobileError);
  }

  /**
   * Assert pincode/mobile maxlength truncation and non-[6-9] mobile start error.
   * @param {string} expectedPin
   * @param {string} expectedMobile
   */
  verifyMaxlengthAndMobileStart(expectedPin, expectedMobile) {
    expect(this.truncatedPinValue).toBe(expectedPin);
    expect(this.truncatedMobileValue).toBe(expectedMobile);
    expect(this.non6To9MobileError).toContain('Please provide correct mobile No.');
  }

  /**
   * Switch Enquiry Type and Store Type dropdowns to capture Capital options, then click Reset.
   */
  async switchConditionalDropdownsAndReset() {
    await this.franPage.firstNameInput.fill('TestUser');
    await this.franPage.enquiryTypeSelect.selectOption({ label: 'Have space to rent' });
    await expect(this.franPage.propertyTypeSelect).toBeVisible();

    await this.franPage.enquiryTypeSelect.selectOption({ label: 'Looking for Franchisee' });
    await expect(this.franPage.storeTypeSelect).toBeVisible();

    await this.franPage.storeTypeSelect.selectOption({ label: 'Firstcry Store' });
    await this.page.waitForTimeout(200);
    this.firstcryCapitalOptions = await this.franPage.capitalSelect.evaluate((sel) =>
      Array.from(sel.options).map((o) => o.text.trim())
    );

    await this.franPage.storeTypeSelect.selectOption({ label: 'Babyhug Store' });
    await this.page.waitForTimeout(200);
    this.babyhugCapitalOptions = await this.franPage.capitalSelect.evaluate((sel) =>
      Array.from(sel.options).map((o) => o.text.trim())
    );

    await this.franPage.resetButton.evaluate((el) => el.click());
    await this.page.waitForTimeout(300);
  }

  /**
   * Assert Capital options adapt for Firstcry vs Babyhug stores and Reset cleared the form.
   */
  async verifyConditionalCapitalAndReset() {
    expect(this.firstcryCapitalOptions.some((o) => o.includes('50 to 70 Lakhs'))).toBe(true);
    expect(this.babyhugCapitalOptions.some((o) => o.includes('35 to 50 Lakhs'))).toBe(true);
    expect(await this.franPage.firstNameInput.inputValue()).toBe('');
    expect(await this.franPage.emailInput.inputValue()).toBe('');
  }
}

module.exports = FirstCryFranchiseeActions;
