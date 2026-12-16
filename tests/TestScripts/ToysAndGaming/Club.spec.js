const { test } = require('@playwright/test');
const FirstCryClubActions = require('../../PageActions/ToysAndGaming/FirstCryClubActions');

test.describe('TS_CLUB_01 - FirstCry Club Membership POM Suite', () => {
  test.setTimeout(120000);
  test.use({
    userAgent:
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  });

  test('Verify Club plan prices (259, 511, 942), 9 benefits and 32 brand offers', async ({
    page,
  }) => {
    const club = new FirstCryClubActions(page);
    await club.openClubPage();
    await club.verifyStaticPlansAndBenefits(['259', '511', '942'], 9, 32);
  });

  test('Verify Club savings slider updates 3M, 6M and 12M savings across CSV spend values', async ({
    page,
  }) => {
    const club = new FirstCryClubActions(page);
    await club.openClubPage();
    await club.testSavingsSliderFromCsv('BDD/TestData/ToysAndGaming/clubSavings.csv');
    club.verifyCsvSavingsResults();
  });

  test('Verify clicking APPLY with empty coupon input triggers inline error', async ({ page }) => {
    const club = new FirstCryClubActions(page);
    await club.openClubPage();
    await club.clickApplyWithEmptyCoupon();
    await club.verifyEmptyCouponError('Apply Coupon code');
  });

  test('Verify savings slider clamps to [1000, 9000] and carousel prev arrow is disabled initially', async ({
    page,
  }) => {
    const club = new FirstCryClubActions(page);
    await club.openClubPage();
    await club.checkSliderLimitsAndCarouselPrev();
    club.verifySliderClampAndPrevDisabled('1000', '9000');
  });

  test('Verify 3M, 6M and 12M plan SKUs and Club FAQs accordion navigation', async ({ page }) => {
    const club = new FirstCryClubActions(page);
    await club.openClubPage();
    await club.inspectPlanSkusAndOpenFaqs();
    club.verifyDistinctSkusAndFaqTopics(7);
  });
});
