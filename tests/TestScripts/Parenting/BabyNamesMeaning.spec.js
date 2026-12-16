const { test } = require('@playwright/test');
const FirstCryBabyNamesMeaningActions = require('../../PageActions/Parenting/FirstCryBabyNamesMeaningActions');

test.describe('TS_BabyNames_04 - Meaning and Category Search POM Suite', () => {
  test.setTimeout(120000);
  test.use({
    userAgent:
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  });

  test('TC_BN_19 - Static love meaning search', async ({ page }) => {
    const meaning = new FirstCryBabyNamesMeaningActions(page);
    await meaning.openMeaningLandingPage();
    await meaning.openMeaningCategory('love');
    await meaning.verifyMeaningNamesDisplayed();
  });

  test('TC_BN_21 - Browse names for multiple meanings', async ({ page }) => {
    const meaning = new FirstCryBabyNamesMeaningActions(page);
    await meaning.openMeaningLandingPage();
    await meaning.openMeaningCategories([
      { meaning: 'sun' },
      { meaning: 'light' },
      { meaning: 'peace' },
    ]);
    await meaning.verifyAllMeaningCategoriesDisplayed();
  });

  test('TC_BN_22 - Negative unmatched meaning boundary', async ({ page }) => {
    const meaning = new FirstCryBabyNamesMeaningActions(page);
    await meaning.openMeaningLandingPage();
    await meaning.openMeaningCategory('zzznonexistentmeaning999');
    await meaning.verifyUsableGuestState();
  });

  test('TC_BN_23 - Negative special-character meaning boundary', async ({ page }) => {
    const meaning = new FirstCryBabyNamesMeaningActions(page);
    await meaning.openMeaningLandingPage();
    await meaning.openMeaningCategory('@#$%');
    await meaning.verifyUsableGuestState();
  });

  test('TC_BN_27 - Browse meaning cases from Excel data', async ({ page }) => {
    const meaning = new FirstCryBabyNamesMeaningActions(page);
    await meaning.openMeaningLandingPage();
    await meaning.browseExcelMeaningCases(
      'BDD/TestData/Parenting/baby_names_finder_inputs.xlsx',
      'MeaningCases'
    );
    await meaning.verifyExcelMeaningResults();
  });
});
