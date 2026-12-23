const fs = require('fs');
const { spawn } = require('child_process');
const path = require('path');
const { generateExtentReports } = require('./extentReportGenerator');

const DEFAULT_BROWSERS = ['chromium', 'firefox', 'webkit'];

/**
 * Run Cucumber in parallel across multiple browsers (each browser writes to reports/<browser>/).
 * Usage:
 *   node BDD/utils/multiBrowserRunner.js
 *   node BDD/utils/multiBrowserRunner.js --tags "@TC_LOC_01_01"
 */
function runBrowserSuite(browserName, extraArgs) {
  return new Promise((resolve) => {
    const reportDir = path.resolve(process.cwd(), 'reports', browserName);
    fs.mkdirSync(reportDir, { recursive: true });

    const cucumberCli = path.resolve(
      process.cwd(),
      'node_modules',
      '@cucumber',
      'cucumber',
      'bin',
      'cucumber.js'
    );
    const args = [cucumberCli, '--profile', browserName, ...extraArgs];

    console.log(`[MultiBrowser] Starting ${browserName} -> reports/${browserName}/`);
    const child = spawn(process.execPath, args, {
      cwd: process.cwd(),
      env: {
        ...process.env,
        BROWSER: browserName,
      },
      stdio: 'inherit',
    });

    child.on('close', (code) => {
      console.log(`[MultiBrowser] Finished ${browserName} with exit code ${code}`);
      resolve({ browserName, code });
    });
  });
}

(async () => {
  const extraArgs = process.argv.slice(2);
  const browsers = process.env.BROWSERS
    ? process.env.BROWSERS.split(',')
        .map((b) => b.trim().toLowerCase())
        .filter(Boolean)
    : DEFAULT_BROWSERS;
  const results = await Promise.all(browsers.map((browser) => runBrowserSuite(browser, extraArgs)));
  const failed = results.filter((r) => r.code !== 0);

  let extentSummary = null;
  try {
    extentSummary = generateExtentReports({ mode: 'passed' });
  } catch (err) {
    console.error('[Extent] Report generation failed:', err.message);
  }

  console.log('\n[MultiBrowser] Summary:');
  for (const r of results) {
    console.log(
      `  - ${r.browserName}: ${r.code === 0 ? 'PASSED' : `FAILED (exit ${r.code})`} (reports/${r.browserName}/cucumber-report.html)`
    );
  }
  if (extentSummary?.passed?.outputRoot) {
    console.log('  - Extent Passed report: reports/extent-passed/index.html');
  }

  process.exit(failed.length > 0 ? 1 : 0);
})();
