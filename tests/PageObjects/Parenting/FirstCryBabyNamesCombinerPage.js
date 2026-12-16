/**
 * Page Object containing FirstCry Baby Name Combiner locators and URLs.
 */
class FirstCryBabyNamesCombinerPage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
    this.combinerUrl = 'https://parenting.firstcry.com/baby-names/combiner-generator/';

    this.parent1Input = page.locator('#parent1');
    this.parent2Input = page.locator('#parent2');
    this.generateNamesBtn = page.locator('.find_names.askB_1').first();
    this.validationError = page.locator('.file_upload_err').first();

    this.genderFilterTrigger = page.locator('.gender_filter').first();
    this.filterOverlay = page.locator('.filter-overlay-combiner').first();
    this.applyFilterBtn = page.locator('.bnc_apply_filter').first();
    this.closeFilterBtn = page.locator('.filter-overlay-combiner [data-icon-font="C"]').first();

    this.nameLinks = page.locator('a[href*="/baby-names/meaning-of-"]');
    this.heading = page.locator('#skipToH1, h1').first();
  }

  /**
   * Locator for a gender option inside the combiner filter overlay.
   * @param {string} genderLabel
   * @returns {import('@playwright/test').Locator}
   */
  genderOption(genderLabel) {
    return this.filterOverlay.locator('label, li, span').filter({ hasText: new RegExp(`^\\s*${genderLabel}\\s*$`, 'i') }).first();
  }
}

module.exports = FirstCryBabyNamesCombinerPage;
