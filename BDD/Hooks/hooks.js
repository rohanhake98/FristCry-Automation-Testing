const fs = require('fs');
const path = require('path');
const { World, setWorldConstructor, Before, After, setDefaultTimeout } = require('@cucumber/cucumber');
const {
  getBrowserMediaDirs,
  ensureMediaDirs,
  buildArtifactBaseName,
} = require('../../tests/BaseLibrary/mediaHelpers');
const { launchBrowserSession, closeBrowserSession } = require('../utils/browserManager');

setDefaultTimeout(120 * 1000);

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

Before(async function () {
  await this.initBrowser();
});

After(async function (scenario) {
  const { screenshotDir, videoDir } = getBrowserMediaDirs(this.browserName);
  const status = scenario.result?.status || 'UNKNOWN';
  const baseName = buildArtifactBaseName(
    status,
    `${this.browserName}_${scenario.pickle?.name || 'scenario'}`
  );
  const video = this.page ? this.page.video() : null;
  const rawVideoPath = video ? await video.path().catch(() => null) : null;

  if (this.page) {
    const screenshotPath = path.join(screenshotDir, `${baseName}.png`);
    await this.page.screenshot({ path: screenshotPath, fullPage: true }).catch(() => null);

    // Attach compact viewport PNG for Cucumber HTML, JSON, and Extent reports without bloating JSON size.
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
  }
});
