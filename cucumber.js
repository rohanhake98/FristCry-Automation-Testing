const fs = require('fs');
const path = require('path');
const { resolveParallelWorkers, BROWSER_ENGINES } = require('./BDD/utils/browserManager');

/**
 * Resolve the browser folder name for Cucumber HTML and JSON report output.
 * @param {string} [profileBrowser]
 * @returns {string}
 */
function resolveReportBrowser(profileBrowser) {
  const envBrowser = process.env.BROWSER ? process.env.BROWSER.trim().toLowerCase() : '';
  if (envBrowser && BROWSER_ENGINES[envBrowser]) {
    return envBrowser;
  }
  if (profileBrowser && BROWSER_ENGINES[profileBrowser]) {
    return profileBrowser;
  }
  if (process.env.BROWSERS) {
    return 'multibrowser';
  }
  return 'chromium';
}

/**
 * Build Cucumber formatters writing HTML and JSON reports into reports/<folder>/.
 * @param {string} [profileBrowser]
 * @param {string} [folderOverride]
 * @returns {{ browser: string, format: string[], formatOptions: object }}
 */
function buildReportingConfig(profileBrowser, folderOverride) {
  const browser = resolveReportBrowser(profileBrowser);
  const reportFolder = folderOverride || browser;
  const reportDir = path.resolve(process.cwd(), 'reports', reportFolder);
  fs.mkdirSync(reportDir, { recursive: true });

  return {
    browser,
    format: [
      'progress',
      `html:reports/${reportFolder}/cucumber-report.html`,
      `json:reports/${reportFolder}/cucumber-report.json`,
    ],
    formatOptions: {
      snippetInterface: 'async-await',
    },
  };
}

const defaultReporting = buildReportingConfig();

const baseConfig = {
  paths: ['BDD/features/**/*.feature'],
  require: ['BDD/Hooks/**/*.js', 'BDD/StepDefinitions/**/*.js'],
  parallel: resolveParallelWorkers(3),
  tags: 'not @DeliberateFail',
  format: defaultReporting.format,
  formatOptions: defaultReporting.formatOptions,
};

function buildBrowserProfile(browserName) {
  const reporting = buildReportingConfig(browserName);
  return {
    ...baseConfig,
    format: reporting.format,
    formatOptions: reporting.formatOptions,
    worldParameters: { browser: browserName },
  };
}

const failedReporting = buildReportingConfig(undefined, 'failed');

module.exports = {
  default: baseConfig,

  chromium: buildBrowserProfile('chromium'),
  firefox: buildBrowserProfile('firefox'),
  webkit: buildBrowserProfile('webkit'),
  targeted: { ...buildBrowserProfile('chromium'), paths: [] },

  failed: {
    ...baseConfig,
    tags: '@DeliberateFail',
    format: failedReporting.format,
    formatOptions: failedReporting.formatOptions,
  },

  positive: { ...baseConfig, tags: '@Positive' },
  negative: { ...baseConfig, tags: '@Negative' },
  static: { ...baseConfig, tags: '@Static' },
  datadriven: {
    ...baseConfig,
    tags: '@DataDrivenJSON or @DataDrivenCSV or @DataDrivenExcel',
  },
  excel: { ...baseConfig, tags: '@DataDrivenExcel' },
  parameterized: { ...baseConfig, tags: '@Parameterized' },

  guest_discovery: { ...baseConfig, paths: ['BDD/features/GuestProductDiscovery/**/*.feature'] },
  girl_fashion: { ...baseConfig, paths: ['BDD/features/GirlFashion/**/*.feature'] },
  nurserying: { ...baseConfig, paths: ['BDD/features/Nurserying/**/*.feature'] },
  parenting: { ...baseConfig, paths: ['BDD/features/Parenting/**/*.feature'] },
  search_test: { ...baseConfig, paths: ['BDD/features/SearchTest/**/*.feature'] },
  toys_gaming: { ...baseConfig, paths: ['BDD/features/ToysAndGaming/**/*.feature'] },
};
