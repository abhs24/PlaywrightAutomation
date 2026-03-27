---
applyTo: '**'
---
# CreateAutomationScript with BDD Cucumber Framework - GitHub Copilot Instructions

This file provides step-by-step guidance for generating, validating, and fixing automation scripts based on manual test execution reports and test case requirements from C:\PLAYWRIGHT-AUTOMATION\BDD_MOSS\Manual_Test_Cases. The automation scripts should leverage the existing BDD Cucumber framework components.

## BDD Cucumber Framework Overview

The project uses a comprehensive BDD Cucumber framework located at `C:\PLAYWRIGHT-AUTOMATION\BDD_MOSS` with the following structure:

### Framework Components:

**1. Feature Files (`/Features/`)**
- `Honkong.feature` - Hong Kong specific test scenarios
- `MOSSAPWorkflow.feature` - MOSS AP workflow test scenarios  
- `MOSS_AP_Validation.feature` - MOSS AP validation scenarios
- `MOSS_AP_WorkflowValidation.feature` - Extended workflow validation

**2. Page Objects (`/pageObjects/`)**
- `POManager.js` - Central page object manager
- `AdjudicationPage.js` - Adjudication workflow pages
- `WaitingForDocsPage.js` - Waiting for docs functionality
- `SearchorderPage.js` - Order search functionality
- `MOSSNavigationPage.js` - MOSS application navigation
- `MOSSAPWorkflowPage.js` - MOSS AP workflow pages
- `MASS_WorkbenchPage.js` - Mass workbench operations
- `navigateAppPage.js` - General app navigation
- `MOSS_APPage.js` - MOSS AP main page

**3. Step Definitions (`/stepDefinations/`)**
- `MOSS_AP_Validation.steps.cjs` - MOSS AP validation steps
- `MOSS_AP_Workflow.steps.cjs` - MOSS AP workflow steps
- `HongKong.steps.cjs` - Hong Kong specific steps

**4. Utilities (`/utils/`)**
- `appUrls.properties` - Application URLs and configuration

**5. Manual Test Cases (`/Manul_Test_Cases`)**
- Contains manual test case documentation

---

## Step 1: Browser State Verification

- Check if there's an existing browser context or if a new one should be created.
- Playwright can work with existing browser sessions or create new ones as needed.
- Use CDP connection if specified in the test requirements, otherwise create fresh browser instances.

## Step 2: Automation Script Generation with BDD Integration

- Read test cases from `\tempFolder\manualTestCases` and execution report(s) from `\tempFolder\TestReport`.
- Use only the element locators and details from the execution report(s). **Do NOT invent or guess locators.**
- Generate automation scripts that integrate with the existing BDD Cucumber framework.

### Script Generation Options:

**Option A: Cucumber Feature File + Step Definitions**
- Create/update feature file in `C:\PLAYWRIGHT-AUTOMATION\BDD_MOSS\Features\`
- Implement corresponding step definitions in `C:\PLAYWRIGHT-AUTOMATION\BDD_MOSS\stepDefinations\`
- Utilize existing page objects from `C:\PLAYWRIGHT-AUTOMATION\BDD_MOSS\pageObjects\`

**Option B: Standalone Playwright Script (Fallback)**
- Generate standalone script in `tempFolder/tests/`
- File name: `AutomationScript_yyyyMMdd_HHmmss.spec.js` (use current date/time)
- Import and reuse page objects from BDD framework where applicable

### Framework Integration Requirements:
- **Leverage POManager**: Use `const { POManager } = require('../BDD_MOSS/pageObjects/POManager');`
- **Reuse Page Objects**: Import relevant page objects (AdjudicationPage, WaitingForDocsPage, SearchorderPage, etc.)
- **Follow BDD Patterns**: Use Given/When/Then structure even in standalone scripts
- **Configuration**: Utilize `appUrls.properties` for application URLs
- **Browser Context**: Integrate with existing browser management patterns

### Script Requirements:
- Implement all test steps from manual execution. **DO NOT** add extra steps.
- Keep code minimal and focused on test case requirements.
- **DO NOT** use unnecessary assertions - only assert critical validations mentioned in manual test steps.
- Use robust locator strategies from execution report (CSS selectors, data-testid, text-based locators).
- Follow existing naming conventions and code structure from BDD framework.

---

## ⚠️ CRITICAL REQUIREMENTS - MUST BE FOLLOWED ⚠️

### Assertion Rules (MANDATORY COMPLIANCE)
- **ONLY** add assertions that are explicitly mentioned in the original manual test case steps
- **DO NOT** add any assertions for:
  - Element presence unless specifically required by the test step
  - Page navigation unless the test step explicitly validates navigation
  - Text content unless the test step requires text validation
  - Page titles unless the test step specifically checks page titles
- **DO NOT** invent or add extra validation steps that are not part of the original manual test case
- **DO NOT** add assertions for steps that are purely navigational (clicking buttons, links, etc.) unless the test case explicitly requires validation
- If a test step says "Click on X" without mentioning any validation, implement ONLY the click action
- If a test step says "Verify Y is displayed" or "Check Z appears", THEN add the appropriate assertion

### Examples of What NOT to Add:
- ❌ `await expect(page).toHaveTitle(/Place Order/)` (unless test case requires title validation)
- ❌ `await expect(amountField).toBeVisible()` (unless test case requires element visibility check)
- ❌ `await expect(page).toHaveURL(/parentportal/)` (unless test case requires URL validation)

### Examples of What TO Add:
- ✅ If test case says "Verify user lands on home page" → Add URL or title assertion
- ✅ If test case says "Check that payment amount is $10" → Add amount validation assertion
- ✅ If test case says "Ensure Continue button is enabled" → Add button state assertion

**VIOLATION OF THESE RULES WILL RESULT IN SCRIPT REJECTION**

---

Example locator format from execution report:
```javascript
// Playwright locator examples:
await page.locator('button[data-testid="submit-btn"]').click();
await page.getByRole('button', { name: 'Submit' }).click();
await page.getByText('Continue').click();
await page.locator('#username').fill('testuser');
```

- **Do NOT** use console.log statements or debug logging in production code.
- **Do NOT** use emoticons in the code.
- Use ES6 module imports: `import { test, expect } from '@playwright/test';`

---

## Step 3: Execute and Validate the Script

- **Execute the Script:**

  **For BDD Cucumber Tests:**
  ```bash
  # Run all cucumber tests
  npm test
  
  # Run specific feature file
  npx cucumber-js Features/AutomationScript_yyyyMMdd_HHmmss.feature
  
  # Run tests with specific tags
  npx cucumber-js --tags '@automated'
  ```
  
  **For Standalone Playwright Scripts:**
  ```bash
  # Run specific test file
  npx playwright test AutomationScript_yyyyMMdd_HHmmss.spec.js
  
  # Run with specific browser
  npx playwright test AutomationScript_yyyyMMdd_HHmmss.spec.js --project=chromium
  
  # Run from BDD_MOSS directory if using page objects
  cd C:\PLAYWRIGHT-AUTOMATION\BDD_MOSS && npx playwright test ../tempFolder/tests/AutomationScript_yyyyMMdd_HHmmss.spec.js
  ```
    
  - If the script fails, identify and fix the issue (typically locator or timing issues).
  - **Do NOT** create a new script file when fixing issues; always update the existing script.
  - Ensure the script runs end-to-end without manual intervention.
  - For BDD tests, update step definitions or page objects as needed.
  - For standalone tests, ensure proper import paths for BDD framework components.

  **Only if** execution fails because of **dependency issues**, check below:
- **Dependency Management:**
  - Ensure `package.json` includes required Playwright dependencies.
  - If `node_modules` is missing or incomplete, run `npm install` from the project root.
  - Verify that `@playwright/test` and other essential dependencies are present.
- **Install Browsers (if needed):**
  - If browsers are not installed, run `npx playwright install` to install browser binaries.
  - For specific browsers: `npx playwright install chromium`


---

## Output Policy

- **Do NOT** produce any additional output except the file(s) in the specified format.
- All documentation and results must be written to the appropriate files as described above.

---

## Best Practices

- Always start with browser state verification as described in Step 1.
- Follow each step in the exact order; do not skip or reorder steps.
- **Leverage Existing BDD Framework**: Reuse existing page objects, step definitions, and utilities whenever possible.
- **Page Object Pattern**: Use POManager to access page objects consistently: `const poManager = new POManager(page);`
- **URL Configuration**: Use `appUrls.properties` for application URLs rather than hardcoding.
- **Naming Conventions**: Follow existing BDD framework naming patterns for consistency.
- **Import Paths**: Ensure correct relative paths when importing BDD framework components.
- Ensure all file outputs strictly follow the required format for traceability and auditability.
- Use only the locators and details from the manual execution report; do not guess or invent selectors.
- If a step does not result in an interacted element, document only the step logic.
- Maintain clean, production-quality code at all times.
- **CRITICAL**: Strictly adhere to the Assertion Rules in the "CRITICAL REQUIREMENTS" section above. Do not add any assertions that are not explicitly required by the original manual test case steps.

---

## Example Workflow

1. Verify browser state and Playwright setup
2. Read manual test case and execution report
3. Choose between BDD Cucumber feature creation or standalone script generation
4. For BDD approach:
   - Create feature file in `BDD_MOSS/Features/`
   - Implement step definitions in `BDD_MOSS/stepDefinations/`
   - Leverage existing page objects from `BDD_MOSS/pageObjects/`
5. For standalone approach:
   - Generate script in `tempFolder/tests/` 
   - Import required page objects from BDD framework
6. Execute using appropriate runner (Cucumber or Playwright)
7. Fix any issues in-place without creating new files
8. Ensure script runs successfully end-to-end with **ONLY** the assertions explicitly required by the manual test case steps

---

## Example Script Templates

### Option A: BDD Cucumber Feature + Step Definition

**Feature File (`Features/AutomationScript_yyyyMMdd_HHmmss.feature`):**
```cucumber
Feature: Automated Test from Manual Execution

  Scenario: Execute manual test case workflow
    Given the user navigates to "MOSS-AP" application
    When the user navigates to "Waiting for Docs" section
    And the user clicks on "To Be Worked On" link
    And the user opens order "A03250000FB"
    Then the workflow should complete successfully
```

**Step Definition (`stepDefinations/AutomationScript_steps.cjs`):**
```javascript
const { Given, When, Then } = require('@cucumber/cucumber');
const { POManager } = require('../pageObjects/POManager');
const { expect } = require('@playwright/test');

Given('the user navigates to {string} application', async function (appName) {
  this.poManager = new POManager(this.page);
  await this.poManager.mossNavigationPage.navigateToApplication(appName);
});

When('the user opens order {string}', async function (orderNumber) {
  await this.poManager.searchorderPage.searchForOrder(orderNumber);
  await this.poManager.searchorderPage.openOrder(orderNumber);
});

// Add validation only if explicitly mentioned in manual test case
Then('the workflow should complete successfully', async function () {
  // Only add assertions if manual test case explicitly requires validation
});
```

### Option B: Standalone Playwright Script with BDD Integration

```javascript
const { test, expect } = require('@playwright/test');
const { POManager } = require('../BDD_MOSS/pageObjects/POManager');

test('AutomationScript_yyyyMMdd_HHmmss', async ({ page }) => {
  // Initialize page object manager
  const poManager = new POManager(page);
  
  // Given: Navigate to application
  await poManager.mossNavigationPage.navigateToApplication('MOSS-AP');
  
  // When: Navigate to Waiting for Docs
  await poManager.waitingForDocsPage.navigateToWaitingForDocs();
  
  // And: Click To Be Worked On
  await poManager.waitingForDocsPage.clickToBeWorkedOn();
  
  // And: Open specific order
  await poManager.searchorderPage.searchForOrder('A03250000FB');
  await poManager.searchorderPage.openOrder('A03250000FB');
  
  // Then: Add validation only if explicitly mentioned in manual test case
  // await expect(page).toHaveURL(/expectedURL/); // Only if test case requires it
});
```
```

---

