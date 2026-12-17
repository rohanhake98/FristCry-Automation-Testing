const { test } = require('@playwright/test');
const FirstCrySearchBarActions = require('../../PageActions/SearchTest/FirstCrySearchBarActions');
const FirstCrySearchSuggestionsActions = require('../../PageActions/SearchTest/FirstCrySearchSuggestionsActions');

test.describe('TS_Search_03 - FirstCry Search Suggestions and Navigation Suite', () => {
  test.setTimeout(120000);
  test.use({
    userAgent:
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  });

  test('TC_SRCH_021 Suggestions appear while typing a partial keyword', async ({ page }) => {
    const bar = new FirstCrySearchBarActions(page);
    const suggestions = new FirstCrySearchSuggestionsActions(page);
    await bar.openFirstCryHome();
    await suggestions.typePartialKeyword('baby di');
    await suggestions.verifySuggestionsAppear();
  });

  test('TC_SRCH_022 Suggestions relate to the typed keyword', async ({ page }) => {
    const bar = new FirstCrySearchBarActions(page);
    const suggestions = new FirstCrySearchSuggestionsActions(page);
    await bar.openFirstCryHome();
    await suggestions.typePartialKeyword('diaper');
    await suggestions.verifySuggestionsRelevantTo('diaper');
  });

  test('TC_SRCH_023 A suggestion can be selected by mouse', async ({ page }) => {
    const bar = new FirstCrySearchBarActions(page);
    const suggestions = new FirstCrySearchSuggestionsActions(page);
    await bar.openFirstCryHome();
    await suggestions.typePartialKeyword('baby');
    await suggestions.clickFirstSuggestion();
    await suggestions.verifyNavigatedToResultsPage();
  });

  test('TC_SRCH_024 A suggestion can be selected by keyboard', async ({ page }) => {
    const bar = new FirstCrySearchBarActions(page);
    const suggestions = new FirstCrySearchSuggestionsActions(page);
    await bar.openFirstCryHome();
    await suggestions.typePartialKeyword('baby');
    await suggestions.selectSuggestionWithKeyboard();
    await suggestions.verifyNavigatedToResultsPage();
  });

  test('TC_SRCH_025 Enter submits the typed search without selecting a suggestion', async ({ page }) => {
    const bar = new FirstCrySearchBarActions(page);
    await bar.openFirstCryHome();
    await bar.searchWithEnter('stroller');
    await bar.verifyValidSearchResultsDisplayed();
  });

  test('TC_SRCH_026 Search icon submits the typed search', async ({ page }) => {
    const bar = new FirstCrySearchBarActions(page);
    await bar.openFirstCryHome();
    await bar.searchWithIcon('feeding bottle');
    await bar.verifyValidSearchResultsDisplayed();
  });

  test('TC_SRCH_027 Suggestions update when query changes', async ({ page }) => {
    const bar = new FirstCrySearchBarActions(page);
    const suggestions = new FirstCrySearchSuggestionsActions(page);
    await bar.openFirstCryHome();
    await suggestions.typePartialKeyword('baby');
    await suggestions.appendToSearchBar(' clothes');
    await suggestions.verifySuggestionsRefreshed();
  });

  test('TC_SRCH_028 Suggestions close when input is cleared or focus moves away', async ({ page }) => {
    const bar = new FirstCrySearchBarActions(page);
    const suggestions = new FirstCrySearchSuggestionsActions(page);
    await bar.openFirstCryHome();
    await suggestions.typePartialKeyword('baby');
    await suggestions.clearSearchAndClickOutside();
    await suggestions.verifySuggestionDropdownClosed();
  });

  test('TC_SRCH_029 No-match suggestion behavior is handled gracefully', async ({ page }) => {
    const bar = new FirstCrySearchBarActions(page);
    const suggestions = new FirstCrySearchSuggestionsActions(page);
    await bar.openFirstCryHome();
    await suggestions.typePartialKeyword('qzxv-no-match-987');
    await suggestions.verifyNoSuggestionsAndUiStable();
  });

  test('TC_SRCH_030 Selected suggestion opens the correct result context', async ({ page }) => {
    const bar = new FirstCrySearchBarActions(page);
    const suggestions = new FirstCrySearchSuggestionsActions(page);
    await bar.openFirstCryHome();
    await suggestions.typePartialKeyword('diaper');
    await suggestions.clickFirstSuggestion();
    await suggestions.verifyDestinationMatchesSelectedSuggestion();
  });
});
