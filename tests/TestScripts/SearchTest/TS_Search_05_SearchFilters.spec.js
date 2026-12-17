const { test } = require('@playwright/test');
const FirstCrySearchBarActions = require('../../PageActions/SearchTest/FirstCrySearchBarActions');
const FirstCrySearchResultsActions = require('../../PageActions/SearchTest/FirstCrySearchResultsActions');

test.describe('TS_Search_05 - FirstCry Search Filters Suite', () => {
  test.setTimeout(120000);
  test.use({
    userAgent:
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  });

  test('TC_SRCH_041 Apply a brand filter to search results', async ({ page }) => {
    const bar = new FirstCrySearchBarActions(page);
    const results = new FirstCrySearchResultsActions(page);
    await bar.openFirstCryHome();
    await results.searchAndWaitForResults('diapers');
    await results.applyFilter('Pampers');
    await results.verifyFilteredResultsDisplayed();
  });

  test('TC_SRCH_042 Apply a price range filter', async ({ page }) => {
    const bar = new FirstCrySearchBarActions(page);
    const results = new FirstCrySearchResultsActions(page);
    await bar.openFirstCryHome();
    await results.searchAndWaitForResults('stroller');
    await results.applyFilter('2000 to 3000');
    await results.verifyFilteredResultsDisplayed();
  });

  test('TC_SRCH_043 Apply a category or type filter', async ({ page }) => {
    const bar = new FirstCrySearchBarActions(page);
    const results = new FirstCrySearchResultsActions(page);
    await bar.openFirstCryHome();
    await results.searchAndWaitForResults('diapers');
    await results.applyFilter('Pant Style');
    await results.verifyFilteredResultsDisplayed();
  });

  test('TC_SRCH_044 Apply two filters together', async ({ page }) => {
    const bar = new FirstCrySearchBarActions(page);
    const results = new FirstCrySearchResultsActions(page);
    await bar.openFirstCryHome();
    await results.searchAndWaitForResults('diapers');
    await results.applyFilter('Pampers');
    await results.applyFilter('500 to 1000');
    await results.verifyFilteredResultsDisplayed();
  });

  test('TC_SRCH_045 Remove one applied filter', async ({ page }) => {
    const bar = new FirstCrySearchBarActions(page);
    const results = new FirstCrySearchResultsActions(page);
    await bar.openFirstCryHome();
    await results.searchAndWaitForResults('diapers');
    await results.applyFilter('Pampers');
    await results.applyFilter('500 to 1000');
    await results.toggleOffFilter('Pampers');
    await results.verifyFilteredResultsDisplayed();
  });

  test('TC_SRCH_046 Clear all filters', async ({ page }) => {
    const bar = new FirstCrySearchBarActions(page);
    const results = new FirstCrySearchResultsActions(page);
    await bar.openFirstCryHome();
    await results.searchAndWaitForResults('diapers');
    await results.applyFilter('Pampers');
    await results.clickClearAllFilters();
    await results.verifyUnfilteredResultsReturned();
  });

  test('TC_SRCH_047 Verify restrictive or zero-result filter state remains stable', async ({ page }) => {
    const bar = new FirstCrySearchBarActions(page);
    const results = new FirstCrySearchResultsActions(page);
    await bar.openFirstCryHome();
    await results.searchAndWaitForResults('stroller');
    await results.applyFilter('0 to 250');
    await results.verifyZeroOrFewResultsLayoutStable();
  });

  test('TC_SRCH_048 Verify filter state after page refresh', async ({ page }) => {
    const bar = new FirstCrySearchBarActions(page);
    const results = new FirstCrySearchResultsActions(page);
    await bar.openFirstCryHome();
    await results.searchAndWaitForResults('diapers');
    await results.applyFilter('Pampers');
    await results.refreshResultsPage();
    await results.verifyFilteredResultsDisplayed();
  });

  test('TC_SRCH_049 Verify filter counts and displayed products are consistent', async ({ page }) => {
    const bar = new FirstCrySearchBarActions(page);
    const results = new FirstCrySearchResultsActions(page);
    await bar.openFirstCryHome();
    await results.searchAndWaitForResults('diapers');
    await results.applyFilter('Pampers');
    await results.verifyProductsConsistentWithActiveState();
  });

  test('TC_SRCH_050 Execute filter combinations from CSV, JSON, and Excel data tables', async ({ page }) => {
    const bar = new FirstCrySearchBarActions(page);
    const results = new FirstCrySearchResultsActions(page);
    await bar.openFirstCryHome();
    await results.runDataDrivenFilterCombinations();
  });
});
