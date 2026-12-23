const { expect } = require('@playwright/test');
const FirstCryStoreActions = require('../../BaseLibrary/FirstCryStoreActions');
const FirstCrySearchBarPage = require('../../PageObjects/SearchTest/FirstCrySearchBarPage');
const { loadSearchDataRows, resolveQueryToken } = require('./searchTestDataHelper');

/**
 * Page Actions for FirstCry Search Bar UI, Valid Product Search,
 * and Invalid/Boundary Search (TS_Search_01, TS_Search_02, TS_Search_04).
 */
class FirstCrySearchBarActions extends FirstCryStoreActions {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    const searchBarPage = new FirstCrySearchBarPage(page);
    super(page, searchBarPage, searchBarPage.baseUrl);
    this.searchBarPage = searchBarPage;
    this.dialogTriggered = false;
    this.lastSearchQuery = '';
  }

  /**
   * Attach a dialog listener to detect unexpected JS alert/confirm/prompt execution.
   */
  monitorUnexpectedDialogs() {
    this.dialogTriggered = false;
    this.page.on('dialog', async (dialog) => {
      this.dialogTriggered = true;
      await dialog.dismiss().catch(() => {});
    });
  }

  /**
   * Open the FirstCry homepage and monitor for errors and dialogs.
   */
  async openFirstCryHome() {
    this.startAssetErrorMonitoring();
    this.monitorUnexpectedDialogs();
    const response = await this.navigateTo(this.searchBarPage.baseUrl);
    this.lastStatus = response ? response.status() : null;
    expect(this.lastStatus).toBe(200);
    await this.searchBarPage.searchBox.waitFor({ state: 'visible', timeout: 15000 });
  }

  /**
   * Assert the search input is visible and enabled.
   */
  async verifySearchInputVisibleAndEnabled() {
    await expect(this.searchBarPage.searchBox).toBeVisible();
    await expect(this.searchBarPage.searchBox).toBeEnabled();
  }

  /**
   * Assert the search input has a non-empty, readable placeholder/prompt.
   */
  async verifySearchPlaceholderReadable() {
    const placeholder = await this.searchBarPage.searchBox.getAttribute('placeholder');
    const ariaLabel = await this.searchBarPage.searchBox.getAttribute('aria-label');
    const prompt = (placeholder || ariaLabel || '').trim();
    expect(prompt.length).toBeGreaterThan(0);
  }

  /**
   * Assert the search icon is visible and aligned horizontally beside the search input.
   */
  async verifySearchIconVisibleAndAligned() {
    await expect(this.searchBarPage.searchIcon).toBeVisible();
    const inputBox = await this.searchBarPage.searchBox.boundingBox();
    const iconBox = await this.searchBarPage.searchIcon.boundingBox();
    expect(inputBox).not.toBeNull();
    expect(iconBox).not.toBeNull();
    const verticalDiff = Math.abs(inputBox.y - iconBox.y);
    expect(verticalDiff).toBeLessThan(60);
  }

  /**
   * Click the search icon.
   */
  async clickSearchIcon() {
    await this.clickElement(this.searchBarPage.searchIcon);
    await this.page.waitForTimeout(500);
  }

  /**
   * Verify the page remains stable without crashing or showing fatal errors.
   */
  async verifyPageRemainsStable() {
    await expect(this.searchBarPage.body).toBeVisible();
    expect(this.dialogTriggered).toBe(false);
    const bodyText = await this.getInnerText(this.searchBarPage.body);
    expect(bodyText.length).toBeGreaterThan(0);
  }

  /**
   * Enter text into the search bar without submitting.
   * @param {string} text
   */
  async enterSearchText(text) {
    this.lastSearchQuery = text;
    await this.fillText(this.searchBarPage.searchBox, text);
  }

  /**
   * Verify the search input safely holds the expected value with no script execution.
   * @param {string} expectedValue
   */
  async verifySearchInputContainsSafely(expectedValue) {
    const currentValue = await this.searchBarPage.searchBox.inputValue();
    expect(currentValue).toBe(expectedValue);
    expect(this.dialogTriggered).toBe(false);
  }

  /**
   * Focus the search input and type text via keyboard events.
   * @param {string} text
   */
  async focusAndTypeSearchText(text) {
    await this.searchBarPage.searchBox.click();
    await this.searchBarPage.searchBox.fill('');
    await this.page.keyboard.type(text);
  }

  /**
   * Verify the search input currently has focus and contains the expected text.
   * @param {string} expectedText
   */
  async verifySearchInputFocusedWithText(expectedText) {
    await expect(this.searchBarPage.searchBox).toBeFocused();
    await expect(this.searchBarPage.searchBox).toHaveValue(expectedText);
  }

  /**
   * Set the browser viewport size.
   * @param {number} width
   * @param {number} height
   */
  async setViewport(width, height) {
    await this.page.setViewportSize({ width, height });
    await this.page.waitForTimeout(300);
  }

  /**
   * Verify the search control is visible and not clipped within the current viewport.
   */
  async verifySearchControlUsableInViewport() {
    await expect(this.searchBarPage.searchBox).toBeVisible();
    const viewport = this.page.viewportSize();
    const box = await this.searchBarPage.searchBox.boundingBox();
    expect(box).not.toBeNull();
    expect(box.width).toBeGreaterThan(50);
    expect(box.x).toBeGreaterThanOrEqual(0);
    if (viewport) {
      expect(box.x + box.width).toBeLessThanOrEqual(viewport.width + 20);
    }
  }

  /**
   * Verify search input HTML attributes for accessibility and UI compliance.
   */
  async verifySearchInputAttributes() {
    const attrs = await this.searchBarPage.searchBox.evaluate((el) => ({
      type: el.getAttribute('type') || 'text',
      id: el.getAttribute('id') || '',
      placeholder: el.getAttribute('placeholder') || '',
      autocomplete: el.getAttribute('autocomplete') || '',
      disabled: el.hasAttribute('disabled'),
    }));
    expect(attrs.disabled).toBe(false);
    expect(attrs.id).toBe('search_box');
    expect(['text', 'search']).toContain(attrs.type.toLowerCase());
  }

  /**
   * Submit a search query using Enter (delegating to BaseLibrary/FirstCryStoreActions).
   * @param {string} query
   */
  async searchWithEnter(query) {
    this.lastSearchQuery = query;
    await this.searchViaHeader(query);
  }

  /**
   * Submit a search query by filling the search box and clicking the search icon.
   * @param {string} query
   */
  async searchWithIcon(query) {
    this.lastSearchQuery = query;
    const responsePromise = this.page
      .waitForResponse(
        (res) =>
          res.request().isNavigationRequest() &&
          !(res.status() >= 300 && res.status() < 400),
        { timeout: 20000 }
      )
      .catch(() => null);

    await this.fillText(this.searchBarPage.searchBox, query);
    await this.clickElement(this.searchBarPage.searchIcon);
    const response = await responsePromise;
    this.lastStatus = response ? response.status() : this.lastStatus;
    await this.page.waitForLoadState('domcontentloaded').catch(() => {});
  }

  /**
   * Verify that relevant search results are displayed without application errors.
   */
  async verifyValidSearchResultsDisplayed() {
    if (this.lastStatus !== null) {
      expect(this.lastStatus).toBeLessThan(500);
    }
    await expect(this.searchBarPage.body).toBeVisible();
    const cardCount = await this.searchBarPage.productCards.count();
    const bodyText = await this.getInnerText(this.searchBarPage.body);
    expect(cardCount > 0 || bodyText.length > 100).toBe(true);
  }

  /**
   * Submit an empty search query and verify stability.
   */
  async submitEmptySearch() {
    await this.fillText(this.searchBarPage.searchBox, '');
    await this.pressKey(this.searchBarPage.searchBox, 'Enter');
    await this.page.waitForTimeout(500);
  }

  /**
   * Submit a 300-character query.
   */
  async submitLongSearchQuery() {
    const longQuery = 'a'.repeat(300);
    await this.searchWithEnter(longQuery);
  }

  /**
   * Submit a search query containing an embedded tab character.
   */
  async submitTabSearchQuery() {
    await this.searchWithEnter('baby\tclothes');
  }

  /**
   * Verify invalid or boundary search is handled safely without JS/server crashes.
   */
  async verifyBoundarySearchHandledSafely() {
    expect(this.dialogTriggered).toBe(false);
    await expect(this.searchBarPage.body).toBeVisible();
    if (this.lastStatus !== null) {
      expect(this.lastStatus).toBeLessThan(500);
    }
  }

  /**
   * Verify no-results state is handled gracefully and page remains usable.
   */
  async verifyNoMatchingProductsAndUsable() {
    await this.verifyBoundarySearchHandledSafely();
    await expect(this.searchBarPage.searchBox).toBeVisible();
  }

  /**
   * Verify data-driven TS_Search_01 rows across CSV, JSON, and Excel.
   * @param {string[]} formats
   */
  async runDataDrivenUiVerification(formats) {
    for (const fmt of formats) {
      const rows = await loadSearchDataRows(fmt, 'TS_Search_01');
      expect(rows.length).toBeGreaterThan(0);
      for (const row of rows) {
        const value = resolveQueryToken(row.searchQuery);
        await this.enterSearchText(value);
        await this.verifySearchInputContainsSafely(value);
      }
    }
  }

  /**
   * Verify data-driven TS_Search_02 valid search terms across CSV, JSON, and Excel.
   * @param {string[]} formats
   */
  async runDataDrivenValidSearch(formats) {
    for (const fmt of formats) {
      const rows = await loadSearchDataRows(fmt, 'TS_Search_02');
      expect(rows.length).toBeGreaterThan(0);
      for (const row of rows.slice(0, 3)) {
        const query = resolveQueryToken(row.searchQuery);
        await this.searchWithEnter(query);
        await this.verifyValidSearchResultsDisplayed();
        await this.openFirstCryHome();
      }
    }
  }

  /**
   * Verify data-driven TS_Search_04 negative/boundary rows across CSV, JSON, and Excel.
   * @param {string[]} formats
   */
  async runDataDrivenBoundarySearch(formats) {
    for (const fmt of formats) {
      const rows = await loadSearchDataRows(fmt, 'TS_Search_04');
      expect(rows.length).toBeGreaterThan(0);
      for (const row of rows.slice(0, 3)) {
        const query = resolveQueryToken(row.searchQuery);
        if (!query) {
          await this.submitEmptySearch();
        } else {
          await this.searchWithEnter(query);
        }
        await this.verifyBoundarySearchHandledSafely();
        await this.openFirstCryHome();
      }
    }
  }
}

module.exports = FirstCrySearchBarActions;
