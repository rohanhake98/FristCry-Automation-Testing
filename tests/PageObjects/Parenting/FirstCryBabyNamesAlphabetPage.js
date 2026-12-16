/**
 * Page Object containing FirstCry Baby Names by Alphabet locators and URLs.
 */
class FirstCryBabyNamesAlphabetPage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
    this.baseUrl = 'https://parenting.firstcry.com/baby-names';
    this.startingWithIndexUrl = `${this.baseUrl}/starting-with/`;
    this.invalidAlphabetUrl = `${this.baseUrl}/starting-with/12345/`;

    this.heading = page.locator('h1').first();
    this.nameLinks = page.locator('a[href*="/baby-names/meaning-of-"]');
  }

  /**
   * Build URL for a gender + starting letter alphabet page.
   * @param {string} gender
   * @param {string} letter
   * @returns {string}
   */
  alphabetUrl(gender, letter) {
    const cleanGender = String(gender || '').trim().toLowerCase();
    const cleanLetter = String(letter || '').trim().toLowerCase();
    if (cleanGender) {
      return `${this.baseUrl}/${cleanGender}/starting-with-${cleanLetter}/`;
    }
    return `${this.baseUrl}/starting-with/${cleanLetter}/`;
  }
}

module.exports = FirstCryBabyNamesAlphabetPage;
