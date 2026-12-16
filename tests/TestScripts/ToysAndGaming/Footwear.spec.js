const { test } = require('@playwright/test');
const FirstCryFootwearActions = require('../../PageActions/ToysAndGaming/FirstCryFootwearActions');

test.describe('TS_FOOTWEAR_01 - FirstCry Footwear Category POM Suite', () => {
  test.setTimeout(120000);
  test.use({
    userAgent:
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  });

  test('Verify Footwear heading, active Footwear chip, pincode input and sort combobox', async ({
    page,
  }) => {
    const footwear = new FirstCryFootwearActions(page);
    await footwear.openFootwearPage();
    await footwear.verifyHeadingAndActiveChip('Clothes & Shoes', 'Footwear');
    await footwear.verifyPincodeAndSortVisible();
  });

  test('Verify delivery pincode serviceability across Mumbai, Bengaluru and Pune from CSV', async ({
    page,
  }) => {
    const footwear = new FirstCryFootwearActions(page);
    await footwear.openFootwearPage();
    await footwear.checkPincodesFromCsv('BDD/TestData/ToysAndGaming/footwearPincodes.csv');
    footwear.verifyCsvPincodeBanners();
  });

  test('Verify all-zero and empty pincodes trigger inline error on Footwear page', async ({
    page,
  }) => {
    const footwear = new FirstCryFootwearActions(page);
    await footwear.openFootwearPage();
    await footwear.submitInvalidPincodes([
      { pincode: '000000', expectedError: 'Please Enter Valid Pincode' },
      { pincode: '<empty>', expectedError: 'Please Enter Valid Pincode' },
    ]);
    footwear.verifyInvalidPincodeErrors();
  });

  const boundaryPincodes = [
    { pincode: '40000', outcome: 'rejected', expectedText: 'Please Enter Valid Pincode' },
    { pincode: '400001', outcome: 'accepted', expectedText: 'DELIVER TO PINCODE 400001' },
    { pincode: '4000012', outcome: 'rejected', expectedText: 'Please Enter Valid Pincode' },
  ];

  for (const row of boundaryPincodes) {
    test(`Verify boundary pincode ${row.pincode} (${row.outcome}) on Footwear page`, async ({
      page,
    }) => {
      const footwear = new FirstCryFootwearActions(page);
      await footwear.openFootwearPage();
      await footwear.submitBoundaryPincode(row.pincode);
      footwear.verifyBoundaryPincodeOutcome(row.outcome, row.expectedText);
    });
  }

  test('Filter Footwear by Pine Kids and sort by Discount', async ({ page }) => {
    const footwear = new FirstCryFootwearActions(page);
    await footwear.openFootwearPage();
    await footwear.filterByBrandAndSort('Pine Kids', 'Discount');
    footwear.verifyBrandAndSortHash('brand@', 'sort=HighestDiscount');
  });
});
