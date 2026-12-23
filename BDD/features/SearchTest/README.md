
---

## 1. Run Feature / Single Scenario / Single Test Case

### Run the `TS_Search_01` feature (`@TS_Search_01` + `@REQ_SRCH_01`)
```powershell
npx cucumber-js -p chromium --tags "@TS_Search_01 and @REQ_SRCH_01"
```

### Run the entire `SearchTest` story (all 5 `TS_Search_*` feature files)
```powershell
npx cucumber-js -p search_test
```

### Run just ONE single Scenario
* **By scenario tag** (e.g. `TC_SRCH_001`):
  ```powershell
  npx cucumber-js -p chromium --tags "@TC_SRCH_001"
  ```
* **By exact `feature:line`** (uses `-p targeted` so Cucumber runs *only* that line):
  ```powershell
  npx cucumber-js -p targeted BDD/features/SearchTest/TS_Search_01_SearchBarUI.feature:11
  ```

### Run the parameterized Scenario Outline (`@TC_SRCH_004 @TC_SRCH_005 @TC_SRCH_006 @parameterized`)
* **All 4 parameterized `Examples` rows (`TC_SRCH_004`, `TC_SRCH_005`, `TC_SRCH_006`, `NEG_XSS_01`):**
  ```powershell
  npx cucumber-js -p chromium --tags "@TC_SRCH_004 and @TC_SRCH_005 and @TC_SRCH_006 and @parameterized"
  ```
* **Just ONE single TC row inside that Scenario Outline** (using its line number in `Examples`):
  * `TC_SRCH_004` (`baby`):
    ```powershell
    npx cucumber-js -p targeted BDD/features/SearchTest/TS_Search_01_SearchBarUI.feature:31
    ```
  * `TC_SRCH_005` (`12345`):
    ```powershell
    npx cucumber-js -p targeted BDD/features/SearchTest/TS_Search_01_SearchBarUI.feature:32
    ```
  * `TC_SRCH_006` (`@#$%`):
    ```powershell
    npx cucumber-js -p targeted BDD/features/SearchTest/TS_Search_01_SearchBarUI.feature:33
    ```

---

## 2. Parallel vs Sequential Execution

* **Parallel (default = 3 workers, or custom worker count):**
  ```powershell
  npx cucumber-js -p chromium --tags "@TS_Search_01 and @REQ_SRCH_01" --parallel 3
  ```
* **Sequential (1 worker at a time):**
  ```powershell
  npx cucumber-js -p chromium --tags "@TC_SRCH_004 and @TC_SRCH_005 and @TC_SRCH_006 and @parameterized" --parallel 1
  ```

---

## 3. Headed vs Headless Mode

* **Headless (default):**
  ```powershell
  $env:HEADLESS="true"; npx cucumber-js -p chromium --tags "@TS_Search_01 and @REQ_SRCH_01"
  ```
* **Headed (visible browser window):**
  ```powershell
  $env:HEADLESS="false"; npx cucumber-js -p targeted BDD/features/SearchTest/TS_Search_01_SearchBarUI.feature:11
  ```
  *(Or for the whole `TS_Search_01` feature in headed mode:)*
  ```powershell
  $env:HEADLESS="false"; npx cucumber-js -p chromium --tags "@TS_Search_01 and @REQ_SRCH_01"
  ```

---

## 4. Cross-Browser Execution (`chromium`, `firefox`, `webkit`)

* **Run across all 3 browsers in parallel + auto-generate Extent reports:**
  ```powershell
  node BDD/utils/multiBrowserRunner.js --tags "@TS_Search_01 and @REQ_SRCH_01"
  ```
  *(Single TC across all 3 browsers:)*
  ```powershell
  node BDD/utils/multiBrowserRunner.js --tags "@TC_SRCH_001"
  ```
* **Run on one specific browser:**
  ```powershell
  npx cucumber-js -p chromium --tags "@TS_Search_01 and @REQ_SRCH_01"
  npx cucumber-js -p firefox --tags "@TS_Search_01 and @REQ_SRCH_01"
  npx cucumber-js -p webkit --tags "@TS_Search_01 and @REQ_SRCH_01"
  ```

---

## 5. Generate & View Reports (Cucumber HTML/JSON + Extent HTML)

* **Cucumber HTML & JSON reports** are generated automatically on every run under:
  * `reports/chromium/cucumber-report.html` & `reports/chromium/cucumber-report.json`
  * `reports/firefox/cucumber-report.html` & `reports/firefox/cucumber-report.json`
  * `reports/webkit/cucumber-report.html` & `reports/webkit/cucumber-report.json`
* **Run `SearchTest` and generate Extent HTML reports in one command:**
  ```powershell
  npx cucumber-js -p chromium --tags "@TS_Search_01 and @REQ_SRCH_01"; npm run test:extent:passed
  ```
* **Generate Extent reports separately from the latest JSON results:**
  ```powershell
  npm run test:extent:passed
  ```
* **Open reports directly in your browser (Windows):**
  ```powershell
  Start-Process "reports\chromium\cucumber-report.html"
  Start-Process "reports\extent-passed\SearchTest\extent-report.html"
  Start-Process "reports\extent-passed\index.html"
  ```
