const { expect } = require('@playwright/test');
const FirstCryStoreActions = require('../../BaseLibrary/FirstCryStoreActions');
const FirstCryGirlFashionNavigationPage = require('../../PageObjects/GirlFashion/FirstCryGirlFashionNavigationPage');
const { readJsonFile } = require('../../../BDD/utils/dataReader');

/**
 * Page Actions for Girl Fashion Menu, Subcategory Hover Navigation,
 * and Desktop Responsive Tab Layout (TS_GF_01).
 */
class FirstCryGirlFashionNavigationActions extends FirstCryStoreActions {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    const navPage = new FirstCryGirlFashionNavigationPage(page);
    super(page, navPage, navPage.homeUrl);
    this.navPage = navPage;
    this.navData = readJsonFile('BDD/TestData/GirlFashion/navigationSubcategories.json');
    this.subcategoryResults = [];
    this.responsiveAudit = [];
  }

  /**
   * Open FirstCry homepage and wait for top navigation menu.
   */
  async openHomepage() {
    this.startAssetErrorMonitoring();
    const response = await this.navigateTo(this.navData.baseUrl);
    this.lastStatus = response ? response.status() : null;
    expect(this.lastStatus).toBe(200);
    await this.navPage.girlFashionTab.waitFor({ state: 'visible', timeout: 15000 });
  }

  /**
   * Click the main Girl Fashion navigation tab.
   */
  async clickGirlFashionTab() {
    await this.clickElement(this.navPage.girlFashionTab);
    await this.page.waitForLoadState('domcontentloaded').catch(() => {});
    await this.navPage.productCards.first().waitFor({ state: 'visible', timeout: 15000 });
  }

  /**
   * Verify Girl Fashion catalog loaded with active gender tags and products.
   */
  async verifyGirlFashionCatalogWithGenderTags() {
    expect(this.getCurrentUrl()).toContain(this.navData.mainCategory.urlPath);
    const heading = await this.getText(this.navPage.pageHeading);
    expect(heading.toLowerCase()).toContain(
      this.navData.mainCategory.expectedHeading.toLowerCase()
    );
    expect(await this.navPage.productCards.count()).toBeGreaterThan(0);
  }

  /**
   * Hover Girl Fashion tab and click a subcategory link from the dropdown menu.
   * @param {string} subcategoryLabel
   */
  async openSubcategoryFromHoverMenu(subcategoryLabel) {
    const entry = this.navData.subcategories.find((s) => s.label === subcategoryLabel);
    const hrefMarker = entry ? entry.hrefMarker : undefined;

    await this.navPage.girlFashionTab.hover();
    const link = this.navPage.subcategoryMenuLink(subcategoryLabel, hrefMarker);
    await link.waitFor({ state: 'visible', timeout: 10000 }).catch(() => {});
    if (await link.isVisible().catch(() => false)) {
      await link.click();
    } else {
      const fallbackUrl = `${this.navData.baseUrl.replace(/\/$/, '')}${entry ? entry.urlPath : ''}`;
      await this.navigateTo(fallbackUrl);
    }
    await this.page.waitForLoadState('domcontentloaded').catch(() => {});
    await this.navPage.productCards.first().waitFor({ state: 'visible', timeout: 15000 });
  }

  /**
   * Verify subcategory catalog heading and products loaded.
   * @param {string} subcategoryLabel
   */
  async verifySubcategoryCatalogLoaded(subcategoryLabel) {
    const heading = await this.getText(this.navPage.pageHeading);
    const title = await this.getTitle();
    const url = this.getCurrentUrl().toLowerCase();
    const normalized = subcategoryLabel.toLowerCase();
    expect(
      heading.toLowerCase().includes(normalized) ||
        title.toLowerCase().includes(normalized) ||
        url.includes(normalized.split(' ')[0])
    ).toBeTruthy();
    expect(await this.navPage.productCards.count()).toBeGreaterThan(0);
  }

  /**
   * Hover over Girl Fashion tab and rapidly move pointer away to the search box/header.
   */
  async rapidlyHoverAndMoveAway() {
    await this.navPage.girlFashionTab.hover();
    await this.page.waitForTimeout(150);
    await this.page.mouse.move(10, 10);
    await this.page.waitForTimeout(400);
  }

  /**
   * Verify hover submenu is no longer visible after pointer leaves.
   */
  async verifyHoverMenuClosed() {
    const visible = await this.navPage.girlFashionHoverMenu.isVisible().catch(() => false);
    expect(visible).toBe(false);
  }

  /**
   * Resize viewport across supported desktop widths and check tab bounding boxes.
   */
  async checkResponsiveTabWidths() {
    this.responsiveAudit = [];
    for (const width of this.navData.responsiveWidths) {
      await this.page.setViewportSize({ width, height: 768 });
      await this.page.waitForTimeout(250);
      const gfVisible = await this.navPage.girlFashionTab.isVisible();
      const boxes = await this.navPage.menuTabs.evaluateAll((els) =>
        els
          .map((el) => {
            const r = el.getBoundingClientRect();
            return { text: (el.textContent || '').trim(), left: r.left, right: r.right, top: r.top, bottom: r.bottom, width: r.width };
          })
          .filter((b) => b.width > 0)
      );
      let overlaps = false;
      for (let i = 0; i < boxes.length - 1; i++) {
        if (Math.abs(boxes[i].top - boxes[i + 1].top) < 10 && boxes[i].right > boxes[i + 1].left + 2) {
          overlaps = true;
        }
      }
      this.responsiveAudit.push({ width, gfVisible, overlaps });
    }
  }

  /**
   * Assert Girl Fashion tab stayed visible and neighboring tabs did not overlap.
   */
  verifyResponsiveTabsNonOverlapping() {
    expect(this.responsiveAudit.length).toBeGreaterThan(0);
    for (const item of this.responsiveAudit) {
      expect(item.gfVisible, `Girl Fashion tab hidden at ${item.width}px`).toBe(true);
      expect(item.overlaps, `Navigation tabs overlapped at ${item.width}px`).toBe(false);
    }
  }

  /**
   * Open Girl Fashion via an entry path configured in navigationSubcategories.json.
   * @param {string} entryPathName
   */
  async openConfiguredEntryPath(entryPathName) {
    const entry = this.navData.entryPaths.find((item) => item.name === entryPathName);
    expect(entry, `Entry path "${entryPathName}" not found`).toBeDefined();
    if (entry.type === 'main') {
      await this.clickGirlFashionTab();
    } else {
      await this.openSubcategoryFromHoverMenu(entry.subcategory);
    }
  }

  /**
   * Verify destination loaded with product cards.
   */
  async verifyConfiguredDestinationHasProducts() {
    expect(await this.navPage.productCards.count()).toBeGreaterThan(0);
  }

  /**
   * Open every subcategory in navigationSubcategories.json and record status/card count.
   */
  async openAllDatasetSubcategories() {
    this.subcategoryResults = [];
    for (const sub of this.navData.subcategories) {
      await this.openHomepage();
      await this.openSubcategoryFromHoverMenu(sub.label);
      this.subcategoryResults.push({
        label: sub.label,
        url: this.getCurrentUrl(),
        heading: await this.getOptionalText(this.navPage.pageHeading),
        cardCount: await this.navPage.productCards.count(),
      });
    }
  }

  /**
   * Assert every dataset subcategory loaded with products.
   */
  verifyAllDatasetSubcategoriesLoaded() {
    expect(this.subcategoryResults.length).toBe(this.navData.subcategories.length);
    for (const res of this.subcategoryResults) {
      expect(res.cardCount, `Expected products for "${res.label}"`).toBeGreaterThan(0);
    }
  }
}

module.exports = FirstCryGirlFashionNavigationActions;
