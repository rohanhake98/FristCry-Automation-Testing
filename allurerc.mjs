import { defineConfig, defaultChartsConfig } from 'allure';

export default defineConfig({
  name: 'FirstCry E2E Automation — Enterprise Quality Report',
  output: './reports/allure-report',
  historyPath: './reports/allure-history.jsonl',
  appendHistory: true,
  historyLimit: 20,
  hideLabels: ['_fallbackTestCaseId'],
  environments: {
    chromium: {
      name: 'Chromium',
      matcher: ({ labels }) => labels.some((l) => l.name === 'browser' && l.value === 'chromium'),
    },
    firefox: {
      name: 'Firefox',
      matcher: ({ labels }) => labels.some((l) => l.name === 'browser' && l.value === 'firefox'),
    },
    webkit: {
      name: 'WebKit',
      matcher: ({ labels }) => labels.some((l) => l.name === 'browser' && l.value === 'webkit'),
    },
  },
  categories: [
    {
      name: 'Product Bugs & Assertion Mismatches',
      messageRegex: '(expect\\(received\\)|Expected asc|Expected desc|Expected .* to contain|AssertionError|toBe|toContain|toEqual|toBeGreaterThan)',
      matchedStatuses: ['failed', 'broken'],
    },
    {
      name: 'Data-Driven & Excel/CSV Issues',
      messageRegex: '(Worksheet|Test data file not found|Invalid Excel cell reference|Empty value at cell|JSON|CSV|Excel)',
      matchedStatuses: ['failed', 'broken'],
    },
    {
      name: 'Network & Environment Issues',
      messageRegex: '(ERR_NAME_NOT_RESOLVED|ERR_INTERNET_DISCONNECTED|ECONNREFUSED|Could not resolve|net::ERR_)',
      matchedStatuses: ['broken', 'failed'],
    },
    {
      name: 'Timeout & Synchronization Issues',
      messageRegex: '(Timeout \\d+ms exceeded|timed out)',
      matchedStatuses: ['broken', 'failed'],
    },
    {
      name: 'Locator & UI Interaction Errors',
      messageRegex: '(locator|selector|waiting for|strict mode violation|not visible)',
      matchedStatuses: ['broken', 'failed'],
    },
  ],
  plugins: {
    awesome: {
      options: {
        reportName: 'FirstCry E2E Automation — Quality Report',
        singleFile: false,
        theme: 'auto',
        layout: 'split',
        logo: './BDD/assets/firstcry-qa-logo.svg',
        groupBy: ['parentSuite', 'suite', 'subSuite'],
        stepTreeExpansion: 'expand_failed_only',
        charts: defaultChartsConfig,
        timeline: {
          minDuration: 0,
        },
      },
    },
  },
});
