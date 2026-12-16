/**
 * Page Object containing FirstCry Become a Franchisee form, validation errors, and dropdown locators.
 */
class FirstCryFranchiseePage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
    this.franchiseeUrl = 'https://www.firstcry.com/franchisee?ref2=fcdsk_bottomstrip_franchisee';

    this.pageHeading = page.locator('h1').first();
    this.firstNameInput = page.locator('#etname');
    this.lastNameInput = page.locator('#etLname');
    this.pincodeInput = page.locator('#etPincode');
    this.locationInput = page.locator('#etLocation');
    this.stateInput = page.locator('#etState');
    this.cityInput = page.locator('#dvcity');
    this.mobilePrefixInput = page.locator('#txtMobileNoPrefix');
    this.mobileInput = page.locator('#mobno');
    this.emailInput = page.locator('#txtEmail');

    this.enquiryTypeSelect = page.locator('#dvEnquirytype');
    this.propertyTypeSelect = page.locator('#dvTypeofProperty');
    this.areaSelect = page.locator('#dvArea');
    this.storeTypeSelect = page.locator('#storetype');
    this.capitalSelect = page.locator('#capital');
    this.commentInput = page.locator('#comment');
    this.aboutUsSelect = page.locator('#aboutus');
    this.captchaInput = page.locator('.user-text[placeholder="Enter Captcha"]').first();

    this.submitButton = page.locator('#btnSubmit');
    this.resetButton = page.locator('input[value="Reset"]').first();

    this.firstNameError = page.locator('#erretname');
    this.lastNameError = page.locator('#erretLname');
    this.pincodeError = page.locator('#erretPincode');
    this.cityError = page.locator('#errdvcity');
    this.mobileError = page.locator('#ErrMobileNo');
    this.emailError = page.locator('#ErrEmailID');
    this.enquiryTypeError = page.locator('#errdvEnquirytype');
    this.commentError = page.locator('#errcomment');
    this.aboutUsError = page.locator('#erraboutus');
    this.captchaError = page.locator('#errCaptcha');
  }
}

module.exports = FirstCryFranchiseePage;
