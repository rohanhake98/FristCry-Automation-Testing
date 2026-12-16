const { Given, When, Then } = require('@cucumber/cucumber');
const FirstCryToysAndGamingActions = require('../../../tests/PageActions/ToysAndGaming/FirstCryToysAndGamingActions');

/**
 * Return the scenario-scoped FirstCryToysAndGamingActions instance.
 * @param {object} world
 * @returns {FirstCryToysAndGamingActions}
 */
function getToysActions(world) {
  if (!world.toysActions) {
    world.toysActions = new FirstCryToysAndGamingActions(world.page);
  }
  return world.toysActions;
}

Given('guest opens FirstCry Toys and Gaming page', async function () {
  await getToysActions(this).openToysPage();
});

When('guest inspects Toys and Gaming static page elements', async function () {
  await getToysActions(this).toysPage.pageHeading.waitFor({ state: 'visible', timeout: 15000 });
});

Then(
  'Toys page displays heading {string} with {int} initial product cards',
  async function (expectedHeading, expectedCount) {
    await getToysActions(this).verifyStaticPageElements(expectedHeading, expectedCount);
  }
);

Then('Toys price filter, skills filter and sort combobox are visible', async function () {
  await getToysActions(this).verifyFiltersAndSortVisible();
});

When('guest filters Toys by all price buckets from CSV fixture', async function () {
  await getToysActions(this).filterByPriceBucketsFromCsv(
    'BDD/TestData/ToysAndGaming/toysPriceBuckets.csv'
  );
});

Then('sample product sale prices fall within each CSV price range', function () {
  getToysActions(this).verifyPriceBucketsInRange();
});

When('guest searches Toys brand sidebar with invalid queries:', async function (dataTable) {
  const queries = dataTable.hashes().map((row) => row.brandQuery);
  await getToysActions(this).searchInvalidBrandQueries(queries);
});

Then('zero brand checkboxes appear for invalid brand queries', function () {
  getToysActions(this).verifyZeroInvalidBrandMatches();
});

When('guest recovers Toys brand sidebar search with {string}', async function (brandQuery) {
  await getToysActions(this).recoverBrandSidebar(brandQuery);
});

Then('matching brand options reappear in Toys sidebar', function () {
  getToysActions(this).verifyRecoveredBrandMatches();
});

When('guest scrolls down Toys product grid for next batch', async function () {
  await getToysActions(this).scrollDownForNextBatch();
});

Then('Toys grid loads from 20 to at least {int} cards', function (minCount) {
  getToysActions(this).verifyScrolledBatchCount(minCount);
});

When('guest applies narrow curated collection filter {string}', async function (collectionLabel) {
  await getToysActions(this).applyCuratedCollectionFilter(collectionLabel);
});

Then('Toys grid renders between {int} and {int} curated products', function (minCount, maxCount) {
  getToysActions(this).verifyCuratedCardBounds(minCount, maxCount);
});

When(
  'guest filters Toys by skill {string}, sorts by {string} and clicks Clear All',
  async function (skillLabel, sortLabel) {
    await getToysActions(this).filterBySkillSortAndClearAll(skillLabel, sortLabel);
  }
);

Then(
  'Toys URL hash preserves skill {string}, sort {string} and Clear All resets filters',
  function (skillToken, sortToken) {
    getToysActions(this).verifySkillSortAndClearAll(skillToken, sortToken);
  }
);
