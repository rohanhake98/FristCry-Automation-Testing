const { Given, When, Then } = require('@cucumber/cucumber');
const FirstCryBabyNamesCombinerActions = require('../../../tests/PageActions/Parenting/FirstCryBabyNamesCombinerActions');

/**
 * Return the scenario-scoped FirstCryBabyNamesCombinerActions instance.
 * @param {object} world
 * @returns {FirstCryBabyNamesCombinerActions}
 */
function getCombinerActions(world) {
  if (!world.babyNamesCombinerActions) {
    world.babyNamesCombinerActions = new FirstCryBabyNamesCombinerActions(world.page);
  }
  return world.babyNamesCombinerActions;
}

Given('the user is on the FirstCry Baby Name Combiner page', async function () {
  await getCombinerActions(this).openCombinerPage();
});

When(
  'the user enters parent names {string} and {string} and selects gender {string}',
  async function (parent1, parent2, gender) {
    await getCombinerActions(this).enterParentsAndGender(parent1, parent2, gender);
  }
);

When('the user clicks GENERATE NAMES', async function () {
  await getCombinerActions(this).clickGenerateNames();
});

Then('combined baby names or a valid result page is displayed without error', async function () {
  await getCombinerActions(this).verifyCombinerResultDisplayed();
});

When('the user submits these parent-name and gender cases:', { timeout: 240 * 1000 }, async function (dataTable) {
  await getCombinerActions(this).submitGenderCases(dataTable.hashes());
});

Then('each parent-name and gender case should match its generated URL', async function () {
  await getCombinerActions(this).verifyGenderCaseUrls();
});

Then('a validation message matching {string} is displayed', async function (expectedMessage) {
  await getCombinerActions(this).verifyValidationMessage(expectedMessage);
});

When('the user submits these boundary parent-name inputs:', { timeout: 240 * 1000 }, async function (dataTable) {
  await getCombinerActions(this).submitBoundaryCases(dataTable.hashes());
});

Then('each boundary input should match its expected behavior', async function () {
  await getCombinerActions(this).verifyBoundaryResults();
});

When(
  'the user submits all combiner cases from Excel file {string} sheet {string}',
  { timeout: 240 * 1000 },
  async function (excelFile, sheetName) {
    await getCombinerActions(this).submitExcelCombinerCases(excelFile, sheetName);
  }
);

Then('all Excel combiner cases should match their expected URL and result', async function () {
  await getCombinerActions(this).verifyExcelCombinerResults();
});
