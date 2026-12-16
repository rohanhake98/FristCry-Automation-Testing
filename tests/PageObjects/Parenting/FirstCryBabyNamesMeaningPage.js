/**
 * Page Object containing FirstCry Baby Names Meaning & Theme locators and URLs.
 */
class FirstCryBabyNamesMeaningPage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
    this.baseUrl = 'https://parenting.firstcry.com/baby-names';
    this.themeUrl = `${this.baseUrl}/theme/`;

    this.heading = page.locator('h1').first();
    this.nameLinks = page.locator('a[href*="/baby-names/meaning-of-"]');
  }

  /**
   * Build URL for a meaning theme page.
   * @param {string} meaning
   * @returns {string}
   */
  meaningUrl(meaning) {
    const slug = encodeURIComponent(String(meaning || '').trim().toLowerCase());
    return `${this.baseUrl}/theme/meaning-${slug}/`;
  }
}

module.exports = FirstCryBabyNamesMeaningPage;
