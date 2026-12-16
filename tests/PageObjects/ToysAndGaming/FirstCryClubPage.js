/**
 * Page Object containing FirstCry Club Membership plans, savings slider, coupon, carousel, and FAQ locators.
 */
class FirstCryClubPage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
    this.clubUrl = 'https://www.firstcry.com/club?ref2=menu_dd_catlanding';
    this.faqsUrl = 'https://www.firstcry.com/club/faqs';

    this.planPrices = page.locator('.planprice');
    this.benefitBlocks = page.locator('.whtU_get_block');
    this.brandOfferBlocks = page.locator('.brand_ben_block');

    this.savingsSlider = page.locator('#range');
    this.savingsThreeMonth = page.locator('#threeMnth');
    this.savingsSixMonth = page.locator('#sixMnth');
    this.savingsTwelveMonth = page.locator('#twlvMnth');

    this.couponInput = page.locator('#Coupon_code').first();
    this.couponApplyBtn = page.locator('.cpncode_aply_btn_block').first();
    this.couponBox = page.locator('.cpncode_aply_block .cpncode_block').first();
    this.couponError = page.locator('#cpnerror').first();

    this.carouselPrevArrow = page.locator('.clublanding_main_swiper .swiper-button-prev').first();

    this.threeMonthJoinBtn = page.locator('.three_month-joinNow-btn').first();
    this.sixMonthJoinBtn = page.locator('.six_month-joinNow-btn').first();
    this.twelveMonthJoinBtn = page.locator('.twelve_month-joinNow-btn').first();

    this.faqLink = page.locator('a[href*="/club/faqs"]').first();
    this.faqTopics = page.locator('.club-topics');
    this.activeFaqQuestions = page.locator('.help-topic-main-wrapper.active .faq-que');
  }
}

module.exports = FirstCryClubPage;
