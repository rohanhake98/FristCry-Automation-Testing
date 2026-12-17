const { test } = require('@playwright/test');
const FirstCrySearchBarActions = require('../../PageActions/SearchTest/FirstCrySearchBarActions');

test.describe('TS_Search_02 - FirstCry Valid Product Search Suite', () => {
  test.setTimeout(120000);
  test.use({
    userAgent:
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  });

  const validTerms = [
    { id: 'TC_SRCH_011', term: 'baby diapers' },
    { id: 'TC_SRCH_012', term: 'Pampers' },
    { id: 'TC_SRCH_013', term: 'baby clothing' },
    { id: 'TC_SRCH_014', term: 'feeding bottle' },
    { id: 'TC_SRCH_015', term: 'toys' },
    { id: 'TC_SRCH_016', term: "Johnson's baby" },
    { id: 'TC_SRCH_017', term: 'newborn essentials' },
    { id: 'TC_SRCH_018', term: 'cotton frock' },
    { id: 'TC_SRCH_019', term: 'stroller' },
    { id: 'TC_SRCH_020', term: 'baby skincare' },
  ];

  for (const row of validTerms) {
    test(`${row.id} Valid product search returns relevant results for "${row.term}"`, async ({ page }) => {
      const search = new FirstCrySearchBarActions(page);
      await search.openFirstCryHome();
      await search.searchWithEnter(row.term);
      await search.verifyValidSearchResultsDisplayed();
    });
  }

  test('Data-Driven Valid Product Search from CSV, JSON, and Excel', async ({ page }) => {
    const search = new FirstCrySearchBarActions(page);
    await search.openFirstCryHome();
    await search.runDataDrivenValidSearch(['csv', 'json', 'excel']);
  });
});
