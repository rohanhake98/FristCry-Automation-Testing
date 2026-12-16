const { test } = require('@playwright/test');
const FirstCryPregnancyDueDateActions = require('../../PageActions/Parenting/FirstCryPregnancyDueDateActions');

test.describe('TS_Parenting_03 - Pregnancy Due Date Calculator POM Suite', () => {
  test.setTimeout(120000);
  test.use({
    userAgent:
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  });

  test('TC_PG_07 - Static LMP/cycle 28 due-date calculation', async ({ page }) => {
    const dueDate = new FirstCryPregnancyDueDateActions(page);
    await dueDate.openCalculatorPage();
    await dueDate.submitLmpAndCycle('2026-06-01', '28');
    await dueDate.verifyEstimatedResultDisplayed();
  });

  test('TC_PG_08 and TC_PG_09 - Calculate due dates for different cycle lengths', async ({ page }) => {
    const dueDate = new FirstCryPregnancyDueDateActions(page);
    await dueDate.submitCycleCases([
      { caseId: 'TC_PG_08', date: '2026-06-01', cycle: '21' },
      { caseId: 'TC_PG_09', date: '2026-06-01', cycle: '35' },
    ]);
    await dueDate.verifyCycleCaseResults();
  });

  test('TC_PG_10 - Negative future date boundary', async ({ page }) => {
    const dueDate = new FirstCryPregnancyDueDateActions(page);
    await dueDate.openCalculatorPage();
    await dueDate.submitLmpAndCycle('2027-12-01', '28');
    await dueDate.verifyUsableCalculatorState();
  });

  test('TC_PG_11 - Boundary blank and stale date validation', async ({ page }) => {
    const dueDate = new FirstCryPregnancyDueDateActions(page);
    await dueDate.submitPeriodBoundaryCases([
      { inputType: 'blank', date: '', cycle: '', expectedBehavior: 'first-day-validation' },
      { inputType: 'stale', date: '2020-01-01', cycle: '28', expectedBehavior: 'usable-calculator' },
    ]);
    await dueDate.verifyPeriodBoundaryResults();
  });

  test('TC_PG_12 - Calculate due dates from Excel data', async ({ page }) => {
    const dueDate = new FirstCryPregnancyDueDateActions(page);
    await dueDate.calculateExcelDueDateCases(
      'BDD/TestData/Parenting/baby_names_finder_inputs.xlsx',
      'DueDateCases'
    );
    await dueDate.verifyExcelDueDateResults();
  });
});
