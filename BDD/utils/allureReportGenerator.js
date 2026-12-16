const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const { DEFAULT_BROWSERS } = require('../../tests/BaseLibrary/mediaHelpers');

const REPORTS_ROOT = path.resolve(process.cwd(), 'reports');
const ALLURE_CLI = path.resolve(process.cwd(), 'node_modules', 'allure', 'cli.js');
const ALLURE_CONFIG = path.resolve(process.cwd(), 'allurerc.mjs');
const FAILED_CUSTOMIZATIONS_DOC = path.resolve(
  process.cwd(),
  'BDD',
  'assets',
  'FAILED_REPORT_CUSTOMIZATIONS.md'
);

/**
 * Find all browser directories that contain an allure-results folder.
 * @param {string[]} [browsers=DEFAULT_BROWSERS]
 * @returns {Array<{ browser: string, resultsDir: string, reportDir: string }>}
 */
function discoverAllureBrowserTargets(browsers = DEFAULT_BROWSERS) {
  const targets = [];
  for (const browser of browsers) {
    const resultsDir = path.join(REPORTS_ROOT, browser, 'allure-results');
    const reportDir = path.join(REPORTS_ROOT, browser, 'allure-report');
    if (fs.existsSync(resultsDir) && fs.readdirSync(resultsDir).length > 0) {
      targets.push({ browser, resultsDir, reportDir });
    }
  }
  return targets;
}

/**
 * Run Allure CLI generate for one or more results directories into a target output folder.
 * @param {string[]} resultsDirs
 * @param {string} outputDir
 * @param {string} reportName
 */
function runAllureGenerate(resultsDirs, outputDir, reportName) {
  if (!fs.existsSync(ALLURE_CLI)) {
    throw new Error(`Allure CLI not found at ${ALLURE_CLI}. Run npm install first.`);
  }
  const args = [
    ALLURE_CLI,
    'generate',
    ...resultsDirs,
    '--config',
    ALLURE_CONFIG,
    '--output',
    outputDir,
    '--report-name',
    reportName,
    '--clean',
  ];
  const result = spawnSync(process.execPath, args, {
    cwd: process.cwd(),
    stdio: 'inherit',
  });
  if (result.status !== 0) {
    throw new Error(`Allure generate failed for ${outputDir} with exit code ${result.status}`);
  }
}

/**
 * Generate per-browser Allure reports (reports/<browser>/allure-report/) and a combined
 * cross-browser Allure report (reports/allure-report/).
 * @param {string[]} [browsers]
 * @returns {{ browserReports: Array<{ browser: string, reportDir: string }>, combinedReportDir: string | null }}
 */
function generateAllureReports(browsers) {
  const targets = discoverAllureBrowserTargets(browsers);
  if (targets.length === 0) {
    console.warn('[Allure] No non-empty reports/<browser>/allure-results directories found.');
    return { browserReports: [], combinedReportDir: null };
  }

  const browserReports = [];
  for (const target of targets) {
    console.log(`[Allure] Generating ${target.browser} report -> ${target.reportDir}`);
    runAllureGenerate(
      [target.resultsDir],
      target.reportDir,
      `FirstCry E2E Report (${target.browser.toUpperCase()})`
    );
    browserReports.push({ browser: target.browser, reportDir: target.reportDir });
  }

  const combinedReportDir = path.join(REPORTS_ROOT, 'allure-report');
  console.log(`[Allure] Generating combined multi-browser report -> ${combinedReportDir}`);
  runAllureGenerate(
    targets.map((t) => t.resultsDir),
    combinedReportDir,
    'FirstCry E2E Automation — Multi-Browser Report'
  );

  return { browserReports, combinedReportDir };
}

/**
 * Generate a standalone Allure report exclusively for the @DeliberateFail suite in reports/allure-failed-report/.
 * @returns {{ resultsDir: string, reportDir: string } | null}
 */
function generateFailedAllureReport() {
  const resultsDir = path.join(REPORTS_ROOT, 'failed', 'allure-results');
  const reportDir = path.join(REPORTS_ROOT, 'allure-failed-report');
  if (!fs.existsSync(resultsDir) || fs.readdirSync(resultsDir).length === 0) {
    console.warn('[Allure] No reports/failed/allure-results directory found.');
    return null;
  }
  console.log(`[Allure] Generating failed test cases report -> ${reportDir}`);
  runAllureGenerate(
    [resultsDir],
    reportDir,
    'FirstCry E2E Automation — Failed Scenarios Report'
  );
  if (fs.existsSync(FAILED_CUSTOMIZATIONS_DOC)) {
    fs.copyFileSync(FAILED_CUSTOMIZATIONS_DOC, path.join(reportDir, 'CUSTOMIZATIONS.md'));
  }
  return { resultsDir, reportDir };
}

if (require.main === module) {
  const args = process.argv.slice(2);
  if (args.includes('--failed')) {
    generateFailedAllureReport();
  } else {
    const argBrowsers = args.filter((arg) => !arg.startsWith('-'));
    generateAllureReports(argBrowsers.length > 0 ? argBrowsers : undefined);
  }
}

module.exports = {
  discoverAllureBrowserTargets,
  runAllureGenerate,
  generateAllureReports,
  generateFailedAllureReport,
};
