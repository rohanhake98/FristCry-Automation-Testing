const fs = require('fs');
const os = require('os');
const path = require('path');
const { DEFAULT_BROWSERS } = require('../../tests/BaseLibrary/mediaHelpers');

const REPORTS_ROOT = path.resolve(process.cwd(), 'reports');
const FEATURES_ROOT = path.resolve(process.cwd(), 'BDD', 'features');
const EXTENT_PASSED_DIR = path.join(REPORTS_ROOT, 'extent-passed');
const EXTENT_FAILED_DIR = path.join(REPORTS_ROOT, 'extent-failed');

/**
 * Strip ANSI escape sequences from Cucumber/Playwright error messages.
 * @param {string} value
 * @returns {string}
 */
function stripAnsi(value) {
  return String(value || '').replace(/\u001b\[[0-9;]*m/g, '');
}

/**
 * Escape HTML special characters safely.
 * @param {string} value
 * @returns {string}
 */
function escapeHtml(value) {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Discover all user-story folders under BDD/features/.
 * @returns {string[]}
 */
function discoverStoryFolders() {
  if (!fs.existsSync(FEATURES_ROOT)) {
    return [];
  }
  return fs
    .readdirSync(FEATURES_ROOT, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort((a, b) => a.localeCompare(b));
}

/**
 * Extract the story folder name from a Cucumber feature URI (e.g. BDD/features/GirlFashion/.. -> GirlFashion).
 * Falls back to matching the feature filename inside BDD/features/<StoryName>/ for older JSON runs.
 * @param {string} uri
 * @returns {string}
 */
function extractStoryFromUri(uri) {
  const normalized = String(uri || '').replace(/\\/g, '/');
  const match = normalized.match(/BDD\/features\/([^/]+)\//i);
  if (match) return match[1];

  const baseName = path.posix.basename(normalized);
  for (const story of discoverStoryFolders()) {
    if (fs.existsSync(path.join(FEATURES_ROOT, story, baseName))) {
      return story;
    }
  }
  return 'General';
}

/**
 * Format nanosecond Cucumber duration into human-readable ms/s/m string.
 * @param {number} durationNs
 * @returns {string}
 */
function formatDuration(durationNs) {
  const ms = Math.round((Number(durationNs) || 0) / 1e6);
  if (ms < 1000) return `${ms}ms`;
  const sec = ms / 1000;
  if (sec < 60) return `${sec.toFixed(2)}s`;
  const min = Math.floor(sec / 60);
  const remSec = (sec % 60).toFixed(1);
  return `${min}m ${remSec}s`;
}

/**
 * Normalize a single Cucumber JSON feature array into scenario records tagged with browser & story.
 * @param {Array<object>} features
 * @param {string} browserName
 * @returns {Array<object>}
 */
function normalizeFeatures(features, browserName) {
  const scenarios = [];
  for (const feature of features || []) {
    const story = extractStoryFromUri(feature.uri);
    const featureTags = (feature.tags || []).map((t) => t.name);

    for (const element of feature.elements || []) {
      if (element.type === 'background') continue;

      const rawSteps = element.steps || [];
      const steps = [];
      const attachments = [];
      let durationNs = 0;
      let scenarioStatus = 'passed';
      let errorMessage = '';

      for (const step of rawSteps) {
        const keyword = String(step.keyword || '').trim();
        const isHook = keyword === 'Before' || keyword === 'After';
        const status = step.result?.status || 'skipped';
        const stepDurationNs = Number(step.result?.duration) || 0;
        durationNs += stepDurationNs;

        if (step.result?.error_message && !errorMessage) {
          errorMessage = stripAnsi(step.result.error_message);
        }

        if (status === 'failed' || status === 'undefined' || status === 'ambiguous') {
          scenarioStatus = 'failed';
        } else if (status === 'skipped' || status === 'pending') {
          if (scenarioStatus !== 'failed') scenarioStatus = 'skipped';
        }

        for (const emb of step.embeddings || []) {
          if (emb.data && emb.mime_type && emb.mime_type.startsWith('image/')) {
            attachments.push({
              mimeType: emb.mime_type,
              data: emb.data,
              label: isHook ? `${keyword} Screenshot` : `${keyword} ${step.name || 'Step'}`,
            });
          }
        }

        const dataTable =
          step.arguments && step.arguments[0] && Array.isArray(step.arguments[0].rows)
            ? step.arguments[0].rows.map((row) => (row.cells || []).map((c) => c.value))
            : null;

        if (!isHook || status === 'failed') {
          steps.push({
            keyword,
            name: step.name || (isHook ? `${keyword} Hook` : 'Step'),
            status,
            durationNs: stepDurationNs,
            error: stripAnsi(step.result?.error_message || ''),
            dataTable,
          });
        }
      }

      const tags = Array.from(
        new Set([...featureTags, ...((element.tags || []).map((t) => t.name))])
      );

      scenarios.push({
        id: `${browserName}_${story}_${scenarios.length + 1}`,
        story,
        browser: browserName,
        featureName: feature.name || 'Unnamed Feature',
        featureUri: String(feature.uri || '').replace(/\\/g, '/'),
        scenarioName: element.name || 'Unnamed Scenario',
        tags,
        status: scenarioStatus,
        durationNs,
        errorMessage,
        steps,
        attachments,
      });
    }
  }
  return scenarios;
}

/**
 * Compute aggregate scenario, step, story, and tag statistics.
 * @param {Array<object>} scenarios
 * @returns {object}
 */
function computeMetrics(scenarios) {
  const counts = { total: scenarios.length, passed: 0, failed: 0, skipped: 0, durationNs: 0 };
  const stepCounts = { total: 0, passed: 0, failed: 0, skipped: 0 };
  const byStory = {};
  const byTag = {};
  const byBrowser = {};

  for (const sc of scenarios) {
    counts[sc.status] = (counts[sc.status] || 0) + 1;
    counts.durationNs += sc.durationNs;

    if (!byStory[sc.story]) {
      byStory[sc.story] = { total: 0, passed: 0, failed: 0, skipped: 0, durationNs: 0 };
    }
    byStory[sc.story].total += 1;
    byStory[sc.story][sc.status] = (byStory[sc.story][sc.status] || 0) + 1;
    byStory[sc.story].durationNs += sc.durationNs;

    if (!byBrowser[sc.browser]) {
      byBrowser[sc.browser] = { total: 0, passed: 0, failed: 0, skipped: 0 };
    }
    byBrowser[sc.browser].total += 1;
    byBrowser[sc.browser][sc.status] = (byBrowser[sc.browser][sc.status] || 0) + 1;

    for (const tag of sc.tags) {
      if (!byTag[tag]) {
        byTag[tag] = { total: 0, passed: 0, failed: 0, skipped: 0 };
      }
      byTag[tag].total += 1;
      byTag[tag][sc.status] = (byTag[tag][sc.status] || 0) + 1;
    }

    for (const st of sc.steps) {
      stepCounts.total += 1;
      if (st.status === 'passed') stepCounts.passed += 1;
      else if (st.status === 'failed' || st.status === 'undefined' || st.status === 'ambiguous') {
        stepCounts.failed += 1;
      } else {
        stepCounts.skipped += 1;
      }
    }
  }

  const passRate = counts.total > 0 ? Math.round((counts.passed / counts.total) * 100) : 0;
  return { counts, stepCounts, passRate, byStory, byTag, byBrowser };
}

/**
 * Render an inline SVG doughnut chart (100% offline, works via file://).
 * @param {{ passed: number, failed: number, skipped: number, total: number }} stats
 * @param {string} centerLabel
 * @returns {string}
 */
function renderDoughnutSvg(stats, centerLabel) {
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const total = stats.total || 1;
  const passLen = (stats.passed / total) * circumference;
  const failLen = (stats.failed / total) * circumference;
  const skipLen = (stats.skipped / total) * circumference;

  const pct = stats.total > 0 ? Math.round((stats.passed / stats.total) * 100) : 0;
  return `
    <svg viewBox="0 0 110 110" class="donut-svg" aria-label="${escapeHtml(centerLabel)}">
      <circle cx="55" cy="55" r="${radius}" fill="none" stroke="var(--border)" stroke-width="11"></circle>
      ${stats.passed > 0 ? `<circle cx="55" cy="55" r="${radius}" fill="none" stroke="#10b981" stroke-width="11" stroke-dasharray="${passLen} ${circumference}" transform="rotate(-90 55 55)"></circle>` : ''}
      ${stats.failed > 0 ? `<circle cx="55" cy="55" r="${radius}" fill="none" stroke="#ef4444" stroke-width="11" stroke-dasharray="${failLen} ${circumference}" stroke-dashoffset="${-passLen}" transform="rotate(-90 55 55)"></circle>` : ''}
      ${stats.skipped > 0 ? `<circle cx="55" cy="55" r="${radius}" fill="none" stroke="#f59e0b" stroke-width="11" stroke-dasharray="${skipLen} ${circumference}" stroke-dashoffset="${-(passLen + failLen)}" transform="rotate(-90 55 55)"></circle>` : ''}
      <text x="55" y="53" text-anchor="middle" class="donut-pct">${pct}%</text>
      <text x="55" y="67" text-anchor="middle" class="donut-sub">${escapeHtml(centerLabel)}</text>
    </svg>`;
}

/**
 * Generate a self-contained Extent Spark-style HTML document.
 * @param {object} options
 * @returns {string}
 */
function renderExtentHtml({
  title,
  subtitle,
  suiteType,
  scenarios,
  storyLinks = [],
  parentLink = null,
}) {
  const metrics = computeMetrics(scenarios);
  const { counts, stepCounts, passRate, byStory, byTag, byBrowser } = metrics;
  const generatedAt = new Date().toLocaleString();
  const browsersList = Object.keys(byBrowser).map((b) => b.toUpperCase()).join(', ') || 'CHROMIUM';

  const scenarioItemsHtml =
    scenarios.length === 0
      ? `<div class="empty-state">No scenarios recorded in this category yet. Execute the suite to populate results.</div>`
      : scenarios
          .map((sc, idx) => {
            const statusClass = sc.status;
            const stepsHtml = sc.steps
              .map((st) => {
                const tableHtml = st.dataTable
                  ? `<table class="step-table">${st.dataTable
                      .map(
                        (row, rIdx) =>
                          `<tr>${row
                            .map((cell) =>
                              rIdx === 0
                                ? `<th>${escapeHtml(cell)}</th>`
                                : `<td>${escapeHtml(cell)}</td>`
                            )
                            .join('')}</tr>`
                      )
                      .join('')}</table>`
                  : '';
                const errHtml = st.error
                  ? `<pre class="step-err">${escapeHtml(st.error)}</pre>`
                  : '';
                return `
                  <div class="step-row step-${st.status}">
                    <span class="badge badge-${st.status}">${escapeHtml(st.status.toUpperCase())}</span>
                    <span class="step-kw">${escapeHtml(st.keyword)}</span>
                    <span class="step-name">${escapeHtml(st.name)}</span>
                    <span class="step-dur">${formatDuration(st.durationNs)}</span>
                    ${tableHtml}
                    ${errHtml}
                  </div>`;
              })
              .join('');

            const attachmentsHtml =
              sc.attachments.length > 0
                ? `<div class="att-strip">${sc.attachments
                    .map(
                      (att) => `
                        <figure class="att-card">
                          <img src="data:${att.mimeType};base64,${att.data}" alt="${escapeHtml(att.label)}" onclick="openLightbox(this.src)" />
                          <figcaption>${escapeHtml(att.label)}</figcaption>
                        </figure>`
                    )
                    .join('')}</div>`
                : '';

            const tagsHtml = sc.tags
              .map((t) => `<span class="tag-pill">${escapeHtml(t)}</span>`)
              .join('');

            return `
              <article class="scenario-card ${idx === 0 ? 'active' : ''}" data-index="${idx}" data-status="${statusClass}" data-story="${escapeHtml(sc.story)}" data-browser="${escapeHtml(sc.browser)}" data-search="${escapeHtml((sc.scenarioName + ' ' + sc.featureName + ' ' + sc.tags.join(' ')).toLowerCase())}">
                <button class="sc-header" onclick="selectScenario(${idx})">
                  <div class="sc-top">
                    <span class="badge badge-${statusClass}">${statusClass.toUpperCase()}</span>
                    <span class="story-chip">${escapeHtml(sc.story)}</span>
                    <span class="browser-chip">${escapeHtml(sc.browser.toUpperCase())}</span>
                    <span class="sc-dur">${formatDuration(sc.durationNs)}</span>
                  </div>
                  <div class="sc-title">${escapeHtml(sc.scenarioName)}</div>
                  <div class="sc-feature">${escapeHtml(sc.featureName)}</div>
                </button>
                <div class="sc-detail-source" id="detail-${idx}" style="display:none;">
                  <div class="detail-head">
                    <div>
                      <span class="badge badge-${statusClass}">${statusClass.toUpperCase()}</span>
                      <span class="story-chip">${escapeHtml(sc.story)}</span>
                      <span class="browser-chip">${escapeHtml(sc.browser.toUpperCase())}</span>
                    </div>
                    <span class="sc-dur">Duration: ${formatDuration(sc.durationNs)}</span>
                  </div>
                  <h2>${escapeHtml(sc.scenarioName)}</h2>
                  <p class="detail-meta"><strong>Feature:</strong> ${escapeHtml(sc.featureName)} &nbsp;|&nbsp; <code>${escapeHtml(sc.featureUri)}</code></p>
                  <div class="tag-row">${tagsHtml}</div>
                  ${sc.errorMessage ? `<div class="fail-banner"><strong>Failure Summary:</strong><pre>${escapeHtml(sc.errorMessage)}</pre></div>` : ''}
                  <h3>Step Execution Log (${sc.steps.length})</h3>
                  <div class="steps-list">${stepsHtml}</div>
                  ${sc.attachments.length > 0 ? `<h3>Screenshots (${sc.attachments.length})</h3>${attachmentsHtml}` : ''}
                </div>
              </article>`;
          })
          .join('');

  const storySummaryRows = Object.entries(byStory)
    .map(([story, st]) => {
      const rate = st.total > 0 ? Math.round((st.passed / st.total) * 100) : 0;
      const linkObj = storyLinks.find((l) => l.story === story);
      const storyCell = linkObj
        ? `<a href="${escapeHtml(linkObj.href)}" class="story-link">${escapeHtml(story)}</a>`
        : escapeHtml(story);
      return `<tr>
        <td>${storyCell}</td>
        <td>${st.total}</td>
        <td class="c-pass">${st.passed}</td>
        <td class="c-fail">${st.failed}</td>
        <td class="c-skip">${st.skipped}</td>
        <td>${rate}%</td>
        <td>${formatDuration(st.durationNs)}</td>
      </tr>`;
    })
    .join('');

  const tagSummaryRows = Object.entries(byTag)
    .sort((a, b) => b[1].total - a[1].total)
    .slice(0, 25)
    .map(
      ([tag, st]) => `<tr>
        <td><span class="tag-pill">${escapeHtml(tag)}</span></td>
        <td>${st.total}</td>
        <td class="c-pass">${st.passed}</td>
        <td class="c-fail">${st.failed}</td>
        <td class="c-skip">${st.skipped}</td>
      </tr>`
    )
    .join('');

  const storyNavHtml =
    storyLinks.length > 0
      ? `<div class="story-nav">${storyLinks
          .map(
            (l) =>
              `<a class="story-nav-card" href="${escapeHtml(l.href)}">
                <div class="sn-title">${escapeHtml(l.story)}</div>
                <div class="sn-stats"><span class="c-pass">${l.passed}P</span> · <span class="c-fail">${l.failed}F</span> · <span class="c-skip">${l.skipped}S</span></div>
              </a>`
          )
          .join('')}</div>`
      : '';

  return `<!DOCTYPE html>
<html lang="en" data-theme="dark">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(title)}</title>
  <style>
    :root {
      --bg: #0f172a; --panel: #1e293b; --panel-2: #162033; --border: #334155;
      --text: #e2e8f0; --muted: #94a3b8; --accent: #3b82f6; --brand: #ff6b35;
      --pass: #10b981; --fail: #ef4444; --skip: #f59e0b;
    }
    html[data-theme="light"] {
      --bg: #f1f5f9; --panel: #ffffff; --panel-2: #f8fafc; --border: #cbd5e1;
      --text: #0f172a; --muted: #475569; --accent: #2563eb;
    }
    * { box-sizing: border-box; }
    body { margin: 0; font-family: 'Segoe UI', system-ui, -apple-system, sans-serif; background: var(--bg); color: var(--text); }
    .topbar { height: 58px; background: var(--panel); border-bottom: 1px solid var(--border); display: flex; align-items: center; justify-content: space-between; padding: 0 20px; position: sticky; top: 0; z-index: 20; }
    .brand { display: flex; align-items: center; gap: 12px; }
    .brand-badge { width: 32px; height: 32px; border-radius: 8px; background: linear-gradient(135deg, #ff6b35, #f7931e); display: grid; place-items: center; color: #fff; font-weight: 800; font-size: 15px; }
    .brand h1 { margin: 0; font-size: 15px; font-weight: 700; }
    .brand small { display: block; font-size: 11px; color: var(--muted); }
    .suite-pill { padding: 3px 10px; border-radius: 999px; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: .5px; }
    .suite-passed { background: rgba(16,185,129,.18); color: var(--pass); border: 1px solid rgba(16,185,129,.4); }
    .suite-failed { background: rgba(239,68,68,.18); color: var(--fail); border: 1px solid rgba(239,68,68,.4); }
    .top-actions { display: flex; align-items: center; gap: 10px; }
    .btn { background: var(--panel-2); color: var(--text); border: 1px solid var(--border); padding: 6px 12px; border-radius: 6px; cursor: pointer; font-size: 12px; text-decoration: none; }
    .btn:hover { border-color: var(--accent); }
    .shell { display: grid; grid-template-columns: 64px 1fr; min-height: calc(100vh - 58px); }
    .sidebar { background: var(--panel); border-right: 1px solid var(--border); display: flex; flex-direction: column; align-items: center; padding: 14px 0; gap: 10px; }
    .nav-btn { width: 44px; height: 44px; border-radius: 10px; border: 1px solid transparent; background: transparent; color: var(--muted); cursor: pointer; font-size: 11px; font-weight: 600; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; }
    .nav-btn.active, .nav-btn:hover { background: var(--panel-2); color: var(--text); border-color: var(--border); }
    .main { padding: 18px 22px; overflow-x: hidden; }
    .view { display: none; }
    .view.active { display: block; }
    .kpi-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(170px, 1fr)); gap: 12px; margin-bottom: 16px; }
    .kpi { background: var(--panel); border: 1px solid var(--border); border-radius: 10px; padding: 14px 16px; }
    .kpi-label { font-size: 12px; color: var(--muted); margin-bottom: 6px; }
    .kpi-val { font-size: 24px; font-weight: 700; }
    .c-pass { color: var(--pass); } .c-fail { color: var(--fail); } .c-skip { color: var(--skip); }
    .split { display: grid; grid-template-columns: 420px 1fr; gap: 16px; align-items: start; }
    @media (max-width: 1000px) { .split { grid-template-columns: 1fr; } }
    .list-pane { background: var(--panel); border: 1px solid var(--border); border-radius: 10px; overflow: hidden; }
    .filters { padding: 12px; border-bottom: 1px solid var(--border); display: flex; flex-direction: column; gap: 8px; }
    .search-input { width: 100%; padding: 8px 10px; border-radius: 6px; border: 1px solid var(--border); background: var(--panel-2); color: var(--text); font-size: 13px; }
    .pill-row { display: flex; flex-wrap: wrap; gap: 6px; }
    .filter-pill { padding: 4px 10px; border-radius: 999px; border: 1px solid var(--border); background: var(--panel-2); color: var(--muted); font-size: 11px; cursor: pointer; }
    .filter-pill.active { background: var(--accent); color: #fff; border-color: var(--accent); }
    .scenario-list { max-height: 70vh; overflow-y: auto; }
    .scenario-card { border-bottom: 1px solid var(--border); }
    .scenario-card.hidden { display: none; }
    .sc-header { width: 100%; text-align: left; background: transparent; border: none; color: inherit; padding: 12px 14px; cursor: pointer; }
    .scenario-card.active .sc-header, .sc-header:hover { background: var(--panel-2); }
    .sc-top { display: flex; align-items: center; gap: 6px; margin-bottom: 6px; font-size: 11px; }
    .sc-dur { margin-left: auto; color: var(--muted); font-size: 11px; }
    .sc-title { font-size: 13px; font-weight: 600; line-height: 1.35; }
    .sc-feature { font-size: 11px; color: var(--muted); margin-top: 3px; }
    .detail-pane { background: var(--panel); border: 1px solid var(--border); border-radius: 10px; padding: 18px; min-height: 460px; }
    .detail-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; }
    .detail-meta { font-size: 12px; color: var(--muted); }
    .badge { padding: 2px 8px; border-radius: 4px; font-size: 10px; font-weight: 700; text-transform: uppercase; }
    .badge-passed { background: rgba(16,185,129,.18); color: var(--pass); }
    .badge-failed { background: rgba(239,68,68,.18); color: var(--fail); }
    .badge-skipped { background: rgba(245,158,11,.18); color: var(--skip); }
    .story-chip { padding: 2px 7px; border-radius: 4px; font-size: 10px; background: rgba(59,130,246,.16); color: #60a5fa; font-weight: 600; }
    .browser-chip { padding: 2px 7px; border-radius: 4px; font-size: 10px; background: rgba(148,163,184,.16); color: var(--muted); font-weight: 600; }
    .tag-row { display: flex; flex-wrap: wrap; gap: 6px; margin: 10px 0 14px; }
    .tag-pill { padding: 2px 8px; border-radius: 999px; font-size: 11px; background: var(--panel-2); border: 1px solid var(--border); color: var(--muted); }
    .fail-banner { background: rgba(239,68,68,.1); border: 1px solid rgba(239,68,68,.35); border-radius: 8px; padding: 10px 12px; margin-bottom: 14px; }
    .fail-banner pre, .step-err { margin: 6px 0 0; white-space: pre-wrap; word-break: break-word; font-size: 12px; color: #fca5a5; font-family: Consolas, monospace; }
    .steps-list { display: flex; flex-direction: column; gap: 6px; }
    .step-row { background: var(--panel-2); border: 1px solid var(--border); border-radius: 6px; padding: 8px 10px; font-size: 13px; }
    .step-row.step-failed { border-color: rgba(239,68,68,.5); }
    .step-kw { font-weight: 700; color: #60a5fa; margin: 0 4px; }
    .step-table { width: 100%; border-collapse: collapse; margin-top: 8px; font-size: 12px; }
    .step-table th, .step-table td { border: 1px solid var(--border); padding: 4px 8px; text-align: left; }
    .att-strip { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 12px; margin-top: 10px; }
    .att-card { margin: 0; background: var(--panel-2); border: 1px solid var(--border); border-radius: 8px; padding: 8px; }
    .att-card img { width: 100%; max-height: 180px; object-fit: cover; border-radius: 4px; cursor: zoom-in; }
    .att-card figcaption { font-size: 11px; color: var(--muted); margin-top: 6px; }
    .dash-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(290px, 1fr)); gap: 16px; margin-bottom: 16px; }
    .card { background: var(--panel); border: 1px solid var(--border); border-radius: 10px; padding: 16px; }
    .card h3 { margin: 0 0 12px; font-size: 14px; }
    .donut-wrap { display: flex; align-items: center; gap: 18px; }
    .donut-svg { width: 116px; height: 116px; flex-shrink: 0; }
    .donut-pct { font-size: 18px; font-weight: 700; fill: var(--text); }
    .donut-sub { font-size: 10px; fill: var(--muted); }
    .data-table { width: 100%; border-collapse: collapse; font-size: 13px; }
    .data-table th, .data-table td { border-bottom: 1px solid var(--border); padding: 8px 10px; text-align: left; }
    .story-nav { display: grid; grid-template-columns: repeat(auto-fit, minmax(190px, 1fr)); gap: 10px; margin-bottom: 16px; }
    .story-nav-card { background: var(--panel); border: 1px solid var(--border); border-radius: 8px; padding: 10px 12px; text-decoration: none; color: var(--text); }
    .story-nav-card:hover, .story-link:hover { border-color: var(--accent); color: var(--accent); }
    .story-link { color: #60a5fa; text-decoration: none; font-weight: 600; }
    .sn-title { font-weight: 700; font-size: 13px; margin-bottom: 4px; }
    .sn-stats { font-size: 12px; color: var(--muted); }
    .empty-state { padding: 24px; color: var(--muted); text-align: center; }
    .lightbox { position: fixed; inset: 0; background: rgba(0,0,0,.86); display: none; align-items: center; justify-content: center; z-index: 100; padding: 24px; }
    .lightbox.open { display: flex; }
    .lightbox img { max-width: 95vw; max-height: 92vh; border-radius: 8px; }
  </style>
</head>
<body>
  <header class="topbar">
    <div class="brand">
      <div class="brand-badge">FC</div>
      <div>
        <h1>${escapeHtml(title)}</h1>
        <small>${escapeHtml(subtitle)} · Generated ${escapeHtml(generatedAt)}</small>
      </div>
      <span class="suite-pill suite-${suiteType}">${suiteType === 'passed' ? 'Passed Suite' : 'Failed Suite (Deliberate)'}</span>
    </div>
    <div class="top-actions">
      ${parentLink ? `<a class="btn" href="${escapeHtml(parentLink)}">← All Stories</a>` : ''}
      <button class="btn" onclick="toggleTheme()">Toggle Theme</button>
    </div>
  </header>

  <div class="shell">
    <aside class="sidebar">
      <button class="nav-btn active" onclick="switchView('tests', this)">Tests</button>
      <button class="nav-btn" onclick="switchView('dashboard', this)">Dash</button>
      <button class="nav-btn" onclick="switchView('tags', this)">Tags</button>
    </aside>

    <main class="main">
      <div class="kpi-grid">
        <div class="kpi"><div class="kpi-label">Total Scenarios</div><div class="kpi-val">${counts.total}</div></div>
        <div class="kpi"><div class="kpi-label">Passed</div><div class="kpi-val c-pass">${counts.passed}</div></div>
        <div class="kpi"><div class="kpi-label">Failed</div><div class="kpi-val c-fail">${counts.failed}</div></div>
        <div class="kpi"><div class="kpi-label">Pass Rate</div><div class="kpi-val">${passRate}%</div></div>
        <div class="kpi"><div class="kpi-label">Total Duration</div><div class="kpi-val">${formatDuration(counts.durationNs)}</div></div>
      </div>

      ${storyNavHtml}

      <section id="view-tests" class="view active">
        <div class="split">
          <div class="list-pane">
            <div class="filters">
              <input type="text" class="search-input" id="searchBox" placeholder="Search scenarios, features, tags..." oninput="applyFilters()" />
              <div class="pill-row">
                <button class="filter-pill active" onclick="setStatusFilter('all', this)">All (${counts.total})</button>
                <button class="filter-pill" onclick="setStatusFilter('passed', this)">Passed (${counts.passed})</button>
                <button class="filter-pill" onclick="setStatusFilter('failed', this)">Failed (${counts.failed})</button>
                <button class="filter-pill" onclick="setStatusFilter('skipped', this)">Skipped (${counts.skipped})</button>
              </div>
            </div>
            <div class="scenario-list" id="scenarioList">${scenarioItemsHtml}</div>
          </div>
          <div class="detail-pane" id="detailPane"></div>
        </div>
      </section>

      <section id="view-dashboard" class="view">
        <div class="dash-grid">
          <div class="card">
            <h3>Scenario Outcomes</h3>
            <div class="donut-wrap">
              ${renderDoughnutSvg(counts, 'Scenarios')}
              <div>
                <div>Total: <strong>${counts.total}</strong></div>
                <div class="c-pass">Passed: <strong>${counts.passed}</strong></div>
                <div class="c-fail">Failed: <strong>${counts.failed}</strong></div>
                <div class="c-skip">Skipped: <strong>${counts.skipped}</strong></div>
              </div>
            </div>
          </div>
          <div class="card">
            <h3>Step Outcomes</h3>
            <div class="donut-wrap">
              ${renderDoughnutSvg(stepCounts, 'Steps')}
              <div>
                <div>Total: <strong>${stepCounts.total}</strong></div>
                <div class="c-pass">Passed: <strong>${stepCounts.passed}</strong></div>
                <div class="c-fail">Failed: <strong>${stepCounts.failed}</strong></div>
                <div class="c-skip">Skipped: <strong>${stepCounts.skipped}</strong></div>
              </div>
            </div>
          </div>
          <div class="card">
            <h3>Environment Info</h3>
            <table class="data-table">
              <tr><th>Project</th><td>FirstCry E-Commerce BDD</td></tr>
              <tr><th>Browsers</th><td>${escapeHtml(browsersList)}</td></tr>
              <tr><th>Runner</th><td>CucumberJS + Playwright</td></tr>
              <tr><th>Node / OS</th><td>${escapeHtml(process.version)} / ${escapeHtml(os.platform())}</td></tr>
            </table>
          </div>
        </div>

        <div class="card">
          <h3>User Story Breakdown</h3>
          <table class="data-table">
            <thead><tr><th>User Story</th><th>Total</th><th>Passed</th><th>Failed</th><th>Skipped</th><th>Pass %</th><th>Duration</th></tr></thead>
            <tbody>${storySummaryRows || '<tr><td colspan="7">No story data available.</td></tr>'}</tbody>
          </table>
        </div>
      </section>

      <section id="view-tags" class="view">
        <div class="card">
          <h3>Tag Summary</h3>
          <table class="data-table">
            <thead><tr><th>Tag</th><th>Total</th><th>Passed</th><th>Failed</th><th>Skipped</th></tr></thead>
            <tbody>${tagSummaryRows || '<tr><td colspan="5">No tags available.</td></tr>'}</tbody>
          </table>
        </div>
      </section>
    </main>
  </div>

  <div class="lightbox" id="lightbox" onclick="this.classList.remove('open')">
    <img id="lightboxImg" src="" alt="Screenshot preview" />
  </div>

  <script>
    let currentStatus = 'all';
    function switchView(viewId, btn) {
      document.querySelectorAll('.view').forEach((v) => v.classList.remove('active'));
      document.querySelectorAll('.nav-btn').forEach((b) => b.classList.remove('active'));
      document.getElementById('view-' + viewId).classList.add('active');
      if (btn) btn.classList.add('active');
    }
    function selectScenario(idx) {
      document.querySelectorAll('.scenario-card').forEach((c) => c.classList.remove('active'));
      const card = document.querySelector('.scenario-card[data-index="' + idx + '"]');
      if (card) card.classList.add('active');
      const src = document.getElementById('detail-' + idx);
      const pane = document.getElementById('detailPane');
      if (src && pane) pane.innerHTML = src.innerHTML;
    }
    function setStatusFilter(status, btn) {
      currentStatus = status;
      document.querySelectorAll('.filter-pill').forEach((p) => p.classList.remove('active'));
      if (btn) btn.classList.add('active');
      applyFilters();
    }
    function applyFilters() {
      const q = (document.getElementById('searchBox').value || '').toLowerCase();
      document.querySelectorAll('.scenario-card').forEach((card) => {
        const matchesStatus = currentStatus === 'all' || card.dataset.status === currentStatus;
        const matchesSearch = !q || card.dataset.search.includes(q);
        card.classList.toggle('hidden', !(matchesStatus && matchesSearch));
      });
    }
    function toggleTheme() {
      const root = document.documentElement;
      root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    }
    function openLightbox(src) {
      document.getElementById('lightboxImg').src = src;
      document.getElementById('lightbox').classList.add('open');
    }
    if (document.getElementById('detail-0')) {
      selectScenario(0);
    } else {
      document.getElementById('detailPane').innerHTML = '<div class="empty-state">Select a scenario or execute tests to inspect step logs and screenshots.</div>';
    }
  </script>
</body>
</html>`;
}

/**
 * Load Cucumber JSON files from browser report folders and organize into story-wise Extent reports.
 * @param {object} options
 * @returns {{ outputRoot: string, stories: string[], totalScenarios: number }}
 */
function buildExtentSuite({ suiteType, outputRoot, sources, suiteTitle, suiteSubtitle }) {
  const storyFolders = discoverStoryFolders();
  fs.mkdirSync(outputRoot, { recursive: true });

  const allScenarios = [];
  const rawFeaturesByStory = {};

  for (const src of sources) {
    if (!fs.existsSync(src.jsonPath)) continue;
    let raw;
    try {
      raw = JSON.parse(fs.readFileSync(src.jsonPath, 'utf8'));
    } catch (err) {
      console.warn(`[Extent] Skipping unreadable JSON (${src.jsonPath}): ${err.message}`);
      continue;
    }
    if (!Array.isArray(raw)) continue;

    for (const feature of raw) {
      const story = extractStoryFromUri(feature.uri);
      if (!rawFeaturesByStory[story]) rawFeaturesByStory[story] = [];
      rawFeaturesByStory[story].push(feature);
    }
    allScenarios.push(...normalizeFeatures(raw, src.browser));
  }

  const allStoryNames = Array.from(
    new Set([...storyFolders, ...allScenarios.map((s) => s.story)])
  ).sort((a, b) => a.localeCompare(b));

  const storyLinks = [];
  for (const story of allStoryNames) {
    const storyDir = path.join(outputRoot, story);
    fs.mkdirSync(storyDir, { recursive: true });

    const storyScenarios = allScenarios.filter((s) => s.story === story);
    const storyRaw = rawFeaturesByStory[story] || [];
    fs.writeFileSync(path.join(storyDir, 'cucumber-report.json'), JSON.stringify(storyRaw, null, 2));

    const storyHtml = renderExtentHtml({
      title: `${suiteTitle} — ${story}`,
      subtitle: `${suiteSubtitle} (${story})`,
      suiteType,
      scenarios: storyScenarios,
      parentLink: '../index.html',
    });
    fs.writeFileSync(path.join(storyDir, 'extent-report.html'), storyHtml, 'utf8');

    const metrics = computeMetrics(storyScenarios);
    storyLinks.push({
      story,
      href: `./${story}/extent-report.html`,
      passed: metrics.counts.passed,
      failed: metrics.counts.failed,
      skipped: metrics.counts.skipped,
    });
  }

  const indexHtml = renderExtentHtml({
    title: suiteTitle,
    subtitle: suiteSubtitle,
    suiteType,
    scenarios: allScenarios,
    storyLinks,
  });
  fs.writeFileSync(path.join(outputRoot, 'index.html'), indexHtml, 'utf8');

  return {
    outputRoot,
    stories: allStoryNames,
    totalScenarios: allScenarios.length,
  };
}

/**
 * Generate both Passed (reports/extent-passed/<Story>/) and Failed (reports/extent-failed/<Story>/)
 * Extent Spark-style HTML reports.
 * @param {{ mode?: 'all' | 'passed' | 'failed', browsers?: string[] }} [opts]
 */
function generateExtentReports({ mode = 'all', browsers = DEFAULT_BROWSERS } = {}) {
  const result = {};

  if (mode === 'all' || mode === 'passed') {
    const passedSources = browsers.map((browser) => ({
      browser,
      jsonPath: path.join(REPORTS_ROOT, browser, 'cucumber-report.json'),
    }));
    const legacyPassed = path.join(REPORTS_ROOT, 'cucumber-report.json');
    if (fs.existsSync(legacyPassed)) {
      passedSources.push({ browser: 'default', jsonPath: legacyPassed });
    }
    result.passed = buildExtentSuite({
      suiteType: 'passed',
      outputRoot: EXTENT_PASSED_DIR,
      sources: passedSources,
      suiteTitle: 'FirstCry Extent Report — Passed Suite',
      suiteSubtitle: 'All User Stories (GuestProductDiscovery, GirlFashion, Parenting, ToysAndGaming)',
    });
    console.log(
      `[Extent] Passed report -> ${path.join(EXTENT_PASSED_DIR, 'index.html')} (${result.passed.totalScenarios} scenarios across ${result.passed.stories.length} stories)`
    );
  }

  if (mode === 'all' || mode === 'failed') {
    result.failed = buildExtentSuite({
      suiteType: 'failed',
      outputRoot: EXTENT_FAILED_DIR,
      sources: [
        {
          browser: 'chromium',
          jsonPath: path.join(REPORTS_ROOT, 'failed', 'cucumber-report.json'),
        },
      ],
      suiteTitle: 'FirstCry Extent Report — Failed Suite (@DeliberateFail)',
      suiteSubtitle: 'Deliberately Failed Verification Cases by User Story',
    });
    console.log(
      `[Extent] Failed report -> ${path.join(EXTENT_FAILED_DIR, 'index.html')} (${result.failed.totalScenarios} scenarios across ${result.failed.stories.length} stories)`
    );
  }

  return result;
}

if (require.main === module) {
  const args = process.argv.slice(2);
  const mode = args.includes('--failed')
    ? 'failed'
    : args.includes('--passed')
      ? 'passed'
      : 'all';
  generateExtentReports({ mode });
}

module.exports = {
  discoverStoryFolders,
  extractStoryFromUri,
  normalizeFeatures,
  computeMetrics,
  buildExtentSuite,
  generateExtentReports,
};
