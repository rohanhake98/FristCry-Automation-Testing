const { Given, When, Then } = require('@cucumber/cucumber');
const FirstCryPregnancyDueDateActions = require('../../../tests/PageActions/Parenting/FirstCryPregnancyDueDateActions');

/**
 * Return the scenario-scoped FirstCryPregnancyDueDateActions instance.
 * @param {object} world
 * @returns {FirstCryPregnancyDueDateActions}
 */
function getDueDateActions(world) {
  if (!world.pregnancyDueDateActions) {
    world.pregnancyDueDateActions = new FirstCryPregnancyDueDateActions(world.page);
  }
  return world.pregnancyDueDateActions;
}

Given('the user is on the Pregnancy Due Date Calculator', async function () {
  await getDueDateActions(this).openCalculatorPage();
});

When('the user opens an LMP result for {string} and cycle {string}', async function (dateStr, cycleStr) {
  await getDueDateActions(this).submitLmpAndCycle(dateStr, cycleStr);
});

Then('the due-date page displays the estimated result', async function () {
  await getDueDateActions(this).verifyEstimatedResultDisplayed();
});

When('the user opens these LMP and cycle cases:', async function (dataTable) {
  await getDueDateActions(this).submitCycleCases(dataTable.hashes());
});

Then('each due-date case displays the estimated result', async function () {
  await getDueDateActions(this).verifyCycleCaseResults();
});

When('the user submits period date {string} and cycle {string}', async function (dateStr, cycleStr) {
  await getDueDateActions(this).submitLmpAndCycle(dateStr, cycleStr);
});

Then('the calculator remains usable without producing an invalid result', async function () {
  await getDueDateActions(this).verifyUsableCalculatorState();
});

When('the user submits these period-date cases:', async function (dataTable) {
  await getDueDateActions(this).submitPeriodBoundaryCases(dataTable.hashes());
});

Then('each period-date case should match its expected behavior', async function () {
  await getDueDateActions(this).verifyPeriodBoundaryResults();
});

When(
  'the user calculates all due-date cases from Excel file {string} sheet {string}',
  async function (excelFile, sheetName) {
    await getDueDateActions(this).calculateExcelDueDateCases(excelFile, sheetName);
  }
);

Then('all Excel due-date cases should match their expected result', async function () {
  await getDueDateActions(this).verifyExcelDueDateResults();
});
