const { test } = require('@playwright/test');
const FirstCryBabyNamesAlphabetActions = require('../../PageActions/Parenting/FirstCryBabyNamesAlphabetActions');

test.describe('TS_BabyNames_03 - Browse Baby Names by Alphabet POM Suite', () => {
  test.setTimeout(120000);
  test.use({
    userAgent:
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  });

  test('TC_BN_14 - Static Boy/A alphabet browse', async ({ page }) => {
    const alphabet = new FirstCryBabyNamesAlphabetActions(page);
    await alphabet.openAlphabetIndexPage();
    await alphabet.browseByGenderAndLetter('Boy', 'A');
    await alphabet.verifyAlphabetPageAndNames('Boy', 'A');
  });

  test('TC_BN_15 - Static Girl/S alphabet browse', async ({ page }) => {
    const alphabet = new FirstCryBabyNamesAlphabetActions(page);
    await alphabet.openAlphabetIndexPage();
    await alphabet.browseByGenderAndLetter('Girl', 'S');
    await alphabet.verifyAlphabetPageAndNames('Girl', 'S');
  });

  test('TC_BN_16 - Browse Unisex names starting with multiple letters', async ({ page }) => {
    const alphabet = new FirstCryBabyNamesAlphabetActions(page);
    await alphabet.openAlphabetIndexPage();
    await alphabet.browseAlphabetCases([
      { gender: 'Unisex', letter: 'K' },
      { gender: 'Unisex', letter: 'R' },
      { gender: 'Unisex', letter: 'V' },
    ]);
    await alphabet.verifyAlphabetCaseResults();
  });

  test('TC_BN_17 - Negative invalid alphabet boundary', async ({ page }) => {
    const alphabet = new FirstCryBabyNamesAlphabetActions(page);
    await alphabet.openAlphabetIndexPage();
    await alphabet.openInvalidNumericRoute();
    await alphabet.verifyUsableGuestState();
  });

  test('TC_BN_26 - Browse alphabet cases from Excel data', async ({ page }) => {
    const alphabet = new FirstCryBabyNamesAlphabetActions(page);
    await alphabet.openAlphabetIndexPage();
    await alphabet.browseExcelAlphabetCases(
      'BDD/TestData/Parenting/baby_names_finder_inputs.xlsx',
      'AlphabetCases'
    );
    await alphabet.verifyExcelAlphabetResults();
  });
});
