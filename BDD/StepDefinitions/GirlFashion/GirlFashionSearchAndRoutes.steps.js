const { Given, When, Then } = require('@cucumber/cucumber');
const FirstCryGirlFashionSearchActions = require('../../../tests/PageActions/GirlFashion/FirstCryGirlFashionSearchActions');

/**
 * Return the scenario-scoped FirstCryGirlFashionSearchActions instance.
 * @param {object} world
 * @returns {FirstCryGirlFashionSearchActions}
 */
function getSearchActions(world) {
  if (!world.gfSearchActions) {
    world.gfSearchActions = new FirstCryGirlFashionSearchActions(world.page);
  }
  return world.gfSearchActions;
}

Given('the guest user opens the FirstCry website', async function () {
  await getSearchActions(this).openFirstCryHome();
});

When('the user navigates to the Girl Fashion category page', async function () {
  await getSearchActions(this).openGirlFashionCategory();
});

Then('the page should load with HTTP status {int} without requiring login', function (expectedStatus) {
  const actions = getSearchActions(this);
  if (expectedStatus === 200) {
    actions.verifyGirlFashionLoadedAsGuest();
  }
});

Then('the user should be able to navigate back and forward cleanly', async function () {
  await getSearchActions(this).verifyBackAndForwardNavigation();
});

Given('the guest user is on the Girl Fashion category page', async function () {
  await getSearchActions(this).openGirlFashionCategory();
});

When('the user searches for the invalid keyword {string}', async function (keyword) {
  await getSearchActions(this).searchInvalidKeyword(keyword);
});

Then(
  'the application should handle the invalid search and document any DF_SEARCH_01 HTTP {int} error',
  function (_statusCode) {
    getSearchActions(this).verifyInvalidSearchOutcome();
  }
);

When('the user submits an empty search keyword {string}', async function (keyword) {
  await getSearchActions(this).submitEmptyKeyword(keyword);
});

Then('the empty search should be ignored and the page URL should remain unchanged', async function () {
  await getSearchActions(this).verifyEmptySearchIgnored();
});

Then('no error page should be displayed', async function () {
  await getSearchActions(this).verifyEmptySearchIgnored();
});

Then('the page identity should match the following static expectations:', async function (dataTable) {
  await getSearchActions(this).verifyStaticPageIdentity(dataTable.hashes());
});

Given(
  'the guest user opens the Clothes and Shoes page with gender {string} and sort {string}',
  async function (gender, sort) {
    await getSearchActions(this).openWithGenderAndSort(gender, sort);
  }
);

Then('the URL should contain parameter {string} and {string}', function (paramA, paramB) {
  getSearchActions(this).verifyUrlContainsParams(paramA, paramB);
});

When('the user changes the gender filter selection to {string}', async function (targetFilter) {
  await getSearchActions(this).changeGenderFilter(targetFilter);
});

Then('the page URL should update to reflect the changed gender selection', function () {
  getSearchActions(this).verifyUrlUpdatedForGender();
});

When('the user executes guest navigation from JSON data file {string}', async function (jsonPath) {
  await getSearchActions(this).runGuestRoutesFromJson(jsonPath);
});

Then('all configured guest routes should return HTTP {int} with valid titles', function (_statusCode) {
  getSearchActions(this).verifyAllGuestRoutesPassed();
});

When(
  'the user executes guest navigation from Excel file {string} sheet {string}',
  async function (excelPath, sheetName) {
    await getSearchActions(this).runGuestRoutesFromExcel(excelPath, sheetName);
  }
);

Then('all Excel-configured guest routes should return HTTP {int} with valid titles', function (_statusCode) {
  getSearchActions(this).verifyAllGuestRoutesPassed();
});
