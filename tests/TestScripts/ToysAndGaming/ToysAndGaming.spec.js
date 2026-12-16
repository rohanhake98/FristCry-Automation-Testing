const { test } = require('@playwright/test');
const FirstCryToysAndGamingActions = require('../../PageActions/ToysAndGaming/FirstCryToysAndGamingActions');

test.describe('TS_TOYS_01 - FirstCry Toys and Gaming POM Suite', () => {
  test.setTimeout(120000);
  test.use({
    userAgent:
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  });

  test('Verify Toys & Gaming heading, 20 initial cards, price/skills filters and sort combobox', async ({
    page,
  }) => {
    const toys = new FirstCryToysAndGamingActions(page);
    await toys.openToysPage();
    await toys.verifyStaticPageElements('Best Baby & Kids Toys', 20);
    await toys.verifyFiltersAndSortVisible();
  });

  test('Verify Toys sale prices match CSV price range buckets (0-250, 250-500, 500-1000)', async ({
    page,
  }) => {
    const toys = new FirstCryToysAndGamingActions(page);
    await toys.openToysPage();
    await toys.filterByPriceBucketsFromCsv('BDD/TestData/ToysAndGaming/toysPriceBuckets.csv');
    toys.verifyPriceBucketsInRange();
  });

  test('Verify non-existent and special-character brand queries yield zero matches and recover', async ({
    page,
  }) => {
    const toys = new FirstCryToysAndGamingActions(page);
    await toys.openToysPage();
    await toys.searchInvalidBrandQueries(['NoSuchToy999', '@@@###']);
    toys.verifyZeroInvalidBrandMatches();
    await toys.recoverBrandSidebar('Ratnas');
    toys.verifyRecoveredBrandMatches('Ratnas');
  });

  test('Verify 20->40 infinite scroll batch and Only On FC narrow result boundary', async ({
    page,
  }) => {
    const toys = new FirstCryToysAndGamingActions(page);
    await toys.openToysPage();
    await toys.scrollDownForNextBatch();
    toys.verifyScrolledBatchCount(40);
    await toys.applyCuratedCollectionFilter('Only On FC');
    toys.verifyCuratedCardBounds(1, 5);
  });

  test('Filter Toys by Motor Skills, sort by Top Rated and reset via Clear All', async ({
    page,
  }) => {
    const toys = new FirstCryToysAndGamingActions(page);
    await toys.openToysPage();
    await toys.filterBySkillSortAndClearAll('Motor Skills', 'Top Rated');
    toys.verifySkillSortAndClearAll('skill', 'sort=Rating');
  });
});
