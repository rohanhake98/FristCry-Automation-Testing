const { test } = require('@playwright/test');
const FirstCryGirlFashionSearchActions = require('../../PageActions/GirlFashion/FirstCryGirlFashionSearchActions');

test.describe('TS_GF_ROUTES_02 - Girl Fashion Shared Search & Guest Routes Suite', () => {
  test.setTimeout(120000);
  test.use({
    userAgent:
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  });

  test('TC_GIRL_04_01 Verify Girl Fashion Page Loading for Guest User', async ({ page }) => {
    const gf = new FirstCryGirlFashionSearchActions(page);
    await gf.openFirstCryHome();
    await gf.openGirlFashionCategory();
    gf.verifyGirlFashionLoadedAsGuest();
    await gf.verifyBackAndForwardNavigation();
  });

  test('TC_GIRL_04_02 Verify Search with Invalid Keyword', async ({ page }) => {
    const gf = new FirstCryGirlFashionSearchActions(page);
    await gf.openGirlFashionCategory();
    await gf.searchInvalidKeyword('zzqv_no_product_7291');
    gf.verifyInvalidSearchOutcome();
  });

  test('TC_GIRL_04_03 Verify Empty Search Input Validation', async ({ page }) => {
    const gf = new FirstCryGirlFashionSearchActions(page);
    await gf.openGirlFashionCategory();
    await gf.submitEmptyKeyword('');
    await gf.verifyEmptySearchIgnored();
  });

  test('TC_GIRL_04_04 Verify Girl Fashion Page Content and Identity', async ({ page }) => {
    const gf = new FirstCryGirlFashionSearchActions(page);
    await gf.openGirlFashionCategory();
    await gf.verifyStaticPageIdentity([
      { expectedHeading: 'bestsellers In Baby & Kids Clothes & Shoes', titleKeyword: 'Clothes' },
    ]);
  });

  for (const row of [
    { gender: 'girl,unisex', sort: 'bestseller', targetFilter: 'Boy' },
    { gender: 'boy,unisex', sort: 'bestseller', targetFilter: 'Girl' },
  ]) {
    test(`TC_GIRL_04_05 Verify gender=${row.gender} and switch to ${row.targetFilter}`, async ({
      page,
    }) => {
      const gf = new FirstCryGirlFashionSearchActions(page);
      await gf.openWithGenderAndSort(row.gender, row.sort);
      gf.verifyUrlContainsParams(`gender=${row.gender}`, `sort=${row.sort}`);
      await gf.changeGenderFilter(row.targetFilter);
      gf.verifyUrlUpdatedForGender();
    });
  }

  test('TC_GIRL_04_06 Verify Guest Navigation Using JSON Data-Driven Testing', async ({ page }) => {
    const gf = new FirstCryGirlFashionSearchActions(page);
    await gf.runGuestRoutesFromJson('BDD/TestData/GirlFashion/guestRoutes.json');
    gf.verifyAllGuestRoutesPassed();
  });

  test('TC_GIRL_04_06_EXCEL Verify Guest Navigation Using Excel Data-Driven Testing', async ({
    page,
  }) => {
    const gf = new FirstCryGirlFashionSearchActions(page);
    await gf.runGuestRoutesFromExcel('BDD/TestData/GirlFashion/firstCryTestData.xlsx', 'GuestRoutes');
    gf.verifyAllGuestRoutesPassed();
  });
});
