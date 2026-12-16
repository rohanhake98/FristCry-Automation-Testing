const { Given, When, Then } = require('@cucumber/cucumber');
const FirstCryGiftCertificateActions = require('../../../tests/PageActions/ToysAndGaming/FirstCryGiftCertificateActions');

/**
 * Return the scenario-scoped FirstCryGiftCertificateActions instance.
 * @param {object} world
 * @returns {FirstCryGiftCertificateActions}
 */
function getGiftActions(world) {
  if (!world.giftActions) {
    world.giftActions = new FirstCryGiftCertificateActions(world.page);
  }
  return world.giftActions;
}

Given('guest opens FirstCry Gift Certificates page', async function () {
  await getGiftActions(this).openGiftCertificatesPage();
});

When('guest inspects Gift Certificates static tabs, presets and theme cards', async function () {
  await getGiftActions(this).giftPage.tabs.first().waitFor({ state: 'visible', timeout: 15000 });
});

Then(
  'Gift page displays {int} tabs, {int} presets and {int} initial cards per theme category',
  async function (tabCount, presetCount, cardCount) {
    await getGiftActions(this).verifyStaticTabsPresetsAndThemes(tabCount, presetCount, cardCount);
  }
);

Then('Gift custom amounts match Excel details:', async function (dataTable) {
  const specs = dataTable.hashes().map((r) => ({
    excelFile: r.excelFile,
    sheetName: r.sheetName,
    tcId: r.tcId,
    amountCol: r.amountCol,
    validCol: r.validCol,
    errCol: r.errCol,
  }));
  await getGiftActions(this).verifyCustomAmountsFromExcelTable(specs);
});

When('guest types non-numeric characters {string} into custom amount field', async function (badInput) {
  await getGiftActions(this).testCustomAmountInput(badInput, { useKeypress: true });
});

Then('Gift custom amount input remains empty', function () {
  getGiftActions(this).verifyCustomAmountRemainsEmpty();
});

When(
  'guest tests boundary custom amount {string} on Gift Certificates page',
  async function (amount) {
    await getGiftActions(this).testCustomAmountInput(amount, { useKeypress: true });
  }
);

Then(
  'Gift amount outcome is {string} with length <= {int} and error {string}',
  function (outcome, maxLen, expectedError) {
    getGiftActions(this).verifyBoundaryAmountOutcome(outcome, maxLen, expectedError);
  }
);

When(
  'guest expands VIEW ALL themes, selects ₹1000 preset and clicks Gifted To Me tab',
  async function () {
    await getGiftActions(this).expandThemesSelectPresetAndClickGiftedToMe();
  }
);

Then(
  'Occasion and Festival expand to {int} cards and guest redirects to login with {string}',
  function (expandedCount, queryFragment) {
    getGiftActions(this).verifyThemesExpandedAndGuestRedirect(expandedCount, queryFragment);
  }
);

Then('Gift custom amounts match Excel cell references:', async function (dataTable) {
  const specs = dataTable.hashes().map((r) => ({
    excelFile: r.excelFile,
    sheetName: r.sheetName,
    amountCell: r.amountCell,
    validCell: r.validCell,
    errorCell: r.errorCell,
  }));
  await getGiftActions(this).verifyCustomAmountsFromExcelCellRefs(specs);
});
