# GirlFashion BDD Execution & Reporting Commands (PowerShell)

All commands below were tested on Windows PowerShell from the repository root (`c:\Users\rohan\Desktop\FirstCry - Copy`).

---

## 1. Run Feature / Single Scenario / Single Test Case

### Run the `GirlFashionFilters` feature (`@GirlFashion` + `@TS_GF_03` + `@Filters`)
```powershell
npx cucumber-js -p chromium --tags "@GirlFashion and @TS_GF_03 and @Filters"
```

### Run the entire `GirlFashion` story (all `GirlFashion*.feature` files)
```powershell
npx cucumber-js -p girl_fashion
```

### Run just ONE single Scenario
* **By scenario tag** (e.g. `TC_GF_03_02`):
  ```powershell
  npx cucumber-js -p chromium --tags "@TC_GF_03_02"
  ```
* **By exact `feature:line`** (uses `-p targeted` so Cucumber runs *only* that line):
  ```powershell
  npx cucumber-js -p targeted BDD/features/GirlFashion/GirlFashionFilters.feature:21
  ```

### Run the parameterized Scenario Outline (`@Parameterized @TC_GF_03_01`)
* **All 4 parameterized `Examples` rows (`0-3 Months`, `3-6 Months`, `2-3 Years`, `4-6 Years`):**
  ```powershell
  npx cucumber-js -p chromium --tags "@Parameterized and @TC_GF_03_01"
  ```
* **Just ONE single TC row inside that Scenario Outline** (using its line number in `Examples`):
  * `0-3 Months`:
    ```powershell
    npx cucumber-js -p targeted BDD/features/GirlFashion/GirlFashionFilters.feature:15
    ```
  * `3-6 Months`:
    ```powershell
    npx cucumber-js -p targeted BDD/features/GirlFashion/GirlFashionFilters.feature:16
    ```
  * `2-3 Years`:
    ```powershell
    npx cucumber-js -p targeted BDD/features/GirlFashion/GirlFashionFilters.feature:17
    ```
  * `4-6 Years`:
    ```powershell
    npx cucumber-js -p targeted BDD/features/GirlFashion/GirlFashionFilters.feature:18
    ```

---

## 2. Parallel vs Sequential Execution

* **Parallel (default = 3 workers, or custom worker count):**
  ```powershell
  npx cucumber-js -p chromium --tags "@GirlFashion and @TS_GF_03 and @Filters" --parallel 3
  ```
* **Sequential (1 worker at a time):**
  ```powershell
  npx cucumber-js -p chromium --tags "@Parameterized and @TC_GF_03_01" --parallel 1
  ```

---

## 3. Headed vs Headless Mode

* **Headless (default):**
  ```powershell
  $env:HEADLESS="true"; npx cucumber-js -p chromium --tags "@GirlFashion and @TS_GF_03 and @Filters"
  ```
* **Headed (visible browser window):**
  ```powershell
  $env:HEADLESS="false"; npx cucumber-js -p targeted BDD/features/GirlFashion/GirlFashionFilters.feature:21
  ```
  *(Or for the whole `GirlFashionFilters` feature in headed mode:)*
  ```powershell
  $env:HEADLESS="false"; npx cucumber-js -p chromium --tags "@GirlFashion and @TS_GF_03 and @Filters"
  ```

---

## 4. Cross-Browser Execution (`chromium`, `firefox`, `webkit`)

* **Run across all 3 browsers in parallel + auto-generate Extent reports:**
  ```powershell
  node BDD/utils/multiBrowserRunner.js --tags "@GirlFashion and @TS_GF_03 and @Filters"
  ```
  *(Single scenario across all 3 browsers:)*
  ```powershell
  node BDD/utils/multiBrowserRunner.js --tags "@TC_GF_03_02"
  ```
* **Run on one specific browser:**
  ```powershell
  npx cucumber-js -p chromium --tags "@GirlFashion and @TS_GF_03 and @Filters"
  npx cucumber-js -p firefox --tags "@GirlFashion and @TS_GF_03 and @Filters"
  npx cucumber-js -p webkit --tags "@GirlFashion and @TS_GF_03 and @Filters"
  ```

---

## 5. Generate & View Reports (Cucumber HTML/JSON + Extent HTML)

* **Cucumber HTML & JSON reports** are generated automatically on every run under:
  * `reports/chromium/cucumber-report.html` & `reports/chromium/cucumber-report.json`
  * `reports/firefox/cucumber-report.html` & `reports/firefox/cucumber-report.json`
  * `reports/webkit/cucumber-report.html` & `reports/webkit/cucumber-report.json`
* **Run `GirlFashionFilters` and generate Extent HTML reports in one command:**
  ```powershell
  npx cucumber-js -p chromium --tags "@GirlFashion and @TS_GF_03 and @Filters"; npm run test:extent:passed
  ```
* **Generate Extent reports separately from the latest JSON results:**
  ```powershell
  npm run test:extent:passed
  ```
* **Open reports directly in your browser (Windows):**
  ```powershell
  Start-Process "reports\chromium\cucumber-report.html"
  Start-Process "reports\extent-passed\GirlFashion\extent-report.html"
  Start-Process "reports\extent-passed\index.html"
  ```
