const { test } = require('@playwright/test');
const FirstCrySearchBarActions = require('../../PageActions/SearchTest/FirstCrySearchBarActions');

test.describe('TS_Search_04 - FirstCry Invalid, Empty and Boundary Search Suite', () => {
  test.setTimeout(120000);
  test.use({
    userAgent:
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  });

  test('TC_SRCH_031 Application handles empty query input', async ({ page }) => {
    const search = new FirstCrySearchBarActions(page);
    await search.openFirstCryHome();
    await search.submitEmptySearch();
    await search.verifyBoundarySearchHandledSafely();
  });

  test('TC_SRCH_032 Application handles whitespace-only query input', async ({ page }) => {
    const search = new FirstCrySearchBarActions(page);
    await search.openFirstCryHome();
    await search.searchWithEnter('   ');
    await search.verifyBoundarySearchHandledSafely();
  });

  test('TC_SRCH_033 Application handles no matching product input', async ({ page }) => {
    const search = new FirstCrySearchBarActions(page);
    await search.openFirstCryHome();
    await search.searchWithEnter('nonexistent-product-xyz-987');
    await search.verifyNoMatchingProductsAndUsable();
  });

  test('TC_SRCH_034 Application handles special-character query input', async ({ page }) => {
    const search = new FirstCrySearchBarActions(page);
    await search.openFirstCryHome();
    await search.searchWithEnter('@#$%^&*');
    await search.verifyBoundarySearchHandledSafely();
  });

  test('TC_SRCH_035 Application handles numeric-only query input', async ({ page }) => {
    const search = new FirstCrySearchBarActions(page);
    await search.openFirstCryHome();
    await search.searchWithEnter('1234567890');
    await search.verifyBoundarySearchHandledSafely();
  });

  test('TC_SRCH_036 Application handles very long 300-character query input', async ({ page }) => {
    const search = new FirstCrySearchBarActions(page);
    await search.openFirstCryHome();
    await search.submitLongSearchQuery();
    await search.verifyBoundarySearchHandledSafely();
  });

  test('TC_SRCH_037 Application handles leading and trailing spaces', async ({ page }) => {
    const search = new FirstCrySearchBarActions(page);
    await search.openFirstCryHome();
    await search.searchWithEnter('  diapers  ');
    await search.verifyValidSearchResultsDisplayed();
  });

  test('TC_SRCH_038 Application handles HTML/script-like input safely', async ({ page }) => {
    const search = new FirstCrySearchBarActions(page);
    await search.openFirstCryHome();
    await search.searchWithEnter('<script>alert(1)</script>');
    await search.verifyBoundarySearchHandledSafely();
  });

  test('TC_SRCH_039 Application handles path-like traversal input safely', async ({ page }) => {
    const search = new FirstCrySearchBarActions(page);
    await search.openFirstCryHome();
    await search.searchWithEnter('baby/../../');
    await search.verifyBoundarySearchHandledSafely();
  });

  test('TC_SRCH_040 Application handles embedded tab character input', async ({ page }) => {
    const search = new FirstCrySearchBarActions(page);
    await search.openFirstCryHome();
    await search.submitTabSearchQuery();
    await search.verifyBoundarySearchHandledSafely();
  });

  test('Data-Driven Invalid and Boundary Search from CSV, JSON, and Excel', async ({ page }) => {
    const search = new FirstCrySearchBarActions(page);
    await search.openFirstCryHome();
    await search.runDataDrivenBoundarySearch(['csv', 'json', 'excel']);
  });
});
