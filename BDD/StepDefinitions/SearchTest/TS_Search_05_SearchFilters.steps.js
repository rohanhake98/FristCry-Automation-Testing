const { When, Then } = require('@cucumber/cucumber');
const FirstCrySearchResultsActions = require('../../../tests/PageActions/SearchTest/FirstCrySearchResultsActions');

/**
 * Return the scenario-scoped FirstCrySearchResultsActions instance.
 * @param {object} world
 * @returns {FirstCrySearchResultsActions}
 */
function getResultsActions(world) {
  if (!world.searchResultsActions) {
    world.searchResultsActions = new FirstCrySearchResultsActions(world.page);
  }
  return world.searchResultsActions;
}

When('the user applies the brand filter {string}', async function (brand) {
  await getResultsActions(this).applyFilter(brand);
});

When('the user applies the price filter {string}', async function (priceRange) {
  await getResultsActions(this).applyFilter(priceRange);
});

When('the user applies the type filter {string}', async function (typeLabel) {
  await getResultsActions(this).applyFilter(typeLabel);
});

Then('filtered search results should remain displayed', async function () {
  await getResultsActions(this).verifyFilteredResultsDisplayed();
});

When('the user toggles off the brand filter {string}', async function (brand) {
  await getResultsActions(this).toggleOffFilter(brand);
});

When('the user clicks Clear All filters', async function () {
  await getResultsActions(this).clickClearAllFilters();
});

Then('the unfiltered search results should return', async function () {
  await getResultsActions(this).verifyUnfilteredResultsReturned();
});

Then('the page layout should remain stable even with zero or few results', async function () {
  await getResultsActions(this).verifyZeroOrFewResultsLayoutStable();
});

When('the user refreshes the results page', async function () {
  await getResultsActions(this).refreshResultsPage();
});

Then('displayed products should be consistent with the active results state', async function () {
  await getResultsActions(this).verifyProductsConsistentWithActiveState();
});

Then('all TS_Search_05 filter combinations from data files should execute cleanly', async function () {
  await getResultsActions(this).runDataDrivenFilterCombinations();
});
