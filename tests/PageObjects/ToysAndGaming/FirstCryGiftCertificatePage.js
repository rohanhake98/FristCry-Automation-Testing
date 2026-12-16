/**
 * Page Object containing FirstCry Gift Certificates tabs, preset denominations, custom amount, and theme locators.
 */
class FirstCryGiftCertificatePage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
    this.giftUrl = 'https://www.firstcry.com/firstcry_gift_certificate';

    this.tabs = page.locator('.gcl_navbar li');
    this.giftedToMeTab = page.locator('.gcl_navbar li.gifttome').first();
    this.presetLabels = page.locator('.shopby_price_scroll label:not(.othr_prc)');
    this.preset1000 = page.locator('.shopby_price_scroll label.val_1000').first();

    this.customAmountInput = page.locator('#other');
    this.customAmountError = page.locator('.shopby_price_section .oerr').first();

    this.occasionCards = page.locator('.shopby_img_block_1 .shopby_img');
    this.festivalCards = page.locator('.shopby_img_block_2 .shopby_img');
    this.achievementCards = page.locator('.shopby_img_block_3 .shopby_img');

    this.occasionViewAllBtn = page.locator('.gcl_view_all_btn_block_1').first();
    this.festivalViewAllBtn = page.locator('.gcl_view_all_btn_block_2').first();
  }
}

module.exports = FirstCryGiftCertificatePage;
