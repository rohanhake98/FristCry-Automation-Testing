const { test } = require('@playwright/test');
const FirstCryGirlFashionGuestEntryActions = require('../../PageActions/GirlFashion/FirstCryGirlFashionGuestEntryActions');

test.describe('TS_GF_ENTRY_01 - Girl Fashion Guest Entry, Search & Gender Mode Suite', () => {
  test.setTimeout(120000);
  test.use({
    userAgent:
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  });

  test('TC_HOME_01_01_04_05_08 Homepage guest entry, identity, pincode and cart destination', async ({
    page,
  }) => {
    const gf = new FirstCryGirlFashionGuestEntryActions(page);
    await gf.openHomepageAsGuest();
    await gf.verifyHomepageEntryLoaded();
    await gf.verifyHomepageIdentityAndSearchField();
    await gf.selectPincodeOnHomepage('411004');
    await gf.verifyHomepageRetainsPincode('411004');
    await gf.recordCartDestinationWithoutOpening();
  });

  test('TC_HOME_01_02_03 Homepage invalid search and empty search boundaries', async ({ page }) => {
    const gf = new FirstCryGirlFashionGuestEntryActions(page);
    await gf.openHomepageAsGuest();
    await gf.submitEmptyHeaderSearch();
    await gf.verifyEmptySearchUnchangedAndNoError();
    await gf.searchUnsupportedKeyword();
    gf.verifyUnsupportedSearchDocumented();
  });

  test('TC_SEARCH_02_01_04_05 Search guest entry, identity and query parameters', async ({
    page,
  }) => {
    const gf = new FirstCryGirlFashionGuestEntryActions(page);
    await gf.openRecordedSearchRoute();
    await gf.verifySearchEntryLoaded();
    await gf.verifySearchIdentityAndSearchField();
    gf.verifySearchRouteParameters();
  });

  test('TC_GF_02_01_02_03_04 Girl and Unisex gender filter toggle, clear and rapid toggle', async ({
    page,
  }) => {
    const gf = new FirstCryGirlFashionGuestEntryActions(page);
    await gf.openGirlFashionCatalog();
    await gf.verifyActiveGirlAndUnisexFilters();
    await gf.toggleGenderFilter('Girl');
    await gf.verifyGenderFilterUpdatedGrid();
    await gf.rapidlyToggleGirlAndUnisex();
    await gf.verifyNoDuplicateGenderTags();
    await gf.clearActiveGenderFilters();
    await gf.verifyUnfilteredCatalogNoErrors();
  });

  for (const mode of ['Girl only', 'Unisex only', 'Girl + Unisex']) {
    test(`TC_GF_02_05 Verify Girl Fashion catalog for ${mode}`, async ({ page }) => {
      const gf = new FirstCryGirlFashionGuestEntryActions(page);
      await gf.openGirlFashionCatalog();
      await gf.selectGenderMode(mode);
      await gf.verifyGenderModeActive(mode);
    });
  }

  for (const category of ['Frocks', 'Sets & Suits', 'Shoes/Boots', 'Skirts/Jeans']) {
    test(`TC_GF_02_06 Verify Girl Fashion sample products for ${category}`, async ({ page }) => {
      const gf = new FirstCryGirlFashionGuestEntryActions(page);
      await gf.openGirlFashionCatalog();
      await gf.filterSampleDatasetCategory(category);
      await gf.verifySampleCategoryProductsDisplayed();
    });
  }
});
