const { Given, When, Then } = require('@cucumber/cucumber');
const FirstCryFootwearActions = require('../../../tests/PageActions/ToysAndGaming/FirstCryFootwearActions');

/**
 * Return the scenario-scoped FirstCryFootwearActions instance.
 * @param {object} world
 * @returns {FirstCryFootwearActions}
 */
function getFootwearActions(world) {
  if (!world.footwearActions) {
    world.footwearActions = new FirstCryFootwearActions(world.page);
  }
  return world.footwearActions;
}

Given('guest opens FirstCry Footwear page', async function () {
  await getFootwearActions(this).openFootwearPage();
});

When('guest inspects Footwear static page elements', async function () {
  await getFootwearActions(this).footwearPage.pageHeading.waitFor({
    state: 'visible',
    timeout: 15000,
  });
});

Then(
  'Footwear page displays heading containing {string} and active {string} chip',
  async function (headingFragment, chipText) {
    await getFootwearActions(this).verifyHeadingAndActiveChip(headingFragment, chipText);
  }
);

Then('Footwear pincode input and sort combobox are visible', async function () {
  await getFootwearActions(this).verifyPincodeAndSortVisible();
});

When('guest checks all delivery pincodes from Footwear CSV fixture', async function () {
  await getFootwearActions(this).checkPincodesFromCsv(
    'BDD/TestData/ToysAndGaming/footwearPincodes.csv'
  );
});

Then('each Footwear CSV pincode displays expected delivery banner without error', function () {
  getFootwearActions(this).verifyCsvPincodeBanners();
});

When('guest submits invalid Footwear pincodes:', async function (dataTable) {
  const rows = dataTable.hashes().map((r) => ({
    pincode: r.pincode,
    expectedError: r.expectedError,
  }));
  await getFootwearActions(this).submitInvalidPincodes(rows);
});

Then('Footwear pincode box shows inline error without delivery banner', function () {
  getFootwearActions(this).verifyInvalidPincodeErrors();
});

When('guest submits boundary pincode {string} on Footwear page', async function (pincode) {
  await getFootwearActions(this).submitBoundaryPincode(pincode);
});

Then(
  'Footwear pincode outcome is {string} with text {string}',
  function (outcome, expectedText) {
    getFootwearActions(this).verifyBoundaryPincodeOutcome(outcome, expectedText);
  }
);

When(
  'guest filters Footwear by brand {string} and sorts by {string}',
  async function (brandName, sortLabel) {
    await getFootwearActions(this).filterByBrandAndSort(brandName, sortLabel);
  }
);

Then(
  'Footwear URL hash preserves brand {string} and sort {string}',
  function (brandFragment, sortFragment) {
    getFootwearActions(this).verifyBrandAndSortHash(brandFragment, sortFragment);
  }
);
