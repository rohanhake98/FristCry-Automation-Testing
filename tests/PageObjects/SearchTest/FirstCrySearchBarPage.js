/**
 * Page Object containing FirstCry global search bar, search icon,
 * and autosuggestion dropdown locators.
 */
class FirstCrySearchBarPage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
    this.baseUrl = 'https://www.firstcry.com';

    this.searchBox = page.locator('#search_box');
    this.searchIcon = page.locator('.search-button').first();
    this.searchError = page.locator('#search-error');
    this.suggestionContainer = page
      .locator('#searchlist, #search_list, .srch-auto-suggest, ul.ui-autocomplete, .search-suggestions, #autosuggest')
      .first();
    this.suggestionItems = page.locator(
      '#searchlist li, #search_list li, .srch-auto-suggest li, ul.ui-autocomplete li, .search-suggestions li, #autosuggest li'
    );
    this.productCards = page.locator('#maindiv .list_block');
    this.body = page.locator('body');
  }
}

module.exports = FirstCrySearchBarPage;
