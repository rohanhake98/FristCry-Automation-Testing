const { When, Then } = require('@cucumber/cucumber');
const FirstCryGirlFashionPriceSortActions = require('../../../tests/PageActions/GirlFashion/FirstCryGirlFashionPriceSortActions');

/**
 * Return the scenario-scoped FirstCryGirlFashionPriceSortActions instance.
 * @param {object} world
 * @returns {FirstCryGirlFashionPriceSortActions}
 */
function getPriceSortActions(world) {
  if (!world.gfPriceSortActions) {
    world.gfPriceSortActions = new FirstCryGirlFashionPriceSortActions(world.page);
  }
  return world.gfPriceSortActions;
}

When('the user selects price filter {string}', async function (priceLabel) {
  await getPriceSortActions(this).selectSidebarFilter(priceLabel);
});

Then(
  'all displayed product prices should be between {int} and {int} rupees',
  async function (minPrice, maxPrice) {
    await getPriceSortActions(this).verifyDisplayedPricesInRange(minPrice, maxPrice);
  }
);

Then('the price and age filters should both be selected', async function () {
  const actions = getPriceSortActions(this);
  await actions.verifyFilterActive('250 to 500');
  await actions.verifyFilterActive('2-3 Years');
});

When('the user selects category filter {string}', async function (categoryLabel) {
  await getPriceSortActions(this).selectSidebarFilter(categoryLabel);
});

Then('the catalog should show a valid empty or filtered result state', async function () {
  await getPriceSortActions(this).verifyValidEmptyOrFilteredResultState();
});

When('the user clears all filters', async function () {
  await getPriceSortActions(this).clearAllFilters();
});

Then('all filters should be removed and Girl category should remain selected', async function () {
  await getPriceSortActions(this).verifyFiltersRemovedAndGirlRetained();
});

When('the user sorts products by {string}', async function (sortLabel) {
  await getPriceSortActions(this).sortByOption(sortLabel);
});

Then('the {string} sorting option should be active', async function (sortLabel) {
  await getPriceSortActions(this).verifySortOptionActive(sortLabel);
});

Then('Discount sorting should remain active', async function () {
  await getPriceSortActions(this).verifySortOptionActive('Discount');
});
