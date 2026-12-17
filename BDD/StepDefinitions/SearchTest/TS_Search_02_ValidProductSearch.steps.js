const { When, Then } = require('@cucumber/cucumber');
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

When('the user searches for {string} using Enter', async function (searchTerm) {
  await getSearchBarActions(this).searchWithEnter(searchTerm);
});

Then('relevant search results should be displayed without application error', async function () {
  await getSearchBarActions(this).verifyValidSearchResultsDisplayed();
});

Then(
  'all TS_Search_02 valid search terms from {string}, {string}, and {string} should return valid results',
  async function (fmt1, fmt2, fmt3) {
    await getSearchBarActions(this).runDataDrivenValidSearch([fmt1, fmt2, fmt3]);
  }
);
