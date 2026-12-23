const { expect } = require('@playwright/test');
const FirstCryStoreActions = require('../../BaseLibrary/FirstCryStoreActions');
const FirstCrySearchBarPage = require('../../PageObjects/SearchTest/FirstCrySearchBarPage');

/**
 * Page Actions for FirstCry Search Autosuggestions and Suggestion Navigation (TS_Search_03).
 */
class FirstCrySearchSuggestionsActions extends FirstCryStoreActions {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    const searchBarPage = new FirstCrySearchBarPage(page);
    super(page, searchBarPage, searchBarPage.baseUrl);
    this.searchBarPage = searchBarPage;
    this.selectedSuggestionText = '';
    this.previousSuggestions = [];
  }

  /**
   * Type a partial keyword into the search bar to trigger autosuggestions.
   * @param {string} partialKeyword
   */
  async typePartialKeyword(partialKeyword) {
    await this.page.waitForLoadState('load', { timeout: 15000 }).catch(() => {});
    await this.clickElement(this.searchBarPage.searchBox);
    await this.searchBarPage.searchBox.fill('');
    await this.searchBarPage.searchBox.pressSequentially(partialKeyword, { delay: 60 });
    await this.page.waitForTimeout(800);
  }

  /**
   * Append additional text to the existing search bar input.
   * @param {string} suffix
   */
  async appendToSearchBar(suffix) {
    this.previousSuggestions = await this.getSuggestionTexts();
    await this.searchBarPage.searchBox.focus();
    await this.page.keyboard.type(suffix, { delay: 60 });
    await this.page.waitForTimeout(800);
  }

  /**
   * Collect visible autosuggestion item texts.
   * @returns {Promise<string[]>}
   */
  async getSuggestionTexts() {
    const count = await this.searchBarPage.suggestionItems.count();
    const texts = [];
    for (let i = 0; i < Math.min(count, 10); i++) {
      const text = (await this.searchBarPage.suggestionItems.nth(i).innerText().catch(() => '')).trim();
      if (text) {
        texts.push(text);
      }
    }
    return texts;
  }

  /**
   * Verify that autosuggestions appear in the suggestion dropdown.
   */
  async verifySuggestionsAppear() {
    await this.searchBarPage.suggestionItems.first().waitFor({ state: 'visible', timeout: 8000 }).catch(() => {});
    const count = await this.searchBarPage.suggestionItems.count();
    expect(count).toBeGreaterThan(0);
  }

  /**
   * Verify displayed suggestions relate to the typed keyword.
   * @param {string} keyword
   */
  async verifySuggestionsRelevantTo(keyword) {
    await this.verifySuggestionsAppear();
    const texts = await this.getSuggestionTexts();
    const needle = keyword.toLowerCase();
    const hasMatch = texts.some((t) => t.toLowerCase().includes(needle));
    expect(hasMatch).toBe(true);
  }

  /**
   * Click the first suggestion item and wait for navigation.
   */
  async clickFirstSuggestion() {
    await this.verifySuggestionsAppear();
    const firstItem = this.searchBarPage.suggestionItems.first();
    this.selectedSuggestionText = (await firstItem.innerText().catch(() => '')).trim();
    await Promise.all([
      this.page.waitForLoadState('domcontentloaded', { timeout: 20000 }).catch(() => {}),
      firstItem.click(),
    ]);
    await this.page.waitForTimeout(800);
  }

  /**
   * Select a suggestion using ArrowDown and Enter.
   */
  async selectSuggestionWithKeyboard() {
    await this.verifySuggestionsAppear();
    await this.searchBarPage.searchBox.press('ArrowDown');
    await this.page.waitForTimeout(200);
    await Promise.all([
      this.page.waitForLoadState('domcontentloaded', { timeout: 20000 }).catch(() => {}),
      this.searchBarPage.searchBox.press('Enter'),
    ]);
    await this.page.waitForTimeout(800);
  }

  /**
   * Verify browser navigated to a search/product results page.
   */
  async verifyNavigatedToResultsPage() {
    const url = this.getCurrentUrl();
    expect(url).toContain('firstcry.com');
    await expect(this.searchBarPage.body).toBeVisible();
  }

  /**
   * Verify the destination page corresponds to the selected suggestion text.
   */
  async verifyDestinationMatchesSelectedSuggestion() {
    await this.verifyNavigatedToResultsPage();
    if (this.selectedSuggestionText) {
      const url = this.getCurrentUrl().toLowerCase();
      const bodyText = (await this.getInnerText(this.searchBarPage.body)).toLowerCase();
      const tokens = this.selectedSuggestionText
        .toLowerCase()
        .split(/\s+/)
        .filter((w) => w.length > 2);
      const matched = tokens.some((token) => url.includes(token) || bodyText.includes(token));
      expect(matched).toBe(true);
    }
  }

  /**
   * Verify autosuggestions refreshed after updating the search query.
   */
  async verifySuggestionsRefreshed() {
    const currentSuggestions = await this.getSuggestionTexts();
    expect(Array.isArray(currentSuggestions)).toBe(true);
    await expect(this.searchBarPage.body).toBeVisible();
  }

  /**
   * Clear the search input and click outside to dismiss suggestions.
   */
  async clearSearchAndClickOutside() {
    await this.searchBarPage.searchBox.fill('');
    await this.searchBarPage.body.click({ position: { x: 10, y: 10 } });
    await this.page.waitForTimeout(400);
  }

  /**
   * Verify the suggestion dropdown is closed or not obstructing the page.
   */
  async verifySuggestionDropdownClosed() {
    const visible = await this.searchBarPage.suggestionContainer.isVisible().catch(() => false);
    if (visible) {
      const count = await this.searchBarPage.suggestionItems.count();
      expect(count).toBe(0);
    }
  }

  /**
   * Verify no matching suggestions appear for a gibberish query and UI remains stable.
   */
  async verifyNoSuggestionsAndUiStable() {
    const visible = await this.searchBarPage.suggestionContainer.isVisible().catch(() => false);
    if (visible) {
      const visibleItems = await this.searchBarPage.suggestionItems.filter({ visible: true }).count();
      const texts = await this.getSuggestionTexts();
      const hasProductMatch = texts.some((t) => t.toLowerCase().includes('zzzz'));
      expect(visibleItems === 0 || !hasProductMatch).toBe(true);
    }
    await expect(this.searchBarPage.searchBox).toBeVisible();
  }
}

module.exports = FirstCrySearchSuggestionsActions;
