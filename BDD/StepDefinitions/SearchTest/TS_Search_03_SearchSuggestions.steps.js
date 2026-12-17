const { When, Then } = require('@cucumber/cucumber');
const FirstCrySearchSuggestionsActions = require('../../../tests/PageActions/SearchTest/FirstCrySearchSuggestionsActions');
const FirstCrySearchBarActions = require('../../../tests/PageActions/SearchTest/FirstCrySearchBarActions');

/**
 * Return the scenario-scoped FirstCrySearchSuggestionsActions instance.
 * @param {object} world
 * @returns {FirstCrySearchSuggestionsActions}
 */
function getSuggestionsActions(world) {
  if (!world.searchSuggestionsActions) {
    world.searchSuggestionsActions = new FirstCrySearchSuggestionsActions(world.page);
  }
  return world.searchSuggestionsActions;
}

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

When('the user types partial keyword {string} into the search bar', async function (partialKeyword) {
  await getSuggestionsActions(this).typePartialKeyword(partialKeyword);
});

Then('autosuggestions should appear in the suggestion list', async function () {
  await getSuggestionsActions(this).verifySuggestionsAppear();
});

Then('displayed suggestions should be relevant to {string}', async function (keyword) {
  await getSuggestionsActions(this).verifySuggestionsRelevantTo(keyword);
});

When('the user clicks the first suggestion', async function () {
  await getSuggestionsActions(this).clickFirstSuggestion();
});

Then('the browser should navigate to the corresponding results page', async function () {
  await getSuggestionsActions(this).verifyNavigatedToResultsPage();
});

When('the user selects a suggestion using ArrowDown and Enter', async function () {
  await getSuggestionsActions(this).selectSuggestionWithKeyboard();
});

When('the user searches for {string} using the search icon', async function (query) {
  await getSearchBarActions(this).searchWithIcon(query);
});

When('the user appends {string} to the search bar', async function (suffix) {
  await getSuggestionsActions(this).appendToSearchBar(suffix);
});

Then('autosuggestions should refresh for the updated query', async function () {
  await getSuggestionsActions(this).verifySuggestionsRefreshed();
});

When('the user clears the search input and clicks outside', async function () {
  await getSuggestionsActions(this).clearSearchAndClickOutside();
});

Then('the suggestion dropdown should close without obstructing the page', async function () {
  await getSuggestionsActions(this).verifySuggestionDropdownClosed();
});

Then('no matching product suggestions should appear and the UI remains stable', async function () {
  await getSuggestionsActions(this).verifyNoSuggestionsAndUiStable();
});

Then('the destination page should correspond to the selected suggestion', async function () {
  await getSuggestionsActions(this).verifyDestinationMatchesSelectedSuggestion();
});
