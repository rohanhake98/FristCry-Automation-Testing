const { Given, When, Then } = require('@cucumber/cucumber');
const FirstCryCategoryActions = require('../../../tests/PageActions/Nurserying/FirstCryCategoryActions');
const { readJsonFile } = require('../../utils/dataReader');

function getCategoryActions(world, category) {
  const key = category.toLowerCase();
  const categories = readJsonFile('BDD/TestData/Nurserying/categoriesData.json');
  const config = categories[key];
  if (!config || !config.url) throw new Error(`No category URL configured for "${category}"`);
  const worldKey = `nurserying_${key}Actions`;
  if (!world[worldKey]) {
    world[worldKey] = new FirstCryCategoryActions(world.page, config.name, config.url);
  }
  return world[worldKey];
}

Given('the user opens the {string} category page', async function (category) {
  this.nurseryingCategory = category;
  await getCategoryActions(this, category).open();
});

When('the user searches {string} in the category', async function (keyword) {
  await getCategoryActions(this, this.nurseryingCategory).search(keyword);
});

Then('the category page should display products', async function () {
  await getCategoryActions(this, this.nurseryingCategory).verifyListing();
});

Then('category search results should be displayed', async function () {
  await getCategoryActions(this, this.nurseryingCategory).verifySearchResults();
});

Then('the category search box should remain usable', async function () {
  await getCategoryActions(this, this.nurseryingCategory).verifySearchBoxUsable();
});

Then('the category page should stay free of a crash or blank error screen', async function () {
  const actions = getCategoryActions(this, this.nurseryingCategory);
  await actions.verifySearchBoxUsable();
  await actions.verifyListing();
});

When('the user searches all keywords from the category JSON file {string}', async function (filePath) {
  await getCategoryActions(this, this.nurseryingCategory).runJsonSearches(filePath);
});

Then('all category JSON searches should return HTTP 200 with products', function () {
  getCategoryActions(this, this.nurseryingCategory).verifyJsonKeywordResults();
});

When('the user searches all rows from the category CSV file {string}', async function (filePath) {
  await getCategoryActions(this, this.nurseryingCategory).runCsvSearches(filePath);
});

Then('all category CSV searches should match the expected result behavior', function () {
  getCategoryActions(this, this.nurseryingCategory).verifyCsvKeywordResults();
});

function getBoutiquesActions(world) {
  const config = readJsonFile('BDD/TestData/Nurserying/boutiquesData.json');
  if (!world.nurserying_boutiquesActions) {
    world.nurserying_boutiquesActions = new FirstCryCategoryActions(
      world.page,
      'Boutiques',
      config.boutiquesUrl
    );
  }
  return world.nurserying_boutiquesActions;
}

Given('the user opens the FirstCry Boutiques page', async function () {
  this.nurseryingCategory = 'boutiques';
  await getBoutiquesActions(this).open();
});

Then('the Boutiques page should load with running boutiques', async function () {
  await getBoutiquesActions(this).verifyListing();
});

When('the user searches for {string} from Boutiques', async function (keyword) {
  await getBoutiquesActions(this).search(keyword);
});

Then('relevant boutique products should be displayed', async function () {
  await getBoutiquesActions(this).verifySearchResults();
});

Then('the Boutiques search box should remain usable', async function () {
  await getBoutiquesActions(this).verifySearchBoxUsable();
});

Then('the Boutiques page should stay free of a crash or blank error screen', async function () {
  const actions = getBoutiquesActions(this);
  await actions.verifySearchBoxUsable();
  await actions.verifyListing();
});

Given('the user opens the FirstCry Nursery listing page', async function () {
  this.nurseryingCategory = 'nursery';
  await getCategoryActions(this, 'nursery').open();
});

Then('the Nursery listing page should load with products', async function () {
  await getCategoryActions(this, 'nursery').verifyListing();
});

When('the user searches {string} in the Nursery category', async function (keyword) {
  await getCategoryActions(this, 'nursery').search(keyword);
});

Then('relevant Nursery products should be displayed', async function () {
  await getCategoryActions(this, 'nursery').verifySearchResults();
});

When('the user searches Nursery DataTable keywords', async function (table) {
  const actions = getCategoryActions(this, 'nursery');
  this.nurseryingDataTableResults = [];
  for (const row of table.hashes()) {
    await actions.search(row.keyword);
    this.nurseryingDataTableResults.push(await actions.categoryPage.productCards.count());
  }
});

Then('all Nursery DataTable searches should return products', function () {
  if (!this.nurseryingDataTableResults?.length) throw new Error('No Nursery DataTable searches were run');
  for (const count of this.nurseryingDataTableResults) {
    if (count < 1) throw new Error('A Nursery DataTable keyword returned no product cards');
  }
});

When('the user searches for {string} in the Nursery listing', async function (keyword) {
  await getCategoryActions(this, 'nursery').search(keyword);
});

Then('the Nursery page should remain usable after search', async function () {
  await getCategoryActions(this, 'nursery').verifySearchBoxUsable();
});

Then('the Nursery page should stay free of a crash or blank error screen', async function () {
  const actions = getCategoryActions(this, 'nursery');
  await actions.verifySearchBoxUsable();
  await actions.verifyListing();
});
