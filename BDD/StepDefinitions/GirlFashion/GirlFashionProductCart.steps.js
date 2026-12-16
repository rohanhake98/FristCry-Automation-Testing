const { When, Then } = require('@cucumber/cucumber');
const FirstCryGirlFashionProductCartActions = require('../../../tests/PageActions/GirlFashion/FirstCryGirlFashionProductCartActions');

/**
 * Return the scenario-scoped FirstCryGirlFashionProductCartActions instance.
 * @param {object} world
 * @returns {FirstCryGirlFashionProductCartActions}
 */
function getProductCartActions(world) {
  if (!world.gfProductCartActions) {
    world.gfProductCartActions = new FirstCryGirlFashionProductCartActions(world.page);
  }
  return world.gfProductCartActions;
}

When('the user opens the first product', async function () {
  await getProductCartActions(this).openFirstProductWithDetails();
});

Then('the product page should show title, price, images, and size options', async function () {
  await getProductCartActions(this).verifyPdpDetailsVisible();
});

When('the user opens a product with an available {string} size', async function (ageSize) {
  await getProductCartActions(this).openProductWithAvailableSize(ageSize);
});

When('the user selects size {string}', async function (sizeLabel) {
  await getProductCartActions(this).selectSizeOnPdp(sizeLabel);
});

When('the user adds the product to the cart', async function () {
  await getProductCartActions(this).clickAddToCartOnPdp();
});

Then('the cart counter should increase', async function () {
  await getProductCartActions(this).verifyCartCounterIncreased();
});

When('the user opens a product without choosing a size', async function () {
  await getProductCartActions(this).openProductWithoutChoosingSize();
});

When('the user attempts to add it to the cart', async function () {
  await getProductCartActions(this).clickAddToCartOnPdp();
});

Then('the product page should validate the missing size', async function () {
  await getProductCartActions(this).verifyMissingSizeValidation();
});

When('the user opens a product with an unavailable size', async function () {
  await getProductCartActions(this).openProductWithUnavailableSize();
});

Then('the unavailable size should not be selectable', async function () {
  await getProductCartActions(this).verifyUnavailableSizeNotSelectable();
});

When('the user adds two products with available sizes to the cart', async function () {
  await getProductCartActions(this).addTwoProductsToCart();
});

Then('the cart should contain both products with sizes and subtotal', async function () {
  await getProductCartActions(this).verifyCartContainsBothProductsAndSubtotal();
});

When(
  'the user opens the {string} subcategory and adds an available size to cart',
  async function (subcategory) {
    await getProductCartActions(this).openSubcategoryAndAddAvailableProduct(subcategory);
  }
);

Then('the selected subcategory product should be added to the cart', async function () {
  await getProductCartActions(this).verifyCartCounterIncreased();
});
