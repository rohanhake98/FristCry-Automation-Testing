const { Given, When, Then } = require('@cucumber/cucumber');
const FirstCryGirlFashionFiltersActions = require('../../../tests/PageActions/GirlFashion/FirstCryGirlFashionFiltersActions');

/**
 * Return the scenario-scoped FirstCryGirlFashionFiltersActions instance.
 * @param {object} world
 * @returns {FirstCryGirlFashionFiltersActions}
 */
function getFiltersActions(world) {
  if (!world.gfFiltersActions) {
    world.gfFiltersActions = new FirstCryGirlFashionFiltersActions(world.page);
  }
  return world.gfFiltersActions;
}

// Shared across GirlFashionFilters, GirlFashionPriceSorting, and GirlFashionProductCart
Given('the guest user opens the Girl Fashion catalog', async function () {
  await getFiltersActions(this).openGirlFashionCatalog();
});

// Shared across GirlFashionFilters and GirlFashionPriceSorting
When('the user selects age filter {string}', async function (ageLabel) {
  await getFiltersActions(this).selectSidebarFilter(ageLabel);
});

// Shared across GirlFashionFilters and GirlFashionPriceSorting
When('the user selects brand filter {string}', async function (brandLabel) {
  await getFiltersActions(this).selectSidebarFilter(brandLabel);
});

Then('the {string} filter {string} should be selected', async function (_filterType, label) {
  await getFiltersActions(this).verifyFilterSelected(label);
});

When(
  'the user selects discount buckets {string} and {string}',
  async function (bucketOne, bucketTwo) {
    const actions = getFiltersActions(this);
    await actions.selectSidebarFilter(bucketOne);
    await actions.selectSidebarFilter(bucketTwo);
  }
);

Then('both discount buckets should be selected', async function () {
  const actions = getFiltersActions(this);
  await actions.verifyFilterSelected('30%-40%');
  await actions.verifyFilterSelected('More than 40%');
});

When('the user attempts subcategory filter {string}', async function (subcategory) {
  await getFiltersActions(this).attemptIncompatibleSubcategory(subcategory);
});

Then('the incompatible filter should be unavailable or show no results', function () {
  getFiltersActions(this).verifyIncompatibleFilterOutcome();
});

When('the user selects age filters {string} and {string}', async function (ageOne, ageTwo) {
  const actions = getFiltersActions(this);
  await actions.selectSidebarFilter(ageOne);
  await actions.selectSidebarFilter(ageTwo);
});

Then('both age filters should remain selected', async function () {
  const actions = getFiltersActions(this);
  for (const label of actions.selectedLabels) {
    await actions.verifyFilterSelected(label);
  }
});

When('the user refreshes the catalog', async function () {
  // Handled cleanly with page verification in the Then step
});

Then('the page should retain its filters or reset cleanly', async function () {
  await getFiltersActions(this).refreshCatalogAndVerifyCleanState();
});
