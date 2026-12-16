const { locateSidebarFilterLink } = require('../../PageActions/GirlFashion/girlFashionCatalogHelper');

/**
 * Page Object containing FirstCry Girl Fashion catalog product card, PDP size/images/cart,
 * and checkout cart page locators.
 */
class FirstCryGirlFashionProductCartPage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
    this.girlFashionUrl =
      'https://www.firstcry.com/clothes-and-shoes/6/0/0?gender=girl,unisex&sort=bestseller&ref2=menu_dd_catlanding';

    this.searchBox = page.locator('#search_box');
    this.searchIcon = page.locator('.search-button').first();
    this.searchError = page.locator('#search-error');
    this.pageHeading = page.locator('h1').first();
    this.productCards = page.locator('#maindiv .list_block');
    this.productLinks = page.locator('#maindiv .list_block .li_txt1 a[href*="/product-detail"]');
    this.cartLink = page.locator('a[href*="checkout.firstcry.com"]').first();
    this.cartDrawer = page.locator('#cart_drawer, .cart-drawer, .mini-cart, .cart_popup').first();
    this.body = page.locator('body');

    this.pdpTitle = page.locator('h1').first();
    this.pdpPrice = page.locator('#prod_price, .prod-price, #seoprice, .pdp_price').first();
    this.pdpImages = page.locator(
      '.swiper-slide img, #big_image, .product-image img, img[src*="cdn.fcglcdn.com/brainbees/images/products"]'
    );
    this.pdpSizeOptions = page.locator('.prdSize');
    this.pdpSelectedSize = page.locator('.prdSize.acivesizeBorder');
    this.pdpAddToCartButton = page
      .locator('.acartGcartBtn.desktopview .add_to_cart, .acartGcartBtn.desktopview, #addtocart')
      .first();
    this.pdpSizeError = page.locator('.leftsize, #size_err, .size-error, .err_msg, #error_size').first();

    this.cartItems = page.locator('.cart-item, .product-list .item, .order-summary-item, [class*="cart_item"]');
    this.cartSubtotal = page.locator('#subtotal, .sub_total, #sub_total, .sub-total, .subtotal').first();
  }

  /**
   * Locate a subcategory link inside Girl Fashion sidebar or menu.
   * @param {string} subcategoryName
   * @returns {import('@playwright/test').Locator}
   */
  subcategoryLink(subcategoryName) {
    return locateSidebarFilterLink(this.page, subcategoryName);
  }
}

module.exports = FirstCryGirlFashionProductCartPage;
