const { test } = require('@playwright/test');
const FirstCryGirlFashionNavigationActions = require('../../PageActions/GirlFashion/FirstCryGirlFashionNavigationActions');

test.describe('TS_GF_01 - Girl Fashion Menu & Subcategory Navigation Suite', () => {
  test.setTimeout(120000);
  test.use({
    userAgent:
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  });

  test('TC_GF_01_01 Click Girl Fashion and verify the catalog', async ({ page }) => {
    const nav = new FirstCryGirlFashionNavigationActions(page);
    await nav.openHomepage();
    await nav.clickGirlFashionTab();
    await nav.verifyGirlFashionCatalogWithGenderTags();
  });

  test('TC_GF_01_02 Hover Girl Fashion and open Frocks & Dresses subcategory', async ({ page }) => {
    const nav = new FirstCryGirlFashionNavigationActions(page);
    await nav.openHomepage();
    await nav.openSubcategoryFromHoverMenu('Frocks & Dresses');
    await nav.verifySubcategoryCatalogLoaded('Frocks & Dresses');
  });

  test('TC_GF_01_03 Rapidly moving pointer away closes the hover menu', async ({ page }) => {
    const nav = new FirstCryGirlFashionNavigationActions(page);
    await nav.openHomepage();
    await nav.rapidlyHoverAndMoveAway();
    await nav.verifyHoverMenuClosed();
  });

  test('TC_GF_01_04 Resize desktop widths without overlapping navigation tabs', async ({ page }) => {
    const nav = new FirstCryGirlFashionNavigationActions(page);
    await nav.openHomepage();
    await nav.checkResponsiveTabWidths();
    nav.verifyResponsiveTabsNonOverlapping();
  });

  for (const entryPath of ['Main Girl Fashion tab', 'Frocks & Dresses submenu']) {
    test(`TC_GF_01_05 Open Girl Fashion using ${entryPath}`, async ({ page }) => {
      const nav = new FirstCryGirlFashionNavigationActions(page);
      await nav.openHomepage();
      await nav.openConfiguredEntryPath(entryPath);
      await nav.verifyConfiguredDestinationHasProducts();
    });
  }

  test('TC_GF_01_06 Navigate each configured Girl Fashion subcategory', async ({ page }) => {
    const nav = new FirstCryGirlFashionNavigationActions(page);
    await nav.openHomepage();
    await nav.openAllDatasetSubcategories();
    nav.verifyAllDatasetSubcategoriesLoaded();
  });
});
