const { expect } = require('@playwright/test');
const BaseLibrary = require('../../BaseLibrary/BaseLibrary');
const FirstCryClubPage = require('../../PageObjects/ToysAndGaming/FirstCryClubPage');
const { readCsvRows } = require('../../../BDD/utils/dataReader');

/**
 * Page Actions for FirstCry Club Membership scenarios (TS_CLUB_01).
 */
class FirstCryClubActions extends BaseLibrary {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    super(page);
    this.clubPage = new FirstCryClubPage(page);
    this.savingsResults = [];
    this.clampedLow = '';
    this.clampedHigh = '';
    this.sliderMinAttr = '';
    this.sliderMaxAttr = '';
    this.prevArrowDisabled = false;
    this.planSkus = [];
    this.faqTopicCount = 0;
  }

  /**
   * Navigate to the FirstCry Club membership page and wait for plan prices.
   */
  async openClubPage() {
    const response = await this.navigateTo(this.clubPage.clubUrl);
    expect(response ? response.status() : null).toBe(200);
    await this.clubPage.planPrices.first().waitFor({ state: 'visible', timeout: 15000 });
    await this.page.waitForLoadState('load', { timeout: 15000 }).catch(() => {});
  }

  /**
   * Verify Club plan prices, 9 benefits, and 32 brand offers.
   * @param {string[]} expectedPrices
   * @param {number} expectedBenefitCount
   * @param {number} expectedBrandCount
   */
  async verifyStaticPlansAndBenefits(expectedPrices, expectedBenefitCount, expectedBrandCount) {
    const priceTexts = (await this.clubPage.planPrices.allInnerTexts()).map((t) =>
      t.replace(/[^\d]/g, '')
    );
    for (const expectedPrice of expectedPrices) {
      expect(priceTexts).toContain(expectedPrice);
    }
    expect(await this.clubPage.benefitBlocks.count()).toBe(expectedBenefitCount);
    expect(await this.clubPage.brandOfferBlocks.count()).toBe(expectedBrandCount);
  }

  /**
   * Set the Club savings slider to a spend amount and return numeric 3M/6M/12M savings.
   * @param {string|number} spendValue
   * @returns {Promise<{ spend: number, threeM: number, sixM: number, twelveM: number }>}
   */
  async setSavingsSliderAndRead(spendValue) {
    await this.clubPage.savingsSlider.scrollIntoViewIfNeeded();
    // Wait until FirstCry's initial scroll-triggered counter animation settles before manipulating slider
    if (!this._sliderAnimationSettled) {
      await expect
        .poll(
          async () => {
            const first = await this.getText(this.clubPage.savingsThreeMonth).catch(() => '');
            await this.page.waitForTimeout(300);
            const second = await this.getText(this.clubPage.savingsThreeMonth).catch(() => '');
            return first !== '' && first === second && Number(first.replace(/[^\d]/g, '')) >= 500;
          },
          { timeout: 10000 }
        )
        .toBe(true);
      this._sliderAnimationSettled = true;
    }
    await this.clubPage.savingsSlider.evaluate((el, val) => {
      el.value = String(val);
      if (typeof window.SetClubPrice === 'function') {
        window.SetClubPrice(el);
      } else {
        el.dispatchEvent(new Event('input', { bubbles: true }));
      }
    }, spendValue);
    await this.page.waitForTimeout(200);

    const threeM = parseFloat((await this.getText(this.clubPage.savingsThreeMonth)).replace(/[^\d.]/g, ''));
    const sixM = parseFloat((await this.getText(this.clubPage.savingsSixMonth)).replace(/[^\d.]/g, ''));
    const twelveM = parseFloat(
      (await this.getText(this.clubPage.savingsTwelveMonth)).replace(/[^\d.]/g, '')
    );
    return { spend: Number(spendValue), threeM, sixM, twelveM };
  }

  /**
   * Test the savings slider across all rows in the Club CSV fixture.
   * @param {string} [relativePath='BDD/TestData/ToysAndGaming/clubSavings.csv']
   */
  async testSavingsSliderFromCsv(relativePath = 'BDD/TestData/ToysAndGaming/clubSavings.csv') {
    const { rows } = readCsvRows(relativePath);
    this.savingsResults = [];
    for (const [monthlySpend, minExpected3M] of rows) {
      const readings = await this.setSavingsSliderAndRead(monthlySpend);
      this.savingsResults.push({
        ...readings,
        minExpected3M: parseFloat(minExpected3M),
      });
    }
  }

  /**
   * Assert 3M, 6M, and 12M savings scale accurately for every CSV row.
   */
  verifyCsvSavingsResults() {
    expect(this.savingsResults.length).toBeGreaterThan(0);
    for (const row of this.savingsResults) {
      expect(row.threeM, `Expected 3M savings >= ${row.minExpected3M} for spend ${row.spend}`).toBeGreaterThanOrEqual(
        row.minExpected3M
      );
      expect(row.sixM, `Expected 6M savings > 3M savings for spend ${row.spend}`).toBeGreaterThan(
        row.threeM
      );
      expect(row.twelveM, `Expected 12M savings > 6M savings for spend ${row.spend}`).toBeGreaterThan(
        row.sixM
      );
    }
  }

  /**
   * Click APPLY on the Club coupon box while the input is empty.
   */
  async clickApplyWithEmptyCoupon() {
    await this.clubPage.couponInput.scrollIntoViewIfNeeded();
    await this.clubPage.couponInput.fill('');
    await this.clubPage.couponApplyBtn.evaluate((el) => el.click());
    await this.clubPage.couponError.waitFor({ state: 'visible', timeout: 10000 });
  }

  /**
   * Assert inline coupon error text and ErrMsgBrdr border highlight class.
   * @param {string} expectedError
   */
  async verifyEmptyCouponError(expectedError) {
    expect(await this.getText(this.clubPage.couponError)).toContain(expectedError);
    const boxClass = await this.clubPage.couponBox.getAttribute('class');
    expect(boxClass || '').toContain('ErrMsgBrdr');
  }

  /**
   * Test slider clamping below min and above max, and inspect carousel prev control initial state.
   */
  async checkSliderLimitsAndCarouselPrev() {
    this.sliderMinAttr = (await this.clubPage.savingsSlider.getAttribute('min')) || '';
    this.sliderMaxAttr = (await this.clubPage.savingsSlider.getAttribute('max')) || '';

    this.clampedLow = await this.clubPage.savingsSlider.evaluate((el) => {
      el.value = '500';
      return el.value;
    });
    this.clampedHigh = await this.clubPage.savingsSlider.evaluate((el) => {
      el.value = '15000';
      return el.value;
    });

    const prevCls = (await this.clubPage.carouselPrevArrow.getAttribute('class')) || '';
    const ariaDisabled = await this.clubPage.carouselPrevArrow.getAttribute('aria-disabled');
    this.prevArrowDisabled =
      prevCls.includes('swiper-button-disabled') || ariaDisabled === 'true';
  }

  /**
   * Assert slider clamps within [expectedMin, expectedMax] and carousel prev arrow is disabled.
   * @param {string} expectedMin
   * @param {string} expectedMax
   */
  verifySliderClampAndPrevDisabled(expectedMin, expectedMax) {
    expect(this.sliderMinAttr).toBe(expectedMin);
    expect(this.sliderMaxAttr).toBe(expectedMax);
    expect(this.clampedLow).toBe(expectedMin);
    expect(this.clampedHigh).toBe(expectedMax);
    expect(this.prevArrowDisabled).toBe(true);
  }

  /**
   * Extract 3M, 6M, and 12M plan SKUs and navigate to the Club FAQs page.
   */
  async inspectPlanSkusAndOpenFaqs() {
    const buttons = [
      this.clubPage.threeMonthJoinBtn,
      this.clubPage.sixMonthJoinBtn,
      this.clubPage.twelveMonthJoinBtn,
    ];
    this.planSkus = [];
    for (const btn of buttons) {
      const onclick = (await btn.getAttribute('onclick')) || '';
      const match = onclick.match(/ExpressCheckout\('(\d+)'/);
      if (match) {
        this.planSkus.push(match[1]);
      }
    }

    const popupPromise = this.page.context().waitForEvent('page', { timeout: 5000 }).catch(() => null);
    await this.clubPage.faqLink.scrollIntoViewIfNeeded();
    await this.clubPage.faqLink.evaluate((el) => el.click());
    const newPage = await popupPromise;
    const targetPage = newPage || this.page;
    await targetPage.waitForLoadState('domcontentloaded', { timeout: 30000 });
    if (!targetPage.url().includes('/club/faqs')) {
      await targetPage.goto(this.clubPage.faqsUrl, { waitUntil: 'domcontentloaded', timeout: 30000 });
    }

    const topicsLocator = targetPage.locator('.club-topics');
    await topicsLocator.first().waitFor({ state: 'visible', timeout: 15000 });
    this.faqTopicCount = await topicsLocator.count();
    await topicsLocator.nth(1).click();
    await expect(targetPage.locator('.help-topic-main-wrapper.active .faq-que').first()).toBeVisible({
      timeout: 10000,
    });
  }

  /**
   * Assert all 3 plan SKUs are distinct and Club FAQs loaded with at least 7 topics.
   * @param {number} [minTopics=7]
   */
  verifyDistinctSkusAndFaqTopics(minTopics = 7) {
    expect(this.planSkus.length).toBe(3);
    expect(new Set(this.planSkus).size).toBe(3);
    expect(this.faqTopicCount).toBeGreaterThanOrEqual(minTopics);
  }
}

module.exports = FirstCryClubActions;
