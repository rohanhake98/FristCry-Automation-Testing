/**
 * Page Object containing FirstCry Baby Names Finder locators and URLs.
 */
class FirstCryBabyNamesFinderPage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
    this.baseUrl = 'https://parenting.firstcry.com/baby-names';
    this.rashiUrl = 'https://parenting.firstcry.com/baby-names/rashi/';

    this.heading = page.locator('h1').first();
    this.nameLinks = page.locator('a[href*="/baby-names/meaning-of-"]');
  }

  /**
   * Build URL for a gender category page.
   * @param {string} gender
   * @returns {string}
   */
  genderCategoryUrl(gender) {
    return `${this.baseUrl}/${String(gender).trim().toLowerCase()}/`;
  }

  /**
   * Build URL for a religion category page.
   * @param {string} religion
   * @returns {string}
   */
  religionCategoryUrl(religion) {
    const slugMap = {
      christianity: 'christian',
      christian: 'christian',
      hindu: 'hindu',
      muslim: 'muslim',
      sikh: 'sikh',
    };
    const key = String(religion).trim().toLowerCase();
    const slug = slugMap[key] || key;
    return `${this.baseUrl}/religion/${slug}/`;
  }
}

module.exports = FirstCryBabyNamesFinderPage;
