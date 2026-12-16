const { test } = require('@playwright/test');
const FirstCryFranchiseeActions = require('../../PageActions/ToysAndGaming/FirstCryFranchiseeActions');

test.describe('TS_FRANCHISEE_01 - FirstCry Become a Franchisee POM Suite', () => {
  test.setTimeout(120000);
  test.use({
    userAgent:
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  });

  test('Verify Franchisee heading, benefits, disabled State/City and +91 prefix', async ({
    page,
  }) => {
    const fran = new FirstCryFranchiseeActions(page);
    await fran.openFranchiseePage();
    await fran.verifyStaticDefaults('Franchisee', '+91');
  });

  test('Verify invalid email, mobile and pincode rows from CSV trigger inline errors', async ({
    page,
  }) => {
    const fran = new FirstCryFranchiseeActions(page);
    await fran.openFranchiseePage();
    await fran.testInvalidRowsFromCsv('BDD/TestData/ToysAndGaming/franchiseeInvalidData.csv');
    fran.verifyCsvValidationErrors();
  });

  test('Verify empty submission via Enter key displays all mandatory field errors', async ({
    page,
  }) => {
    const fran = new FirstCryFranchiseeActions(page);
    await fran.openFranchiseePage();
    await fran.submitEmptyViaEnter();
    await fran.verifyAllMandatoryErrorsDisplayed();
  });

  test('Verify 6-digit pincode and 10-digit mobile maxlength truncation and [6-9] check', async ({
    page,
  }) => {
    const fran = new FirstCryFranchiseeActions(page);
    await fran.openFranchiseePage();
    await fran.enterOverLengthPinAndMobile('12345678', '123456789012');
    fran.verifyMaxlengthAndMobileStart('123456', '1234567890');
  });

  test('Verify conditional Enquiry/Store/Capital dropdowns and Reset button behavior', async ({
    page,
  }) => {
    const fran = new FirstCryFranchiseeActions(page);
    await fran.openFranchiseePage();
    await fran.switchConditionalDropdownsAndReset();
    await fran.verifyConditionalCapitalAndReset();
  });
});
