const { Given, When, Then } = require('@cucumber/cucumber');
const FirstCryFranchiseeActions = require('../../../tests/PageActions/ToysAndGaming/FirstCryFranchiseeActions');

/**
 * Return the scenario-scoped FirstCryFranchiseeActions instance.
 * @param {object} world
 * @returns {FirstCryFranchiseeActions}
 */
function getFranchiseeActions(world) {
  if (!world.franchiseeActions) {
    world.franchiseeActions = new FirstCryFranchiseeActions(world.page);
  }
  return world.franchiseeActions;
}

Given('guest opens FirstCry Become a Franchisee page', async function () {
  await getFranchiseeActions(this).openFranchiseePage();
});

When('guest inspects Franchisee static heading, benefits and form defaults', async function () {
  await getFranchiseeActions(this).franPage.pageHeading.waitFor({
    state: 'visible',
    timeout: 15000,
  });
});

Then(
  'Franchisee page displays {string}, disabled State and City, and {string} prefix',
  async function (expectedHeading, expectedPrefix) {
    await getFranchiseeActions(this).verifyStaticDefaults(expectedHeading, expectedPrefix);
  }
);

When('guest tests all invalid email, mobile and pincode rows from Franchisee CSV', async function () {
  await getFranchiseeActions(this).testInvalidRowsFromCsv(
    'BDD/TestData/ToysAndGaming/franchiseeInvalidData.csv'
  );
});

Then('each Franchisee CSV row triggers exact email, mobile and pincode errors', function () {
  getFranchiseeActions(this).verifyCsvValidationErrors();
});

When('guest triggers empty Franchisee form submission via Enter key', async function () {
  await getFranchiseeActions(this).submitEmptyViaEnter();
});

Then('Franchisee form displays all mandatory field error messages', async function () {
  await getFranchiseeActions(this).verifyAllMandatoryErrorsDisplayed();
});

When(
  'guest enters over-length pincode {string} and mobile {string} on Franchisee form',
  async function (overPin, overMobile) {
    await getFranchiseeActions(this).enterOverLengthPinAndMobile(overPin, overMobile);
  }
);

Then(
  'Franchisee truncates pincode to {string}, mobile to {string} and rejects non-6-9 start',
  function (expectedPin, expectedMobile) {
    getFranchiseeActions(this).verifyMaxlengthAndMobileStart(expectedPin, expectedMobile);
  }
);

When(
  'guest switches conditional Franchisee enquiry and store dropdowns then clicks Reset',
  async function () {
    await getFranchiseeActions(this).switchConditionalDropdownsAndReset();
  }
);

Then('Franchisee adapts Capital options for Firstcry vs Babyhug and Reset clears form', async function () {
  await getFranchiseeActions(this).verifyConditionalCapitalAndReset();
});
