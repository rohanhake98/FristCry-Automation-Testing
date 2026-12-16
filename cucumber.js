const fs = require('fs');
const path = require('path');
const { resolveParallelWorkers, BROWSER_ENGINES } = require('./BDD/utils/browserManager');

/**
 * Resolve the browser folder name for Cucumber HTML, JSON, and Allure report output.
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
 * Build Cucumber formatters writing HTML, JSON, and Allure results into reports/<folder>/.
 * @param {string} [profileBrowser]
 * @param {string} [folderOverride]
 * @returns {{ browser: string, resultsDir: string, format: string[], formatOptions: object }}
 */
function buildReportingConfig(profileBrowser, folderOverride) {
  const browser = resolveReportBrowser(profileBrowser);
  const reportFolder = folderOverride || browser;
  const reportDir = path.resolve(process.cwd(), 'reports', reportFolder);
  const resultsDir = path.join('reports', reportFolder, 'allure-results');
  fs.mkdirSync(reportDir, { recursive: true });
  fs.mkdirSync(path.resolve(process.cwd(), resultsDir), { recursive: true });

  return {
    browser,
    resultsDir,
    format: [
      'progress',
      `html:reports/${reportFolder}/cucumber-report.html`,
      `json:reports/${reportFolder}/cucumber-report.json`,
      'allure-cucumberjs/reporter',
    ],
    formatOptions: {
      snippetInterface: 'async-await',
      resultsDir,
      environmentInfo: {
        Project: 'FirstCry E-Commerce BDD Automation',
        Environment: 'Live FirstCry Storefront',
        Application_URL: 'https://www.firstcry.com',
        Browser: browser.toUpperCase(),
        Execution_Mode: process.env.HEADLESS === 'false' ? 'Headed' : 'Headless',
        Build: '1.0.0',
        QA_Engineer: 'Rohan',
        Runner: 'CucumberJS + Playwright',
        Node_Version: process.version,
        OS_Platform: `${process.platform} (${process.arch})`,
      },
      categories: [
        {
          name: 'Product Bugs & Assertion Mismatches',
          messageRegex:
            '.*(expect\\(received\\)|Expected asc|Expected desc|Expected .* to contain|AssertionError|toBe|toContain|toEqual|toBeGreaterThan).*',
          matchedStatuses: ['failed', 'broken'],
        },
        {
          name: 'Data-Driven & Excel/CSV Issues',
          messageRegex:
            '.*(Worksheet|Test data file not found|Invalid Excel cell reference|Empty value at cell|JSON|CSV|Excel).*',
          matchedStatuses: ['failed', 'broken'],
        },
        {
          name: 'Network & Environment Issues',
          messageRegex: '.*(ERR_NAME_NOT_RESOLVED|ERR_INTERNET_DISCONNECTED|ECONNREFUSED|Could not resolve|net::ERR_).*',
          matchedStatuses: ['broken', 'failed'],
        },
        {
          name: 'Timeout & Synchronization Issues',
          messageRegex: '.*(Timeout \\d+ms exceeded|timed out).*',
          matchedStatuses: ['broken', 'failed'],
        },
        {
          name: 'Locator & UI Interaction Errors',
          messageRegex: '.*(locator|selector|waiting for|strict mode violation|not visible).*',
          matchedStatuses: ['broken', 'failed'],
        },
      ],
      labels: [
        { name: 'severity', pattern: [/@Positive/, /@Negative/, /@Boundary/, /@Integration/] },
      ],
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
};
