# FirstCry Failed Scenarios — Allure Report Customizations

This document explains every Allure 3 (`allure` + `allure-cucumberjs` + `allure-js-commons`) customization implemented for the failed-scenarios report in `reports/allure-failed-report/`.

---

## 1. Visual & UI Customizations (`allurerc.mjs` & `BDD/assets/firstcry-qa-logo.svg`)

- **Custom Branded SVG Logo**: Configured `logo: './BDD/assets/firstcry-qa-logo.svg'` in `allurerc.mjs` (`plugins.awesome.options.logo`).
- **Split-Pane Layout & Theme**: Uses `layout: 'split'`, `theme: 'auto'` (respects OS light/dark mode), and `stepTreeExpansion: 'expand_failed_only'` so passing setup steps stay tidy while failed steps expand automatically.
- **Hierarchy Grouping**: Groups scenarios by `['parentSuite', 'suite', 'subSuite']` (`FirstCry BDD Automation` -> `<Feature Name>` -> `<BROWSER> - Deliberate Fail`).
- **Noise Reduction**: Sets `hideLabels: ['_fallbackTestCaseId']` to hide internal fallback IDs from the UI.
- **Charts & Timeline**: Enables `defaultChartsConfig` and `timeline: { minDuration: 0 }`.
- **History Trend**: Persists run history in `reports/allure-history.jsonl` (`appendHistory: true`, `historyLimit: 20`).

> **Note on `singleFile`:** `singleFile` is set to `false` because embedding `.webm` videos and full-page `.png` screenshots inline creates a huge HTML file. Open the report via `npm run test:allure:failed:open` (or `npx allure open ./reports/allure-failed-report`).

---

## 2. Environment Properties (`cucumber.js`)

`formatOptions.environmentInfo` generates `environment.properties` inside `reports/failed/allure-results/` with:
- `Project`: `FirstCry E-Commerce BDD Automation`
- `Environment`: `Live FirstCry Storefront`
- `Application_URL`: `https://www.firstcry.com`
- `Browser`: Active browser (`CHROMIUM`, `FIREFOX`, or `WEBKIT`)
- `Execution_Mode`: `Headed` or `Headless` (from `HEADLESS`)
- `Build`: `1.0.0`
- `QA_Engineer`: `Rohan`
- `Runner`: `CucumberJS + Playwright`
- `Node_Version` & `OS_Platform`

---

## 3. Custom Defect Categories (`cucumber.js`)

`formatOptions.categories` generates `categories.json` to classify failures into actionable buckets:
1. **Product Bugs & Assertion Mismatches** — Matches Playwright/assertion mismatches (`expect(received)`, `Expected asc`, `Expected desc`, `AssertionError`, `toContain`, `toBe`, `toEqual`, etc.) across `failed` and `broken` statuses.
2. **Data-Driven & Excel/CSV Issues** — Matches missing worksheets, invalid Excel cell refs, missing data files, or CSV/JSON/Excel parsing errors.
3. **Network & Environment Issues** — Matches `ERR_NAME_NOT_RESOLVED`, `ERR_INTERNET_DISCONNECTED`, `ECONNREFUSED`, and `net::ERR_*`.
4. **Timeout & Synchronization Issues** — Matches `Timeout <n>ms exceeded` and `timed out`.
5. **Locator & UI Interaction Errors** — Matches Playwright locator, selector, and visibility errors.

---

## 4. Metadata, Labels & Traceability Links (`BDD/Hooks/hooks.js`)

In `Before`, `applyAllureScenarioMetadata` attaches:
- **Behavior & Suite Hierarchy**: `epic`, `feature`, `story`, `parentSuite`, `suite`, `subSuite`.
- **Ownership & Environment Labels**: `owner`, `layer` (`E2E UI + BDD`), `browser`, `host` (`os.hostname()`), `severity` (`critical` / `normal` / `minor`), `testCase` (`TC_*`).
- **Execution Parameters**: `browser`, `environment`.
- **Links**:
  - **TMS Link**: Links `@TC_*` IDs to the repository search query (`TC: <id>`).
  - **Feature Source Link**: Links directly to the `.feature` file on GitHub (`Feature Spec on GitHub`).
  - **Demo Defect / Issue Link**: For `@DeliberateFail` scenarios, attaches an issue-tracker link (`Demo Defect: <id>`).

---

## 5. Failure Evidence & Attachments (`BDD/Hooks/hooks.js`)

The `After` hook is registered with `{ name: 'ALLURE_FIXTURE_IGNORE' }` so `allure-cucumberjs` binds all attachments directly to the test case (populating Allure 3's **Attachments** tab) rather than hiding them inside a `Tear down` fixture. For every failing scenario, `After` attaches:
1. **Full-Page Screenshot (`image/png`)**: Saved to `test-results/screenshots/<browser>/` and linked via `allure.attachmentPath` (plus a compact viewport screenshot via `this.attach` for Cucumber HTML/JSON).
2. **Execution Video (`video/webm`)**: Saved to `test-results/videos/<browser>/` and attached via `allure.attachmentPath` without inflating Cucumber's `JsonFormatter`.
3. **Failure Page Context (`application/json`)**: Captures `{ status, browser, url, title, error }` at the moment of failure.
4. **Browser Console & Page Errors (`text/plain`)**: Captures `[ERROR]`, `[WARNING]`, and `[PAGEERROR]` events emitted during the scenario.
5. **FirstCry HTTP 4xx/5xx Responses (`application/json`)**: Captures any FirstCry API/asset responses with HTTP status `>= 400`.
6. **Gherkin DataTables (`text/csv`)**: Automatically attached by `allure-cucumberjs` on scenarios using DataTables.

---

## 6. Rich HTML Descriptions (`BDD/Hooks/hooks.js`)

`allure.descriptionHtml` renders a formatted HTML card per scenario containing:
- **Test Objective** (explicitly explaining the 4-passing-steps + step-5 deliberate failure flow for `@DeliberateFail` scenarios)
- **Execution Metadata** (Feature, Scenario, Test Case ID, Browser, Host, Tags)

---

## 7. Isolation & Regeneration (`cucumber.js`, `BDD/utils/allureReportGenerator.js`, `package.json`)

- **Tag Isolation**: `baseConfig` excludes `@DeliberateFail` (`tags: 'not @DeliberateFail'`) so the 61 passing scenarios remain clean, while the `failed` profile runs only `@DeliberateFail` into `reports/failed/`.
- **Commands**:
  - Run failed scenarios: `npm run test:cucumber:failed`
  - Generate failed Allure report + this doc: `npm run test:allure:failed`
  - Open failed Allure report: `npm run test:allure:failed:open`
