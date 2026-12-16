const { Given, When, Then } = require('@cucumber/cucumber');
const FirstCryClubActions = require('../../../tests/PageActions/ToysAndGaming/FirstCryClubActions');

/**
 * Return the scenario-scoped FirstCryClubActions instance.
 * @param {object} world
 * @returns {FirstCryClubActions}
 */
function getClubActions(world) {
  if (!world.clubActions) {
    world.clubActions = new FirstCryClubActions(world.page);
  }
  return world.clubActions;
}

Given('guest opens FirstCry Club membership page', async function () {
  await getClubActions(this).openClubPage();
});

When('guest inspects FirstCry Club static plans and benefits', async function () {
  await getClubActions(this).clubPage.planPrices.first().waitFor({ state: 'visible', timeout: 15000 });
});

Then(
  'Club page displays plan prices {string}, {string}, {string} with {int} benefits and {int} brand offers',
  async function (p1, p2, p3, benefitCount, brandCount) {
    await getClubActions(this).verifyStaticPlansAndBenefits([p1, p2, p3], benefitCount, brandCount);
  }
);

When('guest tests Club savings slider across all rows in Club CSV fixture', async function () {
  await getClubActions(this).testSavingsSliderFromCsv('BDD/TestData/ToysAndGaming/clubSavings.csv');
});

Then('Club savings outputs match expected 3M, 6M and 12M values for every CSV row', function () {
  getClubActions(this).verifyCsvSavingsResults();
});

When('guest clicks APPLY on Club coupon box with empty input', async function () {
  await getClubActions(this).clickApplyWithEmptyCoupon();
});

Then(
  'Club coupon box shows {string} error with border highlight',
  async function (expectedError) {
    await getClubActions(this).verifyEmptyCouponError(expectedError);
  }
);

When('guest checks Club savings slider limits and carousel prev control', async function () {
  await getClubActions(this).checkSliderLimitsAndCarouselPrev();
});

Then(
  'Club slider clamps between {string} and {string} and carousel prev arrow is disabled',
  function (minVal, maxVal) {
    getClubActions(this).verifySliderClampAndPrevDisabled(minVal, maxVal);
  }
);

When('guest inspects all 3 Club plan SKUs and opens Club FAQs', async function () {
  await getClubActions(this).inspectPlanSkusAndOpenFaqs();
});

Then('Club plan SKUs are distinct and Club FAQs accordion loads with 7+ topics', function () {
  getClubActions(this).verifyDistinctSkusAndFaqTopics(7);
});
