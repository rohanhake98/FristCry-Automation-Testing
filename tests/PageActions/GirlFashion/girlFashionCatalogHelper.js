const { expect } = require('@playwright/test');

/**
 * Build a regex-safe locator for a FirstCry sidebar filter checkbox link
 * (handles both `aria-label="Sort by ..."` and `.filter_cns li a` / `[id^="flt"] li a`).
 * @param {import('@playwright/test').Page} page
 * @param {string} label
 * @returns {import('@playwright/test').Locator}
 */
function locateSidebarFilterLink(page, label) {
  const escaped = String(label || '').trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const textPattern = new RegExp(`^\\s*${escaped}(?:\\s*\\(|\\s*$)`, 'i');
  return page
    .locator(`a[aria-label^="Sort by ${label} ("], [id^="flt"] li a, .filter_cns li a, .clothes a`)
    .filter({ hasText: textPattern })
    .first();
}

/**
 * Check whether a sidebar filter link is selected (`.sprt_sel` sprite or active class).
 * @param {import('@playwright/test').Locator} linkLocator
 * @returns {Promise<boolean>}
 */
async function isSidebarFilterChecked(linkLocator) {
  return linkLocator
    .evaluate((el) => {
      const li = el.closest('li');
      const input = li ? li.querySelector('input[type="checkbox"]') : null;
      return Boolean(
        el.querySelector('.sprt_sel') ||
          (input && input.checked) ||
          el.classList.contains('active') ||
          (li && li.classList.contains('active')) ||
          el.getAttribute('aria-checked') === 'true'
      );
    })
    .catch(() => false);
}

/**
 * Wait for the FirstCry product listing grid count to stabilize after AJAX filtering or sorting.
 * @param {import('@playwright/test').Locator} productCards
 */
async function waitForCatalogGridSettle(productCards) {
  let previous = -1;
  for (let i = 0; i < 8; i++) {
    await productCards.page().waitForTimeout(300);
    const current = await productCards.count();
    if (current === previous && current > 0) {
      return;
    }
    previous = current;
  }
}

/**
 * Click a sidebar filter checkbox or link and wait for filter API/URL hash update.
 * @param {import('@playwright/test').Page} page
 * @param {import('@playwright/test').Locator} targetLocator
 * @param {import('@playwright/test').Locator} productCards
 */
async function clickFilterAndSettle(page, targetLocator, productCards) {
  await targetLocator.waitFor({ state: 'attached', timeout: 15000 });
  const prevUrl = page.url();
  const filterApiPromise = page
    .waitForResponse(
      (res) =>
        res.url().includes('GetSearchResultProductsFilters') ||
        res.url().includes('SearchResult.svc'),
      { timeout: 8000 }
    )
    .catch(() => null);

  await targetLocator.evaluate((el) => el.click());
  const response = await filterApiPromise;
  if (response) {
    await response.finished().catch(() => {});
  }
  await expect
    .poll(() => page.url() !== prevUrl, { timeout: 4000 })
    .toBeTruthy()
    .catch(() => {});
  await waitForCatalogGridSettle(productCards);
}

/**
 * Read numeric item count from the catalog header (`span.topr`), returning null if unavailable.
 * @param {import('@playwright/test').Locator} headerItemCount
 * @returns {Promise<number | null>}
 */
async function readHeaderItemCount(headerItemCount) {
  if ((await headerItemCount.count()) === 0) {
    return null;
  }
  const txt = (await headerItemCount.first().textContent().catch(() => '')) || '';
  const match = txt.match(/(\d[\d,]*)/);
  return match ? parseInt(match[1].replace(/,/g, ''), 10) : null;
}

/**
 * Read active filter chip texts from the top filter bar.
 * @param {import('@playwright/test').Locator} activeFilterChips
 * @returns {Promise<string[]>}
 */
async function readActiveFilterChips(activeFilterChips) {
  const count = await activeFilterChips.count();
  const chips = [];
  for (let i = 0; i < count; i++) {
    const text = (await activeFilterChips.nth(i).innerText().catch(() => '')).trim();
    if (text) {
      chips.push(text.replace(/\s+/g, ' '));
    }
  }
  return chips;
}

module.exports = {
  locateSidebarFilterLink,
  isSidebarFilterChecked,
  waitForCatalogGridSettle,
  clickFilterAndSettle,
  readHeaderItemCount,
  readActiveFilterChips,
};
