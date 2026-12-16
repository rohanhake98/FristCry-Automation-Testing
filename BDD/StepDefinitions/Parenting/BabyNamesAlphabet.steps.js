const { Given, When, Then } = require('@cucumber/cucumber');
const FirstCryBabyNamesAlphabetActions = require('../../../tests/PageActions/Parenting/FirstCryBabyNamesAlphabetActions');

/**
 * Return the scenario-scoped FirstCryBabyNamesAlphabetActions instance.
 * @param {object} world
 * @returns {FirstCryBabyNamesAlphabetActions}
 */
function getAlphabetActions(world) {
  if (!world.babyNamesAlphabetActions) {
    world.babyNamesAlphabetActions = new FirstCryBabyNamesAlphabetActions(world.page);
  }
  return world.babyNamesAlphabetActions;
}

Given('the user is on a FirstCry Baby Names alphabet page', async function () {
  await getAlphabetActions(this).openAlphabetIndexPage();
});

When('the user browses {string} names starting with {string}', async function (gender, letter) {
  await getAlphabetActions(this).browseByGenderAndLetter(gender, letter);
});

Then('the Boy\\/A names page displays a matching title and names', async function () {
  await getAlphabetActions(this).verifyAlphabetPageAndNames('Boy', 'A');
});

Then('the Girl\\/S names page displays a matching title and names', async function () {
  await getAlphabetActions(this).verifyAlphabetPageAndNames('Girl', 'S');
});

When('the user browses these alphabet cases:', async function (dataTable) {
  await getAlphabetActions(this).browseAlphabetCases(dataTable.hashes());
});

Then('each selected alphabet page displays matching names', async function () {
  await getAlphabetActions(this).verifyAlphabetCaseResults();
});

When('the user opens an invalid numeric alphabet route', async function () {
  await getAlphabetActions(this).openInvalidNumericRoute();
});

Then('the page remains in a usable guest state', async function () {
  await getAlphabetActions(this).verifyUsableGuestState();
});

When(
  'the user browses all alphabet cases from Excel file {string} sheet {string}',
  async function (excelFile, sheetName) {
    await getAlphabetActions(this).browseExcelAlphabetCases(excelFile, sheetName);
  }
);

Then('all Excel alphabet cases should match their expected page', async function () {
  await getAlphabetActions(this).verifyExcelAlphabetResults();
});
