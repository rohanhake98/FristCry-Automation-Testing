const { test } = require('@playwright/test');
const FirstCryBabyNamesCombinerActions = require('../../PageActions/Parenting/FirstCryBabyNamesCombinerActions');

test.describe('TS_BabyNames_01 - Baby Name Combiner POM Suite', () => {
  test.setTimeout(240000);
  test.use({
    userAgent:
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  });

  test('TC_BN_01 - Static positive combiner submission', async ({ page }) => {
    const combiner = new FirstCryBabyNamesCombinerActions(page);
    await combiner.openCombinerPage();
    await combiner.enterParentsAndGender('Rahul', 'Priya', 'Boy');
    await combiner.clickGenerateNames();
    await combiner.verifyCombinerResultDisplayed();
  });

  test('TC_BN_02 to TC_BN_04 - Generate combined names for each gender', async ({ page }) => {
    const combiner = new FirstCryBabyNamesCombinerActions(page);
    await combiner.submitGenderCases([
      { caseId: 'TC_BN_02', parent1: 'Amit', parent2: 'Neha', gender: 'Girl', expectedGender: 'girl' },
      { caseId: 'TC_BN_03', parent1: 'Rohan', parent2: 'Sneha', gender: 'Both', expectedGender: 'unisex' },
      { caseId: 'TC_BN_04', parent1: 'Vikram', parent2: 'Anjali', gender: 'Boy', expectedGender: 'boy' },
    ]);
    await combiner.verifyGenderCaseUrls();
  });

  test('TC_BN_06 - Boundary numeric, special-character, and single-character inputs', async ({ page }) => {
    const combiner = new FirstCryBabyNamesCombinerActions(page);
    await combiner.submitBoundaryCases([
      { parent1: '12345', parent2: '67890', expectedBehavior: 'numeric-result' },
      { parent1: '@#$%', parent2: '^&*()', expectedBehavior: 'enter-both-validation' },
      { parent1: 'a', parent2: 'b', expectedBehavior: 'single-character-result' },
    ]);
    await combiner.verifyBoundaryResults();
  });

  test('TC_BN_25 - Validate combiner inputs from Excel data', async ({ page }) => {
    const combiner = new FirstCryBabyNamesCombinerActions(page);
    await combiner.submitExcelCombinerCases(
      'BDD/TestData/Parenting/baby_names_finder_inputs.xlsx',
      'CombinerCases'
    );
    await combiner.verifyExcelCombinerResults();
  });
});
