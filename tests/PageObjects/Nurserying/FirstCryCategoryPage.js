/** Page locators shared by the nursery, bath, gear, health, moms, and boutique listings. */
class FirstCryCategoryPage {
  constructor(page, url) {
    this.page = page;
    this.url = url;
    this.searchBox = page.locator('#search_box');
    this.searchIcon = page.locator('.search-button').first();
    this.productCards = page.locator('.list_block');
    this.pageHeading = page.locator('h1').first();
    this.body = page.locator('body');
  }
}

module.exports = FirstCryCategoryPage;
