const { Given, When, Then } = require('@cucumber/cucumber');
const FirstCrySearchBarActions = require('../../../tests/PageActions/SearchTest/FirstCrySearchBarActions');

/**
 * Return the scenario-scoped FirstCrySearchBarActions instance.
 * @param {object} world
 * @returns {FirstCrySearchBarActions}
 */
function getSearchBarActions(world) {
  if (!world.searchBarActions) {
    world.searchBarActions = new FirstCrySearchBarActions(world.page);
  }
  return world.searchBarActions;
}

Given('the user opens the FirstCry homepage', async function () {
  await getSearchBarActions(this).openFirstCryHome();
});

Then('the search input should be visible and enabled', async function () {
  await getSearchBarActions(this).verifySearchInputVisibleAndEnabled();
});

Then('the search input should display a readable prompt text', async function () {
  await getSearchBarActions(this).verifySearchPlaceholderReadable();
});

Then('the search icon should be visible and aligned beside the search input', async function () {
  await getSearchBarActions(this).verifySearchIconVisibleAndAligned();
});

When('the user clicks the search icon', async function () {
  await getSearchBarActions(this).clickSearchIcon();
});

Then('the page should remain stable without crashing', async function () {
  await getSearchBarActions(this).verifyPageRemainsStable();
});

When('the user enters {string} into the search bar', async function (inputText) {
  await getSearchBarActions(this).enterSearchText(inputText);
});

Then(
  'the search input should safely contain {string} without UI crash or script execution',
  async function (expectedValue) {
    await getSearchBarActions(this).verifySearchInputContainsSafely(expectedValue);
  }
);

When('the user focuses the search input and types {string} using the keyboard', async function (text) {
  await getSearchBarActions(this).focusAndTypeSearchText(text);
});

Then('the search input should have focus and contain {string}', async function (expectedText) {
  await getSearchBarActions(this).verifySearchInputFocusedWithText(expectedText);
});

Given('the browser viewport is set to {int} by {int}', async function (width, height) {
  await getSearchBarActions(this).setViewport(width, height);
});

Then('the search control should be visible and usable without clipping', async function () {
  await getSearchBarActions(this).verifySearchControlUsableInViewport();
});

Then('the search control should be visible and reachable in the mobile viewport', async function () {
  await getSearchBarActions(this).verifySearchControlUsableInViewport();
});

Then('the search input attributes should match UI and accessibility requirements', async function () {
  await getSearchBarActions(this).verifySearchInputAttributes();
});

Then(
  'all TS_Search_01 test data rows from {string}, {string}, and {string} should be handled safely in the search input',
  async function (fmt1, fmt2, fmt3) {
    await getSearchBarActions(this).runDataDrivenUiVerification([fmt1, fmt2, fmt3]);
  }
);
