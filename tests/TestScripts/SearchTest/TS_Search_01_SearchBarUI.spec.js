const { test } = require('@playwright/test');
const FirstCrySearchBarActions = require('../../PageActions/SearchTest/FirstCrySearchBarActions');

test.describe('TS_Search_01 - FirstCry Search Bar UI and Availability Suite', () => {
  test.setTimeout(120000);
  test.use({
    userAgent:
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  });

  test('TC_SRCH_001 Search input is displayed and enabled on homepage', async ({ page }) => {
    const search = new FirstCrySearchBarActions(page);
    await search.openFirstCryHome();
    await search.verifySearchInputVisibleAndEnabled();
  });

  test('TC_SRCH_002 Search placeholder or prompt text is present and readable', async ({ page }) => {
    const search = new FirstCrySearchBarActions(page);
    await search.openFirstCryHome();
    await search.verifySearchPlaceholderReadable();
  });

  test('TC_SRCH_003 Search icon is visible, aligned, and clickable', async ({ page }) => {
    const search = new FirstCrySearchBarActions(page);
    await search.openFirstCryHome();
    await search.verifySearchIconVisibleAndAligned();
    await search.clickSearchIcon();
    await search.verifyPageRemainsStable();
  });

  for (const row of [
    { id: 'TC_SRCH_004', input: 'baby' },
    { id: 'TC_SRCH_005', input: '12345' },
    { id: 'TC_SRCH_006', input: '@#$%' },
    { id: 'NEG_XSS_01', input: '<script>alert(1)</script>' },
  ]) {
    test(`${row.id} Parameterized search input acceptance (${row.input})`, async ({ page }) => {
      const search = new FirstCrySearchBarActions(page);
      await search.openFirstCryHome();
      await search.enterSearchText(row.input);
      await search.verifySearchInputContainsSafely(row.input);
    });
  }

  test('TC_SRCH_007 Search control is keyboard accessible', async ({ page }) => {
    const search = new FirstCrySearchBarActions(page);
    await search.openFirstCryHome();
    await search.focusAndTypeSearchText('baby');
    await search.verifySearchInputFocusedWithText('baby');
  });

  test('TC_SRCH_008 Search control remains usable at desktop viewport (1366x768)', async ({ page }) => {
    const search = new FirstCrySearchBarActions(page);
    await search.openFirstCryHome();
    await search.setViewport(1366, 768);
    await search.verifySearchControlUsableInViewport();
  });

  test('TC_SRCH_009 Search control presentation check at mobile viewport (390x844)', async ({ page }) => {
    const search = new FirstCrySearchBarActions(page);
    await search.openFirstCryHome();
    await search.setViewport(390, 844);
    await search.verifySearchControlUsableInViewport();
  });

  test('TC_SRCH_010 Static accessibility and attribute compliance review', async ({ page }) => {
    const search = new FirstCrySearchBarActions(page);
    await search.openFirstCryHome();
    await search.verifySearchInputAttributes();
  });

  test('Data-Driven UI Input Verification from CSV, JSON, and Excel', async ({ page }) => {
    const search = new FirstCrySearchBarActions(page);
    await search.openFirstCryHome();
    await search.runDataDrivenUiVerification(['csv', 'json', 'excel']);
  });
});
