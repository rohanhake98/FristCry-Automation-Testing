const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const { generateExtentReports } = require('./extentReportGenerator');
const { DEFAULT_BROWSERS } = require('../../tests/BaseLibrary/mediaHelpers');

const STORY_MAP = {
  guest_discovery: 'GuestProductDiscovery',
  girl_fashion: 'GirlFashion',
  nurserying: 'Nurserying',
  parenting: 'Parenting',
  search_test: 'SearchTest',
  toys_gaming: 'ToysAndGaming',
};

/**
 * Parse CLI arguments for storyRunner.
 * Usage:
 *   node BDD/utils/storyRunner.js <story_profile_or_folder> [--browser chromium|firefox|webkit|all] [--parallel 2] [--headed] [--tags "..."]
 */
function parseArgs(argv) {
  const args = argv.slice(2);
  let storyInput = '';
  let browserOpt = 'chromium';
  let parallel = process.env.PARALLEL || '2';
  let headed = false;
  let tags = '';

  for (let i = 0; i < args.length; i++) {
    const token = args[i];
    if (token === '--help' || token === '-h') {
      return { help: true };
    } else if (token === '--browser' && args[i + 1]) {
      browserOpt = args[++i].toLowerCase();
    } else if (token === '--parallel' && args[i + 1]) {
      parallel = args[++i];
    } else if (token === '--headed') {
      headed = true;
    } else if (token === '--tags' && args[i + 1]) {
      tags = args[++i];
    } else if (!token.startsWith('-') && !storyInput) {
      storyInput = token;
    }
  }

  return { help: false, storyInput, browserOpt, parallel, headed, tags };
}

/**
 * Resolve story profile name and folder name under BDD/features/.
 * @param {string} input
 * @returns {{ profile: string, folder: string } | null}
 */
function resolveStory(input) {
  if (!input) return null;
  const lower = input.toLowerCase();
  if (STORY_MAP[lower]) {
    return { profile: lower, folder: STORY_MAP[lower] };
  }
  const byFolder = Object.entries(STORY_MAP).find(
    ([, folder]) => folder.toLowerCase() === lower
  );
  if (byFolder) {
    return { profile: byFolder[0], folder: byFolder[1] };
  }
  return null;
}

/**
 * Safely read an existing Cucumber JSON array if valid, otherwise return [].
 * @param {string} jsonPath
 * @returns {any[]}
 */
function readExistingFeatures(jsonPath) {
  if (!fs.existsSync(jsonPath)) return [];
  try {
    const parsed = JSON.parse(fs.readFileSync(jsonPath, 'utf-8'));
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

/**
 * Merge newly executed feature/scenario results into existing Cucumber JSON features.
 * When `isTagFiltered` is true, only matching scenarios are replaced inside their features;
 * otherwise, the entire story folder's features are replaced while keeping other stories.
 */
function mergeFeatureArrays(previousAll, incoming, folder, isTagFiltered) {
  if (!isTagFiltered) {
    const kept = previousAll.filter((feature) => {
      const uri = String(feature.uri || '').replace(/\\/g, '/').toLowerCase();
      return !uri.includes(`bdd/features/${folder.toLowerCase()}/`);
    });
    return [...kept, ...incoming];
  }

  const byUri = new Map();
  const order = [];
  for (const feat of previousAll) {
    const key = String(feat.uri || '').replace(/\\/g, '/').toLowerCase();
    byUri.set(key, feat);
    order.push(key);
  }

  for (const incFeat of incoming) {
    const key = String(incFeat.uri || '').replace(/\\/g, '/').toLowerCase();
    const prevFeat = byUri.get(key);
    if (!prevFeat) {
      byUri.set(key, incFeat);
      order.push(key);
      continue;
    }

    const incElements = (incFeat.elements || []).filter((e) => e.type !== 'background');
    const replacedKeys = new Set(
      incElements.map((e) => `${e.id || ''}::${e.line || ''}::${e.name || ''}`)
    );
    const keptElements = (prevFeat.elements || []).filter((e) => {
      if (e.type === 'background') return true;
      const elKey = `${e.id || ''}::${e.line || ''}::${e.name || ''}`;
      return !replacedKeys.has(elKey);
    });
    byUri.set(key, {
      ...prevFeat,
      elements: [...keptElements, ...incElements],
    });
  }

  return order.map((key) => byUri.get(key));
}

/**
 * Run a single story for one browser and merge its Cucumber JSON into reports/<browser>/cucumber-report.json.
 */
function runStoryForBrowser({ profile, folder, browser, parallel, headed, tags }) {
  const reportDir = path.resolve(process.cwd(), 'reports', browser);
  const jsonPath = path.join(reportDir, 'cucumber-report.json');
  fs.mkdirSync(reportDir, { recursive: true });

  const previousAll = readExistingFeatures(jsonPath);

  const cucumberCli = path.resolve(
    process.cwd(),
    'node_modules',
    '@cucumber',
    'cucumber',
    'bin',
    'cucumber.js'
  );

  const cliArgs = [
    cucumberCli,
    '--profile',
    profile,
    '--parallel',
    String(parallel),
    '--format',
    'progress',
    '--format',
    `html:reports/${browser}/cucumber-report.html`,
    '--format',
    `json:reports/${browser}/cucumber-report.json`,
    '--world-parameters',
    JSON.stringify({ browser }),
  ];

  if (tags) {
    cliArgs.push('--tags', tags);
  }

  console.log(`\n[StoryRunner] Running ${folder} on ${browser} (parallel=${parallel}, headed=${headed})...`);
  const runResult = spawnSync(process.execPath, cliArgs, {
    cwd: process.cwd(),
    env: {
      ...process.env,
      BROWSER: browser,
      ...(headed ? { HEADLESS: 'false' } : {}),
    },
    stdio: 'inherit',
  });

  const currentStoryFeatures = readExistingFeatures(jsonPath);
  const merged = mergeFeatureArrays(previousAll, currentStoryFeatures, folder, Boolean(tags));
  fs.writeFileSync(jsonPath, JSON.stringify(merged, null, 2), 'utf-8');

  console.log(
    `[StoryRunner] Merged ${currentStoryFeatures.length} feature(s) from ${folder} into reports/${browser}/cucumber-report.json (total features in JSON: ${merged.length}).`
  );

  return runResult.status ?? 1;
}

function printHelp() {
  console.log(`
Run one user story at a time (sequentially across browsers if --browser all) and merge results into all reports.

Usage:
  npm run test:story -- <story> [--browser chromium|firefox|webkit|all] [--parallel 2] [--headed] [--tags "@Positive"]

Available <story> names:
  guest_discovery  (GuestProductDiscovery)
  girl_fashion     (GirlFashion)
  nurserying       (Nurserying)
  parenting        (Parenting)
  search_test      (SearchTest)
  toys_gaming      (ToysAndGaming)

Examples:
  npm run test:story -- guest_discovery
  npm run test:story -- girl_fashion --browser all --parallel 2
  npm run test:story -- search_test --headed
`);
}

(() => {
  const opts = parseArgs(process.argv);
  if (opts.help) {
    printHelp();
    process.exit(0);
  }

  const story = resolveStory(opts.storyInput);
  if (!story) {
    console.error(`[StoryRunner] Unknown or missing story "${opts.storyInput}".`);
    printHelp();
    process.exit(1);
  }

  const browsers =
    opts.browserOpt === 'all'
      ? DEFAULT_BROWSERS
      : DEFAULT_BROWSERS.includes(opts.browserOpt)
        ? [opts.browserOpt]
        : null;

  if (!browsers) {
    console.error(`[StoryRunner] Invalid --browser "${opts.browserOpt}". Use chromium, firefox, webkit, or all.`);
    process.exit(1);
  }

  let exitCode = 0;
  for (const browser of browsers) {
    const code = runStoryForBrowser({
      profile: story.profile,
      folder: story.folder,
      browser,
      parallel: opts.parallel,
      headed: opts.headed,
      tags: opts.tags,
    });
    if (code !== 0) {
      exitCode = code;
    }
  }

  try {
    generateExtentReports({ mode: 'passed' });
  } catch (err) {
    console.error('[Extent] Report generation failed:', err.message);
  }

  process.exit(exitCode);
})();
