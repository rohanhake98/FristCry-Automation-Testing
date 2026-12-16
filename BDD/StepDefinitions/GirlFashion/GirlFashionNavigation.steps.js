const { Given, When, Then } = require('@cucumber/cucumber');
const FirstCryGirlFashionNavigationActions = require('../../../tests/PageActions/GirlFashion/FirstCryGirlFashionNavigationActions');

/**
 * Return the scenario-scoped FirstCryGirlFashionNavigationActions instance.
 * @param {object} world
 * @returns {FirstCryGirlFashionNavigationActions}
 */
function getNavActions(world) {
  if (!world.gfNavActions) {
    world.gfNavActions = new FirstCryGirlFashionNavigationActions(world.page);
  }
  return world.gfNavActions;
}

Given('the visitor opens the FirstCry homepage', async function () {
  await getNavActions(this).openHomepage();
});

When('the visitor clicks the Girl Fashion tab', async function () {
  await getNavActions(this).clickGirlFashionTab();
});

Then('the Girl Fashion catalog loads with active gender tags and products', async function () {
  await getNavActions(this).verifyGirlFashionCatalogWithGenderTags();
});

When('the visitor opens the {string} subcategory from the hover menu', async function (subcategory) {
  await getNavActions(this).openSubcategoryFromHoverMenu(subcategory);
});

Then('the {string} catalog loads with products', async function (subcategory) {
  await getNavActions(this).verifySubcategoryCatalogLoaded(subcategory);
});

When('the visitor rapidly hovers over and away from Girl Fashion', async function () {
  await getNavActions(this).rapidlyHoverAndMoveAway();
});

Then('the subcategory menu closes cleanly', async function () {
  await getNavActions(this).verifyHoverMenuClosed();
});

When('the visitor resizes the page to the supported desktop widths', async function () {
  await getNavActions(this).checkResponsiveTabWidths();
});

Then(
  'the Girl Fashion tab stays visible and the neighboring tabs do not overlap',
  function () {
    getNavActions(this).verifyResponsiveTabsNonOverlapping();
  }
);

When('the visitor opens Girl Fashion using the {string} entry path', async function (entryPath) {
  await getNavActions(this).openConfiguredEntryPath(entryPath);
});

Then('the configured Girl Fashion destination loads with products', async function () {
  await getNavActions(this).verifyConfiguredDestinationHasProducts();
});

When('the visitor opens every subcategory from the navigation dataset', async function () {
  await getNavActions(this).openAllDatasetSubcategories();
});

Then('every subcategory catalog loads with relevant products', function () {
  getNavActions(this).verifyAllDatasetSubcategoriesLoaded();
});
