const { test } = require('@playwright/test');
const FirstCryGirlFashionFiltersActions = require('../../PageActions/GirlFashion/FirstCryGirlFashionFiltersActions');

test.describe('TS_GF_03 - Girl Fashion Catalog Filters Suite', () => {
  test.setTimeout(120000);
  test.use({
    userAgent:
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  });

  for (const age of ['0-3 Months', '3-6 Months', '2-3 Years', '4-6 Years']) {
    test(`TC_GF_03_01 Filter by age ${age}`, async ({ page }) => {
      const filters = new FirstCryGirlFashionFiltersActions(page);
      await filters.openGirlFashionCatalog();
      await filters.selectSidebarFilter(age);
      await filters.verifyFilterSelected(age);
    });
  }

  test('TC_GF_03_02 Filter by Babyhug brand', async ({ page }) => {
    const filters = new FirstCryGirlFashionFiltersActions(page);
    await filters.openGirlFashionCatalog();
    await filters.selectSidebarFilter('Babyhug');
    await filters.verifyFilterSelected('Babyhug');
  });

  test('TC_GF_03_03 Filter by discount of 30 percent and above', async ({ page }) => {
    const filters = new FirstCryGirlFashionFiltersActions(page);
    await filters.openGirlFashionCatalog();
    await filters.selectSidebarFilter('30%-40%');
    await filters.selectSidebarFilter('More than 40%');
    await filters.verifyFilterSelected('30%-40%');
    await filters.verifyFilterSelected('More than 40%');
  });

  test('TC_GF_03_04 Incompatible age and Lehenga Choli filters', async ({ page }) => {
    const filters = new FirstCryGirlFashionFiltersActions(page);
    await filters.openGirlFashionCatalog();
    await filters.selectSidebarFilter('0-3 Months');
    await filters.attemptIncompatibleSubcategory('Lehenga Choli');
    filters.verifyIncompatibleFilterOutcome();
  });

  for (const [ageOne, ageTwo] of [
    ['0-3 Months', '3-4 Years'],
    ['4-6 Years', '8-10 Years'],
  ]) {
    test(`TC_GF_03_05 Select multiple ages ${ageOne} and ${ageTwo}`, async ({ page }) => {
      const filters = new FirstCryGirlFashionFiltersActions(page);
      await filters.openGirlFashionCatalog();
      await filters.selectSidebarFilter(ageOne);
      await filters.selectSidebarFilter(ageTwo);
      await filters.verifyFilterSelected(ageOne);
      await filters.verifyFilterSelected(ageTwo);
    });
  }

  test('TC_GF_03_06 Verify filters after refresh', async ({ page }) => {
    const filters = new FirstCryGirlFashionFiltersActions(page);
    await filters.openGirlFashionCatalog();
    await filters.selectSidebarFilter('2-3 Years');
    await filters.selectSidebarFilter('Babyhug');
    await filters.refreshCatalogAndVerifyCleanState();
  });
});
