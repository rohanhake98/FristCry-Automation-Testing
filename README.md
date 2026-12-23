# FirstCry E-Commerce Automation Framework

Automated end-to-end test suite for **FirstCry (`https://www.firstcry.com`)** built with **CucumberJS (BDD)**, **Playwright**, **ExcelJS**, and **Cucumber JSON / HTML + Extent Spark HTML Reports**.

---

## 1. Project Structure

```text
├── BDD/
│   ├── Hooks/                  # Shared Playwright browser lifecycle & screenshot/video hooks
│   ├── utils/
│   │   ├── browserManager.js       # Browser engine, headless, slowMo & worker resolution
│   │   ├── dataReader.js           # JSON, CSV, Excel & dynamic multi-file/sheet/cell reader
│   │   ├── multiBrowserRunner.js   # Parallel multi-browser runner + Extent report builder
│   │   └── extentReportGenerator.js# Story-wise Extent Spark HTML generator (Passed & Failed)
│   ├── features/               # Gherkin feature files organized by user story
│   │   ├── GuestProductDiscovery/
│   │   ├── GirlFashion/
│   │   ├── Nurserying/
│   │   ├── Parenting/
│   │   ├── SearchTest/
│   │   └── ToysAndGaming/
│   ├── StepDefinitions/        # Story-scoped Cucumber step definitions
│   └── TestData/               # Story-scoped JSON, CSV & XLSX test data fixtures
├── tests/
│   ├── BaseLibrary/            # Shared Playwright wrappers, store actions & media helpers
│   ├── PageObjects/            # Story-scoped POM locators
│   ├── PageActions/            # Story-scoped POM action classes
│   └── TestScripts/            # Story-scoped Playwright Test (.spec.js) suites
├── reports/                    # Cucumber HTML/JSON, Extent (Passed/Failed) & Playwright reports
├── test-results/               # Browser-wise screenshots & videos (gitignored)
├── cucumber.js                 # Cucumber profiles & browser-wise HTML/JSON formatters
├── playwright.config.js        # Playwright projects (chromium, firefox, webkit) & reporters
└── package.json                # NPM test & report scripts
```

---

## 2. Initial Setup

```powershell
npm ci
npx playwright install
```

---

## 3. Quick All-In-One Command (Run Everything + Generate All Reports)

Run all **passing scenarios** across all 6 user stories, run the **5 `@DeliberateFail` scenarios**, and build **Extent (Passed & Failed, story-wise)** + **Cucumber HTML/JSON** reports:

```powershell
npx cucumber-js -p chromium; npx cucumber-js -p failed; npm run test:extent:generate
```

Run across **Chromium, Firefox & WebKit** + failed suite + Extent reports:

```powershell
npm run test:cucumber:multibrowser; npx cucumber-js -p failed; npm run test:extent:generate
```

---

## 4. Running Cucumber Tests by Profile

All profiles (except `failed`) automatically exclude `@DeliberateFail`.

### Browser Profiles
| Command | Description |
|---|---|
| `npm run test:cucumber` | Run default (`chromium`) profile |
| `npm run test:cucumber:chromium` | Run all scenarios on Chromium |
| `npm run test:cucumber:firefox` | Run all scenarios on Firefox |
| `npm run test:cucumber:webkit` | Run all scenarios on WebKit |
| `npm run test:cucumber:multibrowser` | Run Chromium, Firefox & WebKit in parallel + build Extent reports |
| `npm run test:cucumber:failed` | Run only `@DeliberateFail` scenarios into `reports/failed/` |

### User Story Profiles
| Command | Story Folder |
|---|---|
| `npx cucumber-js -p guest_discovery` | `BDD/features/GuestProductDiscovery/` |
| `npx cucumber-js -p girl_fashion` | `BDD/features/GirlFashion/` |
| `npx cucumber-js -p nurserying` | `BDD/features/Nurserying/` |
| `npx cucumber-js -p parenting` | `BDD/features/Parenting/` |
| `npx cucumber-js -p search_test` | `BDD/features/SearchTest/` |
| `npx cucumber-js -p toys_gaming` | `BDD/features/ToysAndGaming/` |

### Category Profiles (Built into `cucumber.js`)
| Command | Tags Included |
|---|---|
| `npx cucumber-js -p positive` | `@Positive` |
| `npx cucumber-js -p negative` | `@Negative` |
| `npx cucumber-js -p static` | `@Static` |
| `npx cucumber-js -p parameterized` | `@Parameterized` |
| `npx cucumber-js -p datadriven` | `@DataDrivenJSON or @DataDrivenCSV or @DataDrivenExcel` |
| `npx cucumber-js -p excel` | `@DataDrivenExcel` |

---

## 5. Running Cucumber Tests Using Tags (`--tags`)

### Common Scenario Type Tags
```powershell
# Positive / Negative / Boundary / Static / Parameterized / Integration
npx cucumber-js -p chromium --tags "@Positive"
npx cucumber-js -p chromium --tags "@Negative"
npx cucumber-js -p chromium --tags "@Boundary"
npx cucumber-js -p chromium --tags "@Static"
npx cucumber-js -p chromium --tags "@Parameterized or @Parametric"
npx cucumber-js -p chromium --tags "@Integration"

# Data-driven flavors (JSON, CSV, Excel, Dynamic Excel)
npx cucumber-js -p chromium --tags "@DataDrivenJSON"
npx cucumber-js -p chromium --tags "@DataDrivenCSV"
npx cucumber-js -p chromium --tags "@DataDrivenExcel"
npx cucumber-js -p chromium --tags "@DynamicExcel"
npx cucumber-js -p chromium --tags "@DataDriven or @DataDrivenExcel or @DynamicExcel"

# Deliberate failure verification suite
npx cucumber-js -p failed --tags "@DeliberateFail"
```

### Feature / Suite Tags
```powershell
# GuestProductDiscovery
npx cucumber-js -p chromium --tags "@TS_BATH_MIX_10 and not @DeliberateFail"
npx cucumber-js -p chromium --tags "@TS_LOCATION_PINCODE and not @DeliberateFail"
npx cucumber-js -p chromium --tags "@TS_SORT_ORDER and not @DeliberateFail"
npx cucumber-js -p chromium --tags "@TS_SUBFILTER_SEARCH and not @DeliberateFail"

# GirlFashion
npx cucumber-js -p chromium --tags "@GirlFashion"
npx cucumber-js -p chromium --tags "@TS_GF_01 or @TS_GF_02 or @TS_GF_03 or @TS_GF_04 or @TS_GF_05"
npx cucumber-js -p chromium --tags "@TS_GF_ENTRY_01 or @TS_GF_ROUTES_02"

# Parenting
npx cucumber-js -p chromium --tags "@TS_BabyNames_01 or @TS_BabyNames_02 or @TS_BabyNames_03 or @TS_BabyNames_04 or @TS_Parenting_03"

# SearchTest
npx cucumber-js -p search_test --tags "@Positive"

# ToysAndGaming
npx cucumber-js -p chromium --tags "@Toys or @Club or @Footwear or @Franchisee or @Gift"
```

### Individual Test Case Tags
```powershell
npx cucumber-js -p chromium --tags "@TC_BATH_11"
npx cucumber-js -p chromium --tags "@TC_NURSERY_11_10"
npx cucumber-js -p chromium --tags "@TC_LOC_01_02"
npx cucumber-js -p chromium --tags "@TC_SORT_04_07"
npx cucumber-js -p chromium --tags "@TC_SUBF_09_01"
npx cucumber-js -p chromium --tags "@TC_GF_01_01"
npx cucumber-js -p chromium --tags "@TC_BN_01"

# Combine multiple test cases
npx cucumber-js -p chromium --tags "@TC_BATH_10 or @TC_BATH_11"
npx cucumber-js -p chromium --tags "@TC_LOC_01_02 or @TC_SORT_04_07"
```

### Multi-Browser Run with Tags
```powershell
node BDD/utils/multiBrowserRunner.js --tags "@TC_BATH_11"
node BDD/utils/multiBrowserRunner.js --tags "@DataDrivenExcel"
```

---

## 6. Headed Mode, Slow Motion, Browser & Worker Controls (PowerShell)

Controlled via environment variables in `BDD/utils/browserManager.js`:

| Variable | Values | Default | Purpose |
|---|---|---|---|
| `HEADLESS` | `true` / `false` | `true` | Set `false` to watch the browser UI |
| `SLOW_MO` | milliseconds (e.g. `300`) | `0` | Slow down Playwright actions |
| `PARALLEL` | integer (e.g. `1`, `3`, `5`) | `3` | Cucumber parallel worker count |
| `BROWSER` | `chromium` / `firefox` / `webkit` | `chromium` | Override browser for single run |
| `BROWSERS` | comma list (e.g. `chromium,firefox`) | `chromium,firefox,webkit` | Subset for `multiBrowserRunner.js` |

### Examples (PowerShell)
```powershell
# Run failed suite in headed mode with 300ms slow-mo
$env:HEADLESS="false"; $env:SLOW_MO="300"; npx cucumber-js -p failed; Remove-Item Env:HEADLESS,Env:SLOW_MO

# Run a single tag headed on Firefox
$env:HEADLESS="false"; $env:BROWSER="firefox"; npx cucumber-js --tags "@TC_BATH_11"; Remove-Item Env:HEADLESS,Env:BROWSER

# Run Chromium & Firefox only via multiBrowserRunner
$env:BROWSERS="chromium,firefox"; node BDD/utils/multiBrowserRunner.js --tags "@DataDrivenExcel"; Remove-Item Env:BROWSERS

# Run sequentially with 1 worker
$env:PARALLEL="1"; npx cucumber-js -p chromium --tags "@TS_SORT_ORDER and not @DeliberateFail"; Remove-Item Env:PARALLEL
```

---

## 7. Running Playwright POM Tests (`.spec.js`)

| Command | Description |
|---|---|
| `npm run test:playwright` | Run all POM specs across Chromium, Firefox & WebKit |
| `npm run test:playwright:chromium` | Run all POM specs on Chromium |
| `npm run test:playwright:firefox` | Run all POM specs on Firefox |
| `npm run test:playwright:webkit` | Run all POM specs on WebKit |
| `npx playwright test --project=chromium --headed` | Run Chromium POM specs in headed mode |
| `npx playwright test -g "TC_BATH_11"` | Filter specs by test title across all 3 browsers |
| `npx playwright test tests/TestScripts/GuestProductDiscovery/BathModule.spec.js --project=chromium` | Run a single `.spec.js` file |
| `npx playwright test --list --project=chromium` | List discovered Playwright tests without executing |

---

## 8. Generating & Opening Reports (JSON, HTML & Extent)

### Generate Extent Spark HTML Reports
| Command | Output |
|---|---|
| `npm run test:extent:generate` | Generates `reports/extent-passed/` & `reports/extent-failed/` with story subfolders |
| `npm run test:extent:passed` | Generates `reports/extent-passed/` only |
| `npm run test:extent:failed` | Generates `reports/extent-failed/` only |
| `npm run test:reports:generate` | Alias for generating all Extent reports |

### Open Reports

#### 1. Extent Spark HTML Reports *(open directly in any browser via `file://`)*
- **All Stories (Passed Suite):** `reports/extent-passed/index.html`
- **All Stories (Failed Suite):** `reports/extent-failed/index.html`
- **Per-Story Reports:** `reports/extent-passed/<Story>/extent-report.html` and `reports/extent-failed/<Story>/extent-report.html` (`GuestProductDiscovery`, `GirlFashion`, `Nurserying`, `Parenting`, `SearchTest`, `ToysAndGaming`)

```powershell
Start-Process .\reports\extent-passed\index.html
Start-Process .\reports\extent-failed\index.html
```

#### 2. Cucumber HTML & JSON Reports
- **Cucumber HTML (opens directly):** `reports/<browser>/cucumber-report.html` (and `reports/failed/cucumber-report.html`)
- **Cucumber JSON:** `reports/<browser>/cucumber-report.json` (and `reports/failed/cucumber-report.json`)

```powershell
Start-Process .\reports\chromium\cucumber-report.html
```

#### 3. Playwright HTML Report
```powershell
npx playwright show-report reports/playwright/combined
```

#### 4. Screenshots & Videos (Browser-Wise)
- **Screenshots:** `test-results/screenshots/<browser>/`
- **Videos:** `test-results/videos/<browser>/`
