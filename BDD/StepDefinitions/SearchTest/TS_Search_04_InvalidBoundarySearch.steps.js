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

When('the user submits an empty search query', async function () {
  await getSearchBarActions(this).submitEmptySearch();
});

Then('the empty search should not crash and the page remains usable', async function () {
  await getSearchBarActions(this).verifyBoundarySearchHandledSafely();
});

Then('the invalid or boundary search should be handled safely without error', async function () {
  await getSearchBarActions(this).verifyBoundarySearchHandledSafely();
});

Then('no matching products should be shown and the page remains usable', async function () {
  await getSearchBarActions(this).verifyNoMatchingProductsAndUsable();
});

When('the user submits a 300-character search query', async function () {
  await getSearchBarActions(this).submitLongSearchQuery();
});

Then('no script should execute and the page remains safe', async function () {
  await getSearchBarActions(this).verifyBoundarySearchHandledSafely();
});

When('the user submits a search query containing a tab character', async function () {
  await getSearchBarActions(this).submitTabSearchQuery();
});

Then(
  'all TS_Search_04 negative and boundary rows from {string}, {string}, and {string} should be handled safely',
  async function (fmt1, fmt2, fmt3) {
    await getSearchBarActions(this).runDataDrivenBoundarySearch([fmt1, fmt2, fmt3]);
  }
);
