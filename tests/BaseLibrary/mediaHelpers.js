const fs = require('fs');
const path = require('path');

const SCREENSHOT_DIR = path.resolve(process.cwd(), 'test-results', 'screenshots');
const VIDEO_DIR = path.resolve(process.cwd(), 'test-results', 'videos');
const DEFAULT_BROWSERS = ['chromium', 'firefox', 'webkit'];

/**
 * Normalize a browser name for safe directory creation.
 * @param {string} [browserName]
 * @returns {string}
 */
function normalizeBrowserName(browserName) {
  const cleaned = String(browserName || 'chromium')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '_');
  return cleaned || 'chromium';
}

/**
 * Resolve and ensure browser-wise screenshot and video directories exist.
 * @param {string} [browserName]
 * @returns {{ browser: string, screenshotDir: string, videoDir: string }}
 */
function getBrowserMediaDirs(browserName) {
  const browser = normalizeBrowserName(browserName);
  const screenshotDir = path.join(SCREENSHOT_DIR, browser);
  const videoDir = path.join(VIDEO_DIR, browser);
  fs.mkdirSync(screenshotDir, { recursive: true });
  fs.mkdirSync(videoDir, { recursive: true });
  return { browser, screenshotDir, videoDir };
}

/**
 * Ensure the screenshots and videos directories exist for the given browser (or all default browsers).
 * @param {string} [browserName]
 */
function ensureMediaDirs(browserName) {
  if (browserName) {
    getBrowserMediaDirs(browserName);
    return;
  }
  for (const browser of DEFAULT_BROWSERS) {
    getBrowserMediaDirs(browser);
  }
}

/**
 * Build a safe, collision-free artifact filename base from test status and title.
 * @param {string} status
 * @param {string} label
 * @returns {string}
 */
function buildArtifactBaseName(status, label) {
  const safeStatus = String(status || 'UNKNOWN')
    .toUpperCase()
    .replace(/[^A-Z0-9_-]/g, '_');
  const safeLabel = String(label || 'test')
    .replace(/[^a-zA-Z0-9_-]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 80);
  const stamp = `${Date.now()}_${process.pid}_${Math.random().toString(36).slice(2, 6)}`;
  return `${safeStatus}_${safeLabel}_${stamp}`;
}

module.exports = {
  SCREENSHOT_DIR,
  VIDEO_DIR,
  DEFAULT_BROWSERS,
  normalizeBrowserName,
  getBrowserMediaDirs,
  ensureMediaDirs,
  buildArtifactBaseName,
};
