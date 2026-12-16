const { test } = require('@playwright/test');
const FirstCryGiftCertificateActions = require('../../PageActions/ToysAndGaming/FirstCryGiftCertificateActions');

test.describe('TS_GIFT_01 - FirstCry Gift Certificates POM Suite', () => {
  test.setTimeout(120000);
  test.use({
    userAgent:
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  });

  test('Verify Gift Certificates page displays 3 tabs, 16 presets and 3 theme groups', async ({
    page,
  }) => {
    const gift = new FirstCryGiftCertificateActions(page);
    await gift.openGiftCertificatesPage();
    await gift.verifyStaticTabsPresetsAndThemes(3, 16, 3);
  });

  test('Verify custom amount validation from Excel by TC_ID and column table', async ({ page }) => {
    const gift = new FirstCryGiftCertificateActions(page);
    await gift.openGiftCertificatesPage();
    await gift.verifyCustomAmountsFromExcelTable([
      {
        excelFile: 'firstcryTestData.xlsx',
        sheetName: 'GiftAmounts',
        tcId: 'TC_04_01',
        amountCol: 'amount',
        validCol: 'expectedValid',
        errCol: 'expectedError',
      },
      {
        excelFile: 'firstcryTestData.xlsx',
        sheetName: 'GiftAmounts',
        tcId: 'TC_04_02',
        amountCol: 'amount',
        validCol: 'expectedValid',
        errCol: 'expectedError',
      },
      {
        excelFile: 'firstcryTestData.xlsx',
        sheetName: 'GiftAmounts',
        tcId: 'TC_04_03',
        amountCol: 'amount',
        validCol: 'expectedValid',
        errCol: 'expectedError',
      },
      {
        excelFile: 'firstcryTestData.xlsx',
        sheetName: 'GiftAmounts',
        tcId: 'TC_04_04',
        amountCol: 'amount',
        validCol: 'expectedValid',
        errCol: 'expectedError',
      },
      {
        excelFile: 'firstcryTestData.xlsx',
        sheetName: 'GiftAmounts',
        tcId: 'TC_04_05',
        amountCol: 'amount',
        validCol: 'expectedValid',
        errCol: 'expectedError',
      },
      {
        excelFile: 'firstcryTestData.xlsx',
        sheetName: 'GiftAmounts',
        tcId: 'TC_04_06',
        amountCol: 'amount',
        validCol: 'expectedValid',
        errCol: 'expectedError',
      },
      {
        excelFile: 'firstcryTestData.xlsx',
        sheetName: 'GiftAmounts',
        tcId: 'TC_04_07',
        amountCol: 'amount',
        validCol: 'expectedValid',
        errCol: 'expectedError',
      },
    ]);
  });

  for (const badInput of ['abc', '@#$']) {
    test(`Verify non-numeric characters "${badInput}" are blocked in Gift custom amount field`, async ({
      page,
    }) => {
      const gift = new FirstCryGiftCertificateActions(page);
      await gift.openGiftCertificatesPage();
      await gift.testCustomAmountInput(badInput, { useKeypress: true });
      gift.verifyCustomAmountRemainsEmpty();
    });
  }

  const boundaryAmounts = [
    { amount: '99', outcome: 'invalid', expectedError: 'The Minimum amount is ₹100' },
    { amount: '100', outcome: 'valid', expectedError: '' },
    { amount: '15000', outcome: 'valid', expectedError: '' },
    { amount: '15001', outcome: 'invalid', expectedError: 'The Maximum amount limit is ₹15000' },
    { amount: '123456', outcome: 'valid', expectedError: '' },
  ];

  for (const row of boundaryAmounts) {
    test(`Verify boundary custom amount "${row.amount}" (${row.outcome}) on Gift Certificates page`, async ({
      page,
    }) => {
      const gift = new FirstCryGiftCertificateActions(page);
      await gift.openGiftCertificatesPage();
      await gift.testCustomAmountInput(row.amount, { useKeypress: true });
      gift.verifyBoundaryAmountOutcome(row.outcome, 5, row.expectedError);
    });
  }

  test('Expand Occasion and Festival themes, select ₹1000 preset and verify guest gate', async ({
    page,
  }) => {
    const gift = new FirstCryGiftCertificateActions(page);
    await gift.openGiftCertificatesPage();
    await gift.expandThemesSelectPresetAndClickGiftedToMe();
    gift.verifyThemesExpandedAndGuestRedirect(6, 'gifttome=1');
  });

  test('Verify Gift custom amount from Excel using file name, sheet name and cell references', async ({
    page,
  }) => {
    const gift = new FirstCryGiftCertificateActions(page);
    await gift.openGiftCertificatesPage();
    await gift.verifyCustomAmountsFromExcelCellRefs([
      {
        excelFile: 'secondTestData.xlsx',
        sheetName: 'GiftData',
        amountCell: 'A2',
        validCell: 'B2',
        errorCell: 'C2',
      },
      {
        excelFile: 'secondTestData.xlsx',
        sheetName: 'GiftData',
        amountCell: 'A4',
        validCell: 'B4',
        errorCell: 'C4',
      },
    ]);
  });
});
