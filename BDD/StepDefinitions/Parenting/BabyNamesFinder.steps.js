const { Given, When, Then } = require('@cucumber/cucumber');
const FirstCryBabyNamesFinderActions = require('../../../tests/PageActions/Parenting/FirstCryBabyNamesFinderActions');

/**
 * Return the scenario-scoped FirstCryBabyNamesFinderActions instance.
 * @param {object} world
 * @returns {FirstCryBabyNamesFinderActions}
 */
function getFinderActions(world) {
  if (!world.babyNamesFinderActions) {
    world.babyNamesFinderActions = new FirstCryBabyNamesFinderActions(world.page);
  }
  return world.babyNamesFinderActions;
}

Given('the user is on the FirstCry Baby Names Finder page', async function () {
  await getFinderActions(this).openFinderPage();
});

When('the user opens the {string} gender category', async function (gender) {
  await getFinderActions(this).openGenderCategory(gender);
});

When('the user opens the {string} religion category', async function (religion) {
  await getFinderActions(this).openReligionCategory(religion);
});

Then('the category result page displays names without a server error', async function () {
  await getFinderActions(this).verifyCategoryNamesDisplayed();
});

When('the user browses these finder category cases:', async function (dataTable) {
  await getFinderActions(this).browseFinderCategoryCases(dataTable.hashes());
});

Then('each finder category case displays names without a server error', async function () {
  await getFinderActions(this).verifyCategoryCaseResults();
});

When('the user opens the Rashi category', async function () {
  await getFinderActions(this).openRashiCategory();
});

When('the user opens the Finder category page', async function () {
  await getFinderActions(this).openFinderPage();
});

Then('the pages display a usable guest state', async function () {
  await getFinderActions(this).verifyUsableGuestState();
});

When(
  'the user browses all Finder cases from Excel file {string} sheet {string}',
  async function (excelFile, sheetName) {
    await getFinderActions(this).browseExcelFinderCases(excelFile, sheetName);
  }
);

Then('all Excel Finder cases should match their expected behavior', async function () {
  await getFinderActions(this).verifyExcelFinderResults();
});
