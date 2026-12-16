const { test } = require('@playwright/test');
const FirstCryGirlFashionProductCartActions = require('../../PageActions/GirlFashion/FirstCryGirlFashionProductCartActions');

test.describe('TS_GF_05 - Girl Fashion Product Details & Guest Cart Suite', () => {
  test.setTimeout(120000);
  test.use({
    userAgent:
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  });

  test('TC_GF_05_01 Verify product details page', async ({ page }) => {
    const pc = new FirstCryGirlFashionProductCartActions(page);
    await pc.openGirlFashionCatalog();
    await pc.openFirstProductWithDetails();
    await pc.verifyPdpDetailsVisible();
  });

  test('TC_GF_05_02 Add a product to cart with a valid 2-3 Years size', async ({ page }) => {
    const pc = new FirstCryGirlFashionProductCartActions(page);
    await pc.openGirlFashionCatalog();
    await pc.openProductWithAvailableSize('2-3 Years');
    await pc.selectSizeOnPdp('2 - 3 Y');
    await pc.clickAddToCartOnPdp();
    await pc.verifyCartCounterIncreased();
  });

  test('TC_GF_05_03 Add a product without selecting a size', async ({ page }) => {
    const pc = new FirstCryGirlFashionProductCartActions(page);
    await pc.openGirlFashionCatalog();
    await pc.openProductWithoutChoosingSize();
    await pc.clickAddToCartOnPdp();
    await pc.verifyMissingSizeValidation();
  });

  test('TC_GF_05_04 Verify out of stock size cannot be selected', async ({ page }) => {
    const pc = new FirstCryGirlFashionProductCartActions(page);
    await pc.openGirlFashionCatalog();
    await pc.openProductWithUnavailableSize();
    await pc.verifyUnavailableSizeNotSelectable();
  });

  test('TC_GF_05_05 Add two different products and verify cart contents', async ({ page }) => {
    const pc = new FirstCryGirlFashionProductCartActions(page);
    await pc.openGirlFashionCatalog();
    await pc.addTwoProductsToCart();
    await pc.verifyCartContainsBothProductsAndSubtotal();
  });

  for (const subcategory of ['Ethnic Wear', 'Sets & Suits']) {
    test(`TC_GF_05_06 Add a product from ${subcategory} to cart`, async ({ page }) => {
      const pc = new FirstCryGirlFashionProductCartActions(page);
      await pc.openGirlFashionCatalog();
      await pc.openSubcategoryAndAddAvailableProduct(subcategory);
      await pc.verifyCartCounterIncreased();
    });
  }
});
