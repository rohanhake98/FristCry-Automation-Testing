const fs = require('fs');
const os = require('os');
const path = require('path');
const { World, setWorldConstructor, Before, After, setDefaultTimeout } = require('@cucumber/cucumber');
require('allure-cucumberjs');
const allure = require('allure-js-commons');
const {
  getBrowserMediaDirs,
  ensureMediaDirs,
  buildArtifactBaseName,
} = require('../../tests/BaseLibrary/mediaHelpers');
const { launchBrowserSession, closeBrowserSession } = require('../utils/browserManager');

setDefaultTimeout(120 * 1000);

const REPO_BASE_URL = 'https://github.com/rohanhake98/PMIS_Capstone_Project_FisrtCry';

/**
 * Derive an Allure severity level from scenario/feature tags.
 * @param {string[]} tags
 * @returns {'blocker' | 'critical' | 'normal' | 'minor' | 'trivial'}
 */
function resolveAllureSeverity(tags) {
  if (tags.includes('@Integration') || tags.includes('@Positive')) {
    return 'critical';
  }
  if (tags.includes('@Static')) {
    return 'minor';
  }
  return 'normal';
}

/**
 * Escape HTML special characters for safe Allure descriptionHtml rendering.
 * @param {string} value
 * @returns {string}
 */
function escapeHtml(value) {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Attach browser console, pageerror, and 4xx/5xx HTTP listeners for Allure debugging evidence.
 * @param {CustomWorld} world
 */
function attachPageDiagnostics(world) {
  world._allureConsoleLogs = [];
  world._allureNetworkErrors = [];
  if (!world.page) {
    return;
  }

  world.page.on('console', (msg) => {
    const type = msg.type();
    if (type === 'error' || type === 'warning') {
      world._allureConsoleLogs.push(`[${type.toUpperCase()}] ${msg.text()}`);
    }
  });

  world.page.on('pageerror', (err) => {
    const message = err && err.message ? err.message : String(err);
    if (message && !message.includes('akam-sw.js')) {
      world._allureConsoleLogs.push(`[PAGEERROR] ${message}`);
    }
  });

  world.page.on('response', (res) => {
    if (res.status() >= 400 && res.url().includes('firstcry')) {
      world._allureNetworkErrors.push({
        status: res.status(),
        method: res.request().method(),
        url: res.url(),
      });
    }
  });
}

/**
 * Attach industry-standard Allure hierarchy, links, parameters, and HTML summary metadata for a scenario.
 * @param {object} scenario
 * @param {string} browserName
 */
async function applyAllureScenarioMetadata(scenario, browserName) {
  const featureName = scenario.gherkinDocument?.feature?.name || 'FirstCry Feature';
  const scenarioName = scenario.pickle?.name || 'Scenario';
  const featureUri = String(scenario.pickle?.uri || '').replace(/\\/g, '/');
  const tags = (scenario.pickle?.tags || []).map((t) => t.name);
  const tcTag = tags.find((t) => /^@TC_/i.test(t));
  const tcId = tcTag ? tcTag.replace(/^@/, '') : '';
  const isDeliberateFail = tags.includes('@DeliberateFail');

  await allure.epic('FirstCry E-Commerce Storefront');
  await allure.feature(featureName);
  await allure.story(scenarioName);
  await allure.parentSuite('FirstCry BDD Automation');
  await allure.suite(featureName);
  await allure.subSuite(isDeliberateFail ? `${browserName.toUpperCase()} - Deliberate Fail` : browserName.toUpperCase());
  await allure.owner('Rohan (FirstCry QA Automation)');
  await allure.layer('E2E UI + BDD');
  await allure.label('browser', browserName);
  await allure.label('host', os.hostname());
  await allure.parameter('browser', browserName);
  await allure.parameter('environment', 'Live FirstCry Storefront');
  await allure.severity(resolveAllureSeverity(tags));

  if (tcId) {
    await allure.label('testCase', tcId);
    await allure.tms(`${REPO_BASE_URL}/search?q=${encodeURIComponent(tcId)}`, `TC: ${tcId}`);
  }
  if (featureUri) {
    await allure.link(`${REPO_BASE_URL}/blob/main/${featureUri}`, 'Feature Spec on GitHub');
  }
  if (isDeliberateFail && tcId) {
    await allure.issue(`${REPO_BASE_URL}/issues?q=${encodeURIComponent(tcId)}`, `Demo Defect: ${tcId}`);
  }

  const tagsHtml = tags.length
    ? tags.map((tag) => `<code>${escapeHtml(tag)}</code>`).join(' ')
    : '<em>none</em>';
  const objective = isDeliberateFail
    ? 'Deliberate failure verification scenario (4 passing steps followed by an intentional assertion failure on step 5) to validate failure diagnostics, categorization, and evidence attachments in Allure.'
    : 'End-to-end automated verification of FirstCry storefront behavior.';

  await allure.descriptionHtml(
    `<div style="font-family:Segoe UI,Arial,sans-serif;line-height:1.55;">
      <h4>Test Objective</h4>
      <p>${escapeHtml(objective)}</p>
      <h4>Execution Metadata</h4>
      <ul>
        <li><strong>Feature:</strong> ${escapeHtml(featureName)}</li>
        <li><strong>Scenario:</strong> ${escapeHtml(scenarioName)}</li>
        <li><strong>Test Case ID:</strong> ${escapeHtml(tcId || 'N/A')}</li>
        <li><strong>Browser:</strong> ${escapeHtml(browserName.toUpperCase())}</li>
        <li><strong>Host:</strong> ${escapeHtml(os.hostname())}</li>
        <li><strong>Tags:</strong> ${tagsHtml}</li>
      </ul>
    </div>`
  );
}

/**
 * Custom Cucumber World holding the Playwright browser, context, and page instances.
 */
class CustomWorld extends World {
  constructor(options) {
    super(options);
    this.browserName = 'chromium';
    this.browser = null;
    this.context = null;
    this.page = null;
    this._allureConsoleLogs = [];
    this._allureNetworkErrors = [];
  }

  /**
   * Launch a browser session via BDD/utils/browserManager (supports BROWSER, BROWSERS, and profiles).
   */
  async initBrowser() {
    const session = await launchBrowserSession(this.parameters);
    this.browserName = session.browserName;
    this.browser = session.browser;
    this.context = session.context;
    this.page = session.page;
    attachPageDiagnostics(this);
    ensureMediaDirs(this.browserName);
  }

  /**
   * Close the Playwright page, context, and browser cleanly.
   */
  async closeBrowser() {
    await closeBrowserSession(this);
    this.page = null;
    this.context = null;
    this.browser = null;
  }
}

setWorldConstructor(CustomWorld);

Before(async function (scenario) {
  await this.initBrowser();
  await applyAllureScenarioMetadata(scenario, this.browserName).catch(() => {});
});

After({ name: 'ALLURE_FIXTURE_IGNORE' }, async function (scenario) {
  const { screenshotDir, videoDir } = getBrowserMediaDirs(this.browserName);
  const status = scenario.result?.status || 'UNKNOWN';
  const baseName = buildArtifactBaseName(
    status,
    `${this.browserName}_${scenario.pickle?.name || 'scenario'}`
  );
  const video = this.page ? this.page.video() : null;
  const rawVideoPath = video ? await video.path().catch(() => null) : null;

  if (this.page) {
    const pageUrl = this.page.url();
    const pageTitle = await this.page.title().catch(() => '');
    if (status !== 'PASSED') {
      await allure
        .attachment(
          'Failure Page Context',
          JSON.stringify(
            {
              status,
              browser: this.browserName,
              url: pageUrl,
              title: pageTitle,
              error: scenario.result?.message || '',
            },
            null,
            2
          ),
          'application/json'
        )
        .catch(() => {});

      if (this._allureConsoleLogs.length > 0) {
        await allure
          .attachment('Browser Console & Page Errors', this._allureConsoleLogs.join('\n'), 'text/plain')
          .catch(() => {});
      }

      if (this._allureNetworkErrors.length > 0) {
        await allure
          .attachment(
            'FirstCry HTTP 4xx/5xx Responses',
            JSON.stringify(this._allureNetworkErrors, null, 2),
            'application/json'
          )
          .catch(() => {});
      }
    }

    const screenshotPath = path.join(screenshotDir, `${baseName}.png`);
    const fullPageShot = await this.page
      .screenshot({ path: screenshotPath, fullPage: true })
      .catch(() => null);
    if (fullPageShot) {
      await allure
        .attachmentPath(`Full-Page Screenshot (${this.browserName})`, screenshotPath, {
          contentType: 'image/png',
          fileExtension: '.png',
        })
        .catch(() => {});
    }

    const compactShot = await this.page.screenshot({ fullPage: false }).catch(() => null);
    if (compactShot) {
      await this.attach(compactShot, 'image/png');
    }
  }

  await this.closeBrowser();

  if (rawVideoPath && fs.existsSync(rawVideoPath)) {
    const targetVideoPath = path.join(videoDir, `${baseName}.webm`);
    fs.copyFileSync(rawVideoPath, targetVideoPath);
    fs.unlinkSync(rawVideoPath);
    await allure
      .attachmentPath(`Execution Video (${this.browserName})`, targetVideoPath, {
        contentType: 'video/webm',
        fileExtension: '.webm',
      })
      .catch(() => {});
  }
});
