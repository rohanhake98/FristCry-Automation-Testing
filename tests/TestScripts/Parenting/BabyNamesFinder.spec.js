const { test } = require('@playwright/test');
const FirstCryBabyNamesFinderActions = require('../../PageActions/Parenting/FirstCryBabyNamesFinderActions');

test.describe('TS_BabyNames_02 - Baby Names Finder POM Suite', () => {
  test.setTimeout(120000);
  test.use({
    userAgent:
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  });

  test('TC_BN_08 - Static Boy/Hindu finder categories', async ({ page }) => {
    const finder = new FirstCryBabyNamesFinderActions(page);
    await finder.openFinderPage();
    await finder.openGenderCategory('Boy');
    await finder.openReligionCategory('Hindu');
    await finder.verifyCategoryNamesDisplayed();
  });

  test('TC_BN_09 to TC_BN_11 - Browse names by gender and religion', async ({ page }) => {
    const finder = new FirstCryBabyNamesFinderActions(page);
    await finder.openFinderPage();
    await finder.browseFinderCategoryCases([
      { caseId: 'TC_BN_09', gender: 'Girl', religion: 'Muslim' },
      { caseId: 'TC_BN_10', gender: 'Boy', religion: 'Christianity' },
      { caseId: 'TC_BN_11', gender: 'Girl', religion: 'Sikh' },
    ]);
    await finder.verifyCategoryCaseResults();
  });

  test('TC_BN_12 - Negative no-match Rashi/More Filters boundary', async ({ page }) => {
    const finder = new FirstCryBabyNamesFinderActions(page);
    await finder.openFinderPage();
    await finder.openRashiCategory();
    await finder.openFinderPage();
    await finder.verifyUsableGuestState();
  });

  test('TC_BN_24 - Search all Finder cases from Excel data', async ({ page }) => {
    const finder = new FirstCryBabyNamesFinderActions(page);
    await finder.openFinderPage();
    await finder.browseExcelFinderCases(
      'BDD/TestData/Parenting/baby_names_finder_inputs.xlsx',
      'FinderCases'
    );
    await finder.verifyExcelFinderResults();
  });
});
