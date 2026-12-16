const path = require('path');
const ExcelJS = require('exceljs');

/**
 * Generates tests/TestData/firstCryTestData.xlsx for Data-Driven Testing (Excel).
 * Run with: npm run generate:testdata
 */
async function createExcelTestData() {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'Shravani FirstCry Automation';

  // Sheet 1: GuestNavigationRoutes (for TC_GIRL_04_06 Data-Driven Testing via Excel)
  const navSheet = workbook.addWorksheet('GuestRoutes');
  navSheet.columns = [
    { header: 'TestCaseID', key: 'TestCaseID', width: 18 },
    { header: 'Module', key: 'Module', width: 22 },
    { header: 'URL', key: 'URL', width: 95 },
    { header: 'ExpectedStatus', key: 'ExpectedStatus', width: 16 },
    { header: 'ExpectedTitleContains', key: 'ExpectedTitleContains', width: 24 },
    { header: 'TestType', key: 'TestType', width: 18 }
  ];

  navSheet.addRows([
    {
      TestCaseID: 'TC_GIRL_04_06_XL_01',
      Module: 'Girl Fashion',
      URL: 'https://www.firstcry.com/clothes-and-shoes/6/0/0?gender=girl,unisex&sort=bestseller&ref2=menu_dd_catlanding',
      ExpectedStatus: 200,
      ExpectedTitleContains: 'Clothes',
      TestType: 'Data-Driven (Excel)'
    },
    {
      TestCaseID: 'TC_GIRL_04_06_XL_02',
      Module: 'Boy Fashion',
      URL: 'https://www.firstcry.com/clothes-and-shoes/6/0/0?gender=boy,unisex&sort=bestseller&ref2=menu_dd_catlanding',
      ExpectedStatus: 200,
      ExpectedTitleContains: 'Clothes',
      TestType: 'Data-Driven (Excel)'
    },
    {
      TestCaseID: 'TC_GIRL_04_06_XL_03',
      Module: 'FirstCry Home',
      URL: 'https://www.firstcry.com/',
      ExpectedStatus: 200,
      ExpectedTitleContains: 'FirstCry',
      TestType: 'Data-Driven (Excel)'
    }
  ]);

  // Sheet 2: SearchTestCases (Positive, Negative, Boundary)
  const searchSheet = workbook.addWorksheet('SearchTests');
  searchSheet.columns = [
    { header: 'TestCaseID', key: 'TestCaseID', width: 18 },
    { header: 'TestType', key: 'TestType', width: 15 },
    { header: 'SearchKeyword', key: 'SearchKeyword', width: 30 },
    { header: 'ExpectedBehavior', key: 'ExpectedBehavior', width: 35 },
    { header: 'DefectID', key: 'DefectID', width: 15 }
  ];

  searchSheet.addRows([
    {
      TestCaseID: 'TC_GIRL_04_02',
      TestType: 'Negative',
      SearchKeyword: 'zzqv_no_product_7291',
      ExpectedBehavior: 'NoResultsMessageOrGracefulHandling',
      DefectID: 'DF_SEARCH_01'
    },
    {
      TestCaseID: 'TC_GIRL_04_03',
      TestType: 'Boundary',
      SearchKeyword: '',
      ExpectedBehavior: 'IgnoreEmptySearchAndKeepUrlUnchanged',
      DefectID: 'N/A'
    },
    {
      TestCaseID: 'TC_GIRL_04_SEARCH_POS',
      TestType: 'Positive',
      SearchKeyword: 'girl frock',
      ExpectedBehavior: 'DisplayRelevantSearchResults',
      DefectID: 'N/A'
    }
  ]);

  const outputPath = path.join(__dirname, 'firstCryTestData.xlsx');
  await workbook.xlsx.writeFile(outputPath);
  console.log(`Excel test data created at: ${outputPath}`);
}

createExcelTestData().catch((err) => {
  console.error('Failed to generate Excel test data:', err);
  process.exit(1);
});
