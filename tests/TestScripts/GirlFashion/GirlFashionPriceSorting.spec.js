const { test } = require('@playwright/test');
const FirstCryGirlFashionPriceSortActions = require('../../PageActions/GirlFashion/FirstCryGirlFashionPriceSortActions');

test.describe('TS_GF_04 - Girl Fashion Price & Sorting Suite', () => {
  test.setTimeout(120000);
  test.use({
    userAgent:
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  });

  test('TC_GF_04_01 Filter by price from Rs. 250 to 500', async ({ page }) => {
    const ps = new FirstCryGirlFashionPriceSortActions(page);
    await ps.openGirlFashionCatalog();
    await ps.selectSidebarFilter('250 to 500');
    await ps.verifyDisplayedPricesInRange(250, 500);
  });

  test('TC_GF_04_02 Combine price and age filters', async ({ page }) => {
    const ps = new FirstCryGirlFashionPriceSortActions(page);
    await ps.openGirlFashionCatalog();
    await ps.selectSidebarFilter('250 to 500');
    await ps.selectSidebarFilter('2-3 Years');
    await ps.verifyFilterActive('250 to 500');
    await ps.verifyFilterActive('2-3 Years');
  });

  test('TC_GF_04_03 Filter Party Wear by Rs. 0 to 250', async ({ page }) => {
    const ps = new FirstCryGirlFashionPriceSortActions(page);
    await ps.openGirlFashionCatalog();
    await ps.selectSidebarFilter('0 to 250');
    await ps.selectSidebarFilter('Party Wear');
    await ps.verifyValidEmptyOrFilteredResultState();
  });

  test('TC_GF_04_04 Clear all filters and retain Girl category', async ({ page }) => {
    const ps = new FirstCryGirlFashionPriceSortActions(page);
    await ps.openGirlFashionCatalog();
    await ps.selectSidebarFilter('2-3 Years');
    await ps.selectSidebarFilter('250 to 500');
    await ps.selectSidebarFilter('Babyhug');
    await ps.clearAllFilters();
    await ps.verifyFiltersRemovedAndGirlRetained();
  });

  for (const sortOption of ['New Arrivals', 'Best Seller', 'Discount', 'Price', 'Name']) {
    test(`TC_GF_04_05 Sort catalog by ${sortOption}`, async ({ page }) => {
      const ps = new FirstCryGirlFashionPriceSortActions(page);
      await ps.openGirlFashionCatalog();
      await ps.sortByOption(sortOption);
      await ps.verifySortOptionActive(sortOption);
    });
  }

  test('TC_GF_04_06 Keep Discount sorting with age filter', async ({ page }) => {
    const ps = new FirstCryGirlFashionPriceSortActions(page);
    await ps.openGirlFashionCatalog();
    await ps.sortByOption('Discount');
    await ps.selectSidebarFilter('2-3 Years');
    await ps.verifySortOptionActive('Discount');
  });
});
