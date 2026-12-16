const { Given, When, Then } = require('@cucumber/cucumber');
const FirstCryGirlFashionGuestEntryActions = require('../../../tests/PageActions/GirlFashion/FirstCryGirlFashionGuestEntryActions');

/**
 * Return the scenario-scoped FirstCryGirlFashionGuestEntryActions instance.
 * @param {object} world
 * @returns {FirstCryGirlFashionGuestEntryActions}
 */
function getGuestEntryActions(world) {
  if (!world.gfGuestEntryActions) {
    world.gfGuestEntryActions = new FirstCryGirlFashionGuestEntryActions(world.page);
  }
  return world.gfGuestEntryActions;
}

Given('the guest opens the FirstCry homepage', async function () {
  await getGuestEntryActions(this).openHomepageAsGuest();
});

Then('the Homepage entry should load successfully for a guest', async function () {
  await getGuestEntryActions(this).verifyHomepageEntryLoaded();
});

When('the guest searches for the unsupported keyword', async function () {
  await getGuestEntryActions(this).searchUnsupportedKeyword();
});

Then('the invalid-search outcome should be documented', function () {
  getGuestEntryActions(this).verifyUnsupportedSearchDocumented();
});

When('the guest submits an empty search', async function () {
  await getGuestEntryActions(this).submitEmptyHeaderSearch();
});

Then('the original route should remain unchanged', function () {
  // Checked together with no generic error page
  const actions = getGuestEntryActions(this);
  if (actions.getCurrentUrl() !== actions.originalRouteUrl) {
    throw new Error(`Expected route "${actions.originalRouteUrl}", got "${actions.getCurrentUrl()}"`);
  }
});

Then('no generic error page should be shown', async function () {
  await getGuestEntryActions(this).verifyEmptySearchUnchangedAndNoError();
});

Then('the Homepage identity and shared search field should match the workbook', async function () {
  await getGuestEntryActions(this).verifyHomepageIdentityAndSearchField();
});

When('the guest selects pincode {string}', async function (pincode) {
  await getGuestEntryActions(this).selectPincodeOnHomepage(pincode);
});

Then('the Homepage should retain the selected pincode context', async function () {
  await getGuestEntryActions(this).verifyHomepageRetainsPincode();
});

When('the guest navigates all routes in the JSON fixture', async function () {
  await getGuestEntryActions(this).navigateAllJsonRoutes();
});

Then('every JSON route should load with its expected identity', function () {
  getGuestEntryActions(this).verifyVisitedRoutesIdentity();
});

When('the guest navigates all routes in the CSV fixture', async function () {
  await getGuestEntryActions(this).navigateAllCsvRoutes();
});

Then('every CSV route should load with its expected identity', function () {
  getGuestEntryActions(this).verifyVisitedRoutesIdentity();
});

Then('the cart destination should be recorded without opening it', async function () {
  await getGuestEntryActions(this).recordCartDestinationWithoutOpening();
});

Given('the guest opens the recorded Search result route', async function () {
  await getGuestEntryActions(this).openRecordedSearchRoute();
});

Then('the Search entry should load successfully for a guest', async function () {
  await getGuestEntryActions(this).verifySearchEntryLoaded();
});

Then('the Search identity and shared search field should match the workbook', async function () {
  await getGuestEntryActions(this).verifySearchIdentityAndSearchField();
});

Then('the Search route should retain the expected query parameters', function () {
  getGuestEntryActions(this).verifySearchRouteParameters();
});

Given('the guest opens the Girl Fashion catalog', async function () {
  await getGuestEntryActions(this).openGirlFashionCatalog();
});

Then('the Girl Fashion catalog should show active Girl and Unisex filters with products', async function () {
  await getGuestEntryActions(this).verifyActiveGirlAndUnisexFilters();
});

When('the guest toggles the {string} gender filter', async function (genderLabel) {
  await getGuestEntryActions(this).toggleGenderFilter(genderLabel);
});

Then('the selected gender filter should update the item count and product grid', async function () {
  await getGuestEntryActions(this).verifyGenderFilterUpdatedGrid();
});

When('the guest clears the active gender filters', async function () {
  await getGuestEntryActions(this).clearActiveGenderFilters();
});

Then('the unfiltered catalog should display without gender tags or errors', async function () {
  await getGuestEntryActions(this).verifyUnfilteredCatalogNoErrors();
});

When('the guest rapidly toggles Girl and Unisex filters', async function () {
  await getGuestEntryActions(this).rapidlyToggleGirlAndUnisex();
});

Then('the selected filters, item count, and tags should remain synchronized', async function () {
  await getGuestEntryActions(this).verifyNoDuplicateGenderTags();
});

When('the guest selects the {string} gender mode', async function (mode) {
  await getGuestEntryActions(this).selectGenderMode(mode);
});

Then('the catalog should reflect the {string} gender mode', async function (mode) {
  await getGuestEntryActions(this).verifyGenderModeActive(mode);
});

When('the guest filters the sample category {string}', async function (category) {
  await getGuestEntryActions(this).filterSampleDatasetCategory(category);
});

Then('the Girl Fashion catalog should show matching Girl or Unisex products', async function () {
  await getGuestEntryActions(this).verifySampleCategoryProductsDisplayed();
});
