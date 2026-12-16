const { Given, When, Then } = require('@cucumber/cucumber');
const FirstCryBabyNamesMeaningActions = require('../../../tests/PageActions/Parenting/FirstCryBabyNamesMeaningActions');

/**
 * Return the scenario-scoped FirstCryBabyNamesMeaningActions instance.
 * @param {object} world
 * @returns {FirstCryBabyNamesMeaningActions}
 */
function getMeaningActions(world) {
  if (!world.babyNamesMeaningActions) {
    world.babyNamesMeaningActions = new FirstCryBabyNamesMeaningActions(world.page);
  }
  return world.babyNamesMeaningActions;
}

Given('the user is on the FirstCry Baby Names Meaning page', async function () {
  await getMeaningActions(this).openMeaningLandingPage();
});

When('the user opens the love meaning category', async function () {
  await getMeaningActions(this).openMeaningCategory('love');
});

Then('meaning names are displayed without an application error', async function () {
  await getMeaningActions(this).verifyMeaningNamesDisplayed();
});

When('the user opens the Theme category', async function () {
  await getMeaningActions(this).openThemeCategory();
});

Then('theme names are displayed without an application error', async function () {
  await getMeaningActions(this).verifyMeaningNamesDisplayed();
});

When('the user opens these meaning categories:', async function (dataTable) {
  await getMeaningActions(this).openMeaningCategories(dataTable.hashes());
});

Then('all selected meaning categories display names without an application error', async function () {
  await getMeaningActions(this).verifyAllMeaningCategoriesDisplayed();
});

When('the user opens an unmatched meaning', async function () {
  await getMeaningActions(this).openMeaningCategory('zzznonexistentmeaning999');
});

When('the user opens a special-character meaning', async function () {
  await getMeaningActions(this).openMeaningCategory('@#$%');
});

Then('the meaning page remains in a usable guest state', async function () {
  await getMeaningActions(this).verifyUsableGuestState();
});

When(
  'the user browses all meaning cases from Excel file {string} sheet {string}',
  async function (excelFile, sheetName) {
    await getMeaningActions(this).browseExcelMeaningCases(excelFile, sheetName);
  }
);

Then('all Excel meaning cases should match their expected page', async function () {
  await getMeaningActions(this).verifyExcelMeaningResults();
});
