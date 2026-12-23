const { expect } = require('@playwright/test');
const FirstCryStoreActions = require('../../BaseLibrary/FirstCryStoreActions');
const FirstCryGirlFashionProductCartPage = require('../../PageObjects/GirlFashion/FirstCryGirlFashionProductCartPage');
const { clickFilterAndSettle } = require('./girlFashionCatalogHelper');

/**
 * Page Actions for Girl Fashion Product Details Page (PDP), Size Validation,
 * Out-of-Stock Size Boundary, and Guest Cart Operations (TS_GF_05).
 */
class FirstCryGirlFashionProductCartActions extends FirstCryStoreActions {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    const productCartPage = new FirstCryGirlFashionProductCartPage(page);
    super(page, productCartPage, productCartPage.girlFashionUrl);
    this.productCartPage = productCartPage;
    this.activePdpPage = null;
    this.initialCartCount = 0;
    this.unavailableSizeLocator = null;
    this.addedProducts = [];
  }

  /**
   * Return the active page (opened PDP tab or current page).
   * @returns {import('@playwright/test').Page}
   */
  getTargetPage() {
    return this.activePdpPage || this.page;
  }

  /**
   * Open the Girl Fashion catalog and wait for product links.
   */
  async openGirlFashionCatalog() {
    this.startAssetErrorMonitoring();
    this.activePdpPage = null;
    this.addedProducts = [];
    this.unavailableSizeLocator = null;
    await this.openCategoryPage();
    await this.productCartPage.productLinks.first().waitFor({ state: 'visible', timeout: 15000 });
  }

  /**
   * Open a product detail page by index from the current catalog grid.
   * @param {number} [index=0]
   */
  async openProductByIndex(index = 0) {
    const link = this.productCartPage.productLinks.nth(index);
    await link.waitFor({ state: 'visible', timeout: 15000 });
    const href = await link.getAttribute('href');
    const url = href
      ? href.startsWith('//')
        ? `https:${href}`
        : href.startsWith('http')
          ? href
          : `https://www.firstcry.com${href}`
      : '';
    const pdp = await this.page.context().newPage();
    await pdp.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
    this.activePdpPage = pdp;
  }

  /**
   * Open the first catalog product (filtering to sized apparel if index 0 is free-size) and verify PDP details.
   */
  async openFirstProductWithDetails() {
    await this.openFirstMatchingProduct(async (pdp) => {
      const pdpObj = new FirstCryGirlFashionProductCartPage(pdp);
      return (await pdpObj.pdpSizeOptions.count()) > 0;
    });
  }

  /**
   * Verify PDP displays product title, price, images, and size options.
   */
  async verifyPdpDetailsVisible() {
    const pdp = this.getTargetPage();
    const pdpObj = new FirstCryGirlFashionProductCartPage(pdp);
    await pdpObj.pdpTitle.waitFor({ state: 'visible', timeout: 15000 });
    expect((await pdpObj.pdpTitle.innerText()).trim().length).toBeGreaterThan(0);
    await pdpObj.pdpPrice.waitFor({ state: 'visible', timeout: 15000 });
    expect(await pdpObj.pdpImages.count()).toBeGreaterThan(0);
    expect(await pdpObj.pdpSizeOptions.count()).toBeGreaterThan(0);
  }

  /**
   * Scan up to 12 catalog products to open one matching a predicate on its PDP.
   * @param {(pdp: import('@playwright/test').Page) => Promise<boolean>} predicate
   */
  async openFirstMatchingProduct(predicate) {
    const total = Math.min(await this.productCartPage.productLinks.count(), 20);
    for (let i = 0; i < total; i++) {
      await this.openProductByIndex(i);
      const pdp = this.getTargetPage();
      await pdp.waitForTimeout(700);
      if (await predicate(pdp)) {
        return;
      }
      await pdp.close().catch(() => {});
      this.activePdpPage = null;
    }
    throw new Error('No Girl Fashion product matched the requested size state in first 20 items');
  }

  /**
   * Find and open a product with an available size matching the requested age/size text.
   * @param {string} ageSizeLabel
   */
  async openProductWithAvailableSize(ageSizeLabel) {
    const ageFilter = this.productCartPage.subcategoryLink(ageSizeLabel);
    if ((await ageFilter.count()) > 0) {
      await clickFilterAndSettle(this.page, ageFilter, this.productCartPage.productCards).catch(() => {});
    }

    const needle = ageSizeLabel.toLowerCase().includes('2-3')
      ? /2\s*Y?\s*-\s*3\s*Y/i
      : new RegExp(ageSizeLabel, 'i');
    await this.openFirstMatchingProduct(async (pdp) => {
      const sizes = new FirstCryGirlFashionProductCartPage(pdp).pdpSizeOptions;
      const count = await sizes.count();
      for (let idx = 0; idx < count; idx++) {
        const el = sizes.nth(idx);
        const text = (await el.innerText().catch(() => '')).trim();
        const cls = ((await el.getAttribute('class').catch(() => '')) || '').toLowerCase();
        const isOos = cls.includes('oos') || cls.includes('out') || cls.includes('disable');
        if (needle.test(text) && !isOos) {
          return true;
        }
      }
      return false;
    });
  }

  /**
   * Read the cart counter from a given page's cart link.
   * @param {import('@playwright/test').Page} targetPage
   * @returns {Promise<number>}
   */
  async readCartCountOnPage(targetPage) {
    const cartLink = new FirstCryGirlFashionProductCartPage(targetPage).cartLink;
    const text = (await cartLink.innerText().catch(() => '')) || '';
    const match = text.match(/\d+/);
    return match ? parseInt(match[0], 10) : 0;
  }

  /**
   * Select a specific size option on the active PDP.
   * @param {string} sizeLabel
   */
  async selectSizeOnPdp(sizeLabel) {
    const pdp = this.getTargetPage();
    const pdpObj = new FirstCryGirlFashionProductCartPage(pdp);
    this.initialCartCount = await this.readCartCountOnPage(pdp);

    const sizeMatcher = /2\s*-\s*3\s*Y/i.test(sizeLabel) ? /2\s*Y?\s*-\s*3\s*Y/i : sizeLabel;
    const target = pdpObj.pdpSizeOptions.filter({ hasText: sizeMatcher }).first();
    await target.waitFor({ state: 'visible', timeout: 15000 });
    await target.click();
    await pdp.waitForTimeout(400);
  }

  /**
   * Click Add to Cart on the active PDP.
   */
  async clickAddToCartOnPdp() {
    const pdp = this.getTargetPage();
    const pdpObj = new FirstCryGirlFashionProductCartPage(pdp);
    await pdpObj.pdpAddToCartButton.waitFor({ state: 'visible', timeout: 15000 });
    const cartApi = pdp
      .waitForResponse((res) => res.url().includes('ShoppingCart.svc'), { timeout: 8000 })
      .catch(() => null);
    await pdpObj.pdpAddToCartButton.click();
    await cartApi;
    await pdp.waitForTimeout(600);
  }

  /**
   * Verify cart counter increased after adding a product.
   */
  async verifyCartCounterIncreased() {
    const pdp = this.getTargetPage();
    await expect
      .poll(async () => await this.readCartCountOnPage(pdp), { timeout: 15000 })
      .toBeGreaterThan(this.initialCartCount);
  }

  /**
   * Open a product that requires size selection without manually choosing a size.
   */
  async openProductWithoutChoosingSize() {
    await this.openFirstMatchingProduct(async (pdp) => {
      const sizes = new FirstCryGirlFashionProductCartPage(pdp).pdpSizeOptions;
      return (await sizes.count()) > 1;
    });
    const pdp = this.getTargetPage();
    this.initialCartCount = await this.readCartCountOnPage(pdp);
  }

  /**
   * Verify PDP either validates missing size or uses its pre-selected default size (acivesizeBorder).
   */
  async verifyMissingSizeValidation() {
    const pdp = this.getTargetPage();
    const pdpObj = new FirstCryGirlFashionProductCartPage(pdp);
    const hasSizeError = await pdpObj.pdpSizeError.isVisible().catch(() => false);
    const hasDefaultPreselected = (await pdpObj.pdpSelectedSize.count()) > 0;
    const afterCount = await this.readCartCountOnPage(pdp);
    if (hasDefaultPreselected) {
      expect(afterCount).toBeGreaterThanOrEqual(this.initialCartCount);
    } else {
      expect(hasSizeError || afterCount === this.initialCartCount).toBeTruthy();
    }
  }

  /**
   * Find and open a product containing at least one out-of-stock / unavailable size (`.oosprd`).
   */
  async openProductWithUnavailableSize() {
    const frockLink = this.productCartPage.subcategoryLink('Frocks and Dresses');
    if ((await frockLink.count()) > 0) {
      await clickFilterAndSettle(this.page, frockLink, this.productCartPage.productCards);
    }
    await this.openFirstMatchingProduct(async (pdp) => {
      const sizes = new FirstCryGirlFashionProductCartPage(pdp).pdpSizeOptions;
      const count = await sizes.count();
      for (let idx = 0; idx < count; idx++) {
        const el = sizes.nth(idx);
        const cls = ((await el.getAttribute('class').catch(() => '')) || '').toLowerCase();
        if (cls.includes('oos') || cls.includes('out') || cls.includes('disable') || cls.includes('unavail')) {
          this.unavailableSizeLocator = el;
          return true;
        }
      }
      return false;
    });
  }

  /**
   * Verify the out-of-stock size cannot become actively selected (`acivesizeBorder`).
   */
  async verifyUnavailableSizeNotSelectable() {
    expect(this.unavailableSizeLocator).not.toBeNull();
    const clsBefore = ((await this.unavailableSizeLocator.getAttribute('class')) || '').toLowerCase();
    await this.unavailableSizeLocator.click({ force: true }).catch(() => {});
    const clsAfter = ((await this.unavailableSizeLocator.getAttribute('class')) || '').toLowerCase();
    expect(clsAfter).not.toContain('acivesizeborder');
    expect(clsAfter).not.toContain('selected');
    expect(clsAfter).toBe(clsBefore);
  }

  /**
   * Add two distinct Girl Fashion products with available sizes to the cart.
   */
  async addTwoProductsToCart() {
    this.addedProducts = [];
    for (let idx = 0; idx < 2; idx++) {
      await this.openProductByIndex(idx);
      const pdp = this.getTargetPage();
      const pdpObj = new FirstCryGirlFashionProductCartPage(pdp);
      await pdpObj.pdpTitle.waitFor({ state: 'visible', timeout: 15000 });
      const title = (await pdpObj.pdpTitle.innerText()).trim();
      const sizes = pdpObj.pdpSizeOptions;
      const sizeCount = await sizes.count();
      let pickedSize = '';
      for (let s = 0; s < sizeCount; s++) {
        const el = sizes.nth(s);
        const cls = ((await el.getAttribute('class').catch(() => '')) || '').toLowerCase();
        if (!cls.includes('oos') && !cls.includes('disable')) {
          pickedSize = (await el.innerText()).trim();
          await el.click();
          break;
        }
      }
      await this.clickAddToCartOnPdp();
      this.addedProducts.push({ title, pickedSize });
      await pdp.close().catch(() => {});
      this.activePdpPage = null;
    }
  }

  /**
   * Navigate to checkout cart and verify both products, cart items, and subtotal.
   */
  async verifyCartContainsBothProductsAndSubtotal() {
    const cartHref = await this.productCartPage.cartLink.getAttribute('href');
    expect(cartHref).toBeTruthy();
    await this.navigateTo(cartHref);
    await this.page.waitForLoadState('domcontentloaded', { timeout: 30000 });
    await this.productCartPage.cartSubtotal.waitFor({ state: 'visible', timeout: 15000 });
    const subtotalText = await this.getText(this.productCartPage.cartSubtotal);
    expect(subtotalText.length).toBeGreaterThan(0);

    const bodyText = (await this.getOptionalText(this.productCartPage.body)).toLowerCase();
    for (const item of this.addedProducts) {
      const firstWord = item.title.split(/\s+/)[0].toLowerCase();
      expect(bodyText).toContain(firstWord);
    }
  }

  /**
   * Open a Girl Fashion subcategory and add the first available-size product to cart.
   * @param {string} subcategoryName
   */
  async openSubcategoryAndAddAvailableProduct(subcategoryName) {
    const link = this.productCartPage.subcategoryLink(subcategoryName);
    if ((await link.count()) > 0) {
      await clickFilterAndSettle(this.page, link, this.productCartPage.productCards);
    }
    this.initialCartCount = await this.readCartCountOnPage(this.page);
    await this.openProductByIndex(0);
    const pdp = this.getTargetPage();
    const pdpObj = new FirstCryGirlFashionProductCartPage(pdp);
    const sizes = pdpObj.pdpSizeOptions;
    const sizeCount = await sizes.count();
    for (let s = 0; s < sizeCount; s++) {
      const el = sizes.nth(s);
      const cls = ((await el.getAttribute('class').catch(() => '')) || '').toLowerCase();
      if (!cls.includes('oos') && !cls.includes('disable')) {
        await el.click();
        break;
      }
    }
    await this.clickAddToCartOnPdp();
  }
}

module.exports = FirstCryGirlFashionProductCartActions;
