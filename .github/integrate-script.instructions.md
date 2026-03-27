# Playwright Automation Framework - Integration Guide

This document provides comprehensive instructions for integrating generated automation test cases into the existing Playwright automation framework. The framework supports both BDD (Behavior-Driven Development) with Cucumber and standard Playwright test patterns using the Page Object Model (POM) design.

## Framework Overview

### Technology Stack
- **Test Framework**: Playwright v1.56.1
- **BDD Framework**: Cucumber v9.6.0
- **Programming Language**: JavaScript (CommonJS)
- **Assertion Library**: Chai
- **API Testing**: Axios
- **Reporting**: Cucumber HTML Reporter, Playwright HTML Reporter

### Framework Architecture

```
c:\PLAYWRIGHT-AUTOMATION/
├── BDD_MOSS/                    # BDD test structure
│   ├── Features/                # Gherkin feature files
│   ├── pageObjects/             # Page Object classes for BDD
│   ├── stepDefinations/         # Step definition files
│   └── utils/                   # Utility files (URLs, config)
├── pageobjects/                 # Page Object classes for standard tests
├── payloads/                    # API request templates (XML, JSON)
├── tests/                       # Standard Playwright tests
│   ├── Practice/               # Practice/example tests
│   ├── API/                    # API-only tests
│   └── UI/                     # UI-only tests
├── playwright-report/           # Test execution reports
├── test-results/               # Test artifacts and screenshots
└── playwright.config.js         # Playwright configuration
```

---

## Part 1: Integrating BDD (Cucumber) Tests

### Step 1: Create Feature Files

Place your Gherkin feature files in the `BDD_MOSS/Features/` directory.

**Feature File Template:**

```gherkin
Feature: [Feature Name]
  [Brief description of the feature]

  Background:
    Given the user navigates to "[APPLICATION_NAME]" application
    # Common setup steps for all scenarios

  Scenario: [Scenario Name]
    Given [precondition]
    When [action]
    Then [expected result]
    
  Scenario Outline: [Data-Driven Scenario Name]
    Given [precondition with <parameter>]
    When [action with <parameter>]
    Then [expected result with <parameter>]
    
    Examples:
      | parameter1 | parameter2 |
      | value1     | value2     |
      | value3     | value4     |
```

**Example - API + UI Test:**

```gherkin
Feature: Contract Management API and UI Validation

  Scenario: Create new contract via API and validate in UI
    Given the user gets "SOAP" request template having name as "AP/NewContract_HK"
    Then the user gets the xpath of "ReferenceNumber" from repository and sets the request node value as "12345"
    Then the user gets the xpath of "DBAName" from repository and sets the request node value as "Test_123"
    Then the user sets the standard request header parameters for "NewContract"
    Then the user sends the "POST" request to base URI
    Then the user verifies status code as "200"
    Then the user verifies response node "Status" value as "PreBoarding"
    When the user navigates to "MOSS-AP" application
    Then the user searches for contract with reference number
    And the user verifies contract status is "PreBoarding"
```

### Step 2: Create Page Objects for BDD

Create page object classes in `BDD_MOSS/pageObjects/` directory.

**Page Object Template:**

```javascript
class [PageName] {
  /**
   * @param {import('playwright').Page} page - Playwright page object
   */
  constructor(page) {
    this.page = page;
    
    // Define locators
    this.searchButton = page.locator('#search-btn');
    this.searchInput = page.locator('input[name="search"]');
    this.resultsTable = page.locator('.results-table');
  }

  /**
   * Navigate to specific section
   */
  async navigateToSection() {
    await this.page.waitForLoadState('networkidle');
    await this.searchButton.click();
  }

  /**
   * Search for item by text
   * @param {string} searchText - Text to search for
   */
  async searchForItem(searchText) {
    await this.searchInput.fill(searchText);
    await this.searchButton.click();
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Verify search results contain expected text
   * @param {string} expectedText - Expected text in results
   * @returns {Promise<boolean>}
   */
  async verifyResultsContain(expectedText) {
    await this.resultsTable.waitFor({ state: 'visible' });
    const text = await this.resultsTable.textContent();
    return text.includes(expectedText);
  }

  /**
   * Handle iframes if present
   */
  async navigateWithinFrame() {
    const frame = this.page
      .locator('frame[name="frameName"]')
      .contentFrame();
    await frame.locator('#element-id').click();
  }
}

module.exports = { [PageName] };
```

**Working with Multiple Iframes:**

```javascript
async navigateNestedFrames() {
  // Navigate through nested iframes
  const outerFrame = this.page
    .locator('frame[name="navigation"]')
    .contentFrame();
  
  const innerFrame = outerFrame
    .locator('iframe[name="WorkBenches"]')
    .contentFrame();
  
  await innerFrame.locator('a[id="tree_WorkGroupst48"]').click();
  await this.page.waitForLoadState('networkidle');
}
```

### Step 3: Update POManager

Add new page objects to `BDD_MOSS/pageObjects/POManager.js`:

```javascript
const AdjudicationPage = require('./AdjudicationPage');
const MassWorkbench = require('./MASS_WorkbenchPage');
const WaitingForDocsPage = require('./WaitingForDocsPage');
const SearchorderPage = require('./SearchorderPage');
const MOSSNavigationPage = require('./MOSSNavigationPage');
// ADD YOUR NEW PAGE OBJECT IMPORTS HERE
const YourNewPage = require('./YourNewPage');

class POManager {
  constructor(page) {
    this.page = page;
    this.adjudicationPage = new AdjudicationPage(page);
    this.waitingForDocsPage = new WaitingForDocsPage(page);
    this.massWorkbenchPage = new MassWorkbench(page);
    this.searchorderPage = new SearchorderPage(page);
    this.mossNavigationPage = new MOSSNavigationPage(page);
    // ADD YOUR NEW PAGE OBJECT INITIALIZATION HERE
    this.yourNewPage = new YourNewPage(page);
  }

  // ADD GETTER METHODS FOR NEW PAGE OBJECTS
  getYourNewPage() {
    return this.yourNewPage;
  }
}

module.exports = { POManager };
```

### Step 4: Create Step Definitions

Create step definition files in `BDD_MOSS/stepDefinations/` directory.

**Step Definition Template:**

```javascript
const { Given, When, Then, Before, After } = require('@cucumber/cucumber');
const { expect } = require('chai');
const { chromium } = require('playwright');
const { POManager } = require('../pageObjects/POManager');

// Shared context for test data
class TestDataStore {
  constructor() {
    this.values = {};
  }
  setValue(key, value) {
    this.values[key] = value;
  }
  getValue(key) {
    return this.values[key];
  }
}

const testDataStore = new TestDataStore();

// Browser and page setup
let browser;
let page;
let poManager;

Before(async function() {
  browser = await chromium.launch({ 
    headless: false,
    slowMo: 100 // Slow down actions for visibility
  });
  const context = await browser.newContext();
  page = await context.newPage();
  poManager = new POManager(page);
  this.page = page;
  this.poManager = poManager;
});

After(async function(scenario) {
  // Take screenshot on failure
  if (scenario.result.status === 'FAILED') {
    const screenshot = await page.screenshot();
    this.attach(screenshot, 'image/png');
  }
  await page.close();
  await browser.close();
});

// Navigation steps
Given('the user navigates to {string} application', async function(appName) {
  const navigationPage = poManager.getMOSSNavigationPage();
  await navigationPage.navigateToApplication(appName);
});

// UI Interaction steps
When('the user clicks on {string} button', async function(buttonName) {
  const yourPage = poManager.getYourNewPage();
  await yourPage.clickButton(buttonName);
});

When('the user enters {string} in {string} field', async function(text, fieldName) {
  const yourPage = poManager.getYourNewPage();
  await yourPage.enterText(fieldName, text);
});

// Validation steps
Then('the user should see {string} message', async function(expectedMessage) {
  const yourPage = poManager.getYourNewPage();
  const actualMessage = await yourPage.getMessage();
  expect(actualMessage).to.include(expectedMessage);
});

Then('the user verifies {string} is displayed', async function(elementName) {
  const yourPage = poManager.getYourNewPage();
  const isVisible = await yourPage.isElementVisible(elementName);
  expect(isVisible).to.be.true;
});

// API Testing steps
Given('the user gets {string} request template having name as {string}', function(requestType, templateName) {
  const fs = require('fs');
  const path = require('path');
  const xmlPath = path.resolve(__dirname, `../../payloads/${templateName}.xml`);
  this.requestPayload = fs.readFileSync(xmlPath, 'utf-8');
});

Then('the user sends the {string} request to base URI', { timeout: 30000 }, async function(method) {
  const axios = require('axios');
  const response = await axios.post(this.apiEndpoint, this.requestPayload, {
    headers: this.headers,
    auth: this.authConfig
  });
  this.response = response;
  console.log('Response status:', response.status);
});

Then('the user verifies status code as {string}', function(expectedStatusCode) {
  expect(this.response.status.toString()).to.equal(expectedStatusCode);
});
```

### Step 5: Configure Application URLs

Update `BDD_MOSS/utils/appUrls.properties` with your application URLs:

```properties
# Application URLs
MOSS-AP: https://username:password@server/path/index.html
MOSS: https://your-moss-url.com
YOUR_APP_NAME: https://your-app-url.com

# API Endpoints
API_BASE_URL: https://api.your-domain.com
SOAP_ENDPOINT: https://api.your-domain.com/service
```

### Step 6: Running BDD Tests

**Update package.json scripts:**

```json
{
  "scripts": {
    "test:bdd": "cucumber-js --require BDD_MOSS/stepDefinations/**/*.cjs --format json:cucumber-report.json",
    "test:bdd:tags": "cucumber-js --require BDD_MOSS/stepDefinations/**/*.cjs --tags '@smoke'",
    "test:bdd:report": "node generate-report.js"
  }
}
```

**Run commands:**

```bash
# Run all BDD tests
npm run test:bdd

# Run specific tags
npm run test:bdd:tags -- --tags "@smoke"
npm run test:bdd:tags -- --tags "@regression"

# Run specific feature file
npx cucumber-js BDD_MOSS/Features/YourFeature.feature --require BDD_MOSS/stepDefinations/**/*.cjs
```

---

## Part 2: Integrating Standard Playwright Tests

### Step 1: Create Page Objects

Create page object classes in `pageobjects/` directory (separate from BDD).

**Standard Page Object Template:**

```javascript
class YourPageName {
  /**
   * @param {import('playwright').Page} page
   */
  constructor(page) {
    this.page = page;
    this.url = 'https://your-app-url.com/page';
    
    // Locators
    this.usernameInput = page.locator('#username');
    this.passwordInput = page.locator('#password');
    this.loginButton = page.locator('button[type="submit"]');
    this.errorMessage = page.locator('.error-message');
    this.successMessage = page.locator('.success-message');
  }

  /**
   * Navigate to page
   */
  async goTo() {
    await this.page.goto(this.url);
  }

  /**
   * Perform login action
   * @param {string} username
   * @param {string} password
   */
  async login(username, password) {
    await this.usernameInput.fill(username);
    await this.passwordInput.fill(password);
    await this.loginButton.click();
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Verify error message is displayed
   * @returns {Promise<boolean>}
   */
  async isErrorDisplayed() {
    return await this.errorMessage.isVisible();
  }

  /**
   * Get error message text
   * @returns {Promise<string>}
   */
  async getErrorMessage() {
    return await this.errorMessage.textContent();
  }
}

module.exports = { YourPageName };
```

### Step 2: Update Standard POManager

Update `pageobjects/POManager.js` to include your new page objects:

```javascript
const { LoginPage } = require('./LoginPage.js');
const { DashboardPage } = require('./DashboardPage.js');
const { OrdersHistoryPage } = require('./OrdersHistoryPage.js');
const { OrdersReviewPage } = require('./OrdersReviewPage.js');
const { CartPage } = require('./CartPage.js');
// ADD YOUR NEW PAGE IMPORTS
const { YourPageName } = require('./YourPageName.js');

class POManager {
  constructor(page) {
    this.page = page;
    this.loginPage = new LoginPage(this.page);
    this.dashboardPage = new DashboardPage(this.page);
    this.ordersHistoryPage = new OrdersHistoryPage(this.page);
    this.ordersReviewPage = new OrdersReviewPage(this.page);
    this.cartPage = new CartPage(this.page);
    // ADD YOUR NEW PAGE INITIALIZATION
    this.yourPageName = new YourPageName(this.page);
  }

  getLoginPage() {
    return this.loginPage;
  }

  getCartPage() {
    return this.cartPage;
  }

  getDashboardPage() {
    return this.dashboardPage;
  }

  getOrdersHistoryPage() {
    return this.ordersHistoryPage;
  }

  getOrdersReviewPage() {
    return this.ordersReviewPage;
  }

  // ADD YOUR NEW GETTER METHOD
  getYourPageName() {
    return this.yourPageName;
  }
}

module.exports = { POManager };
```

### Step 3: Create Test Spec Files

Create test files in appropriate directories (`tests/UI/`, `tests/API/`, or `tests/Practice/`).

**Test Spec Template:**

```javascript
const { test, expect } = require('@playwright/test');
const { POManager } = require('../../pageobjects/POManager');

test.describe('Your Feature Test Suite', () => {
  let poManager;
  
  test.beforeEach(async ({ page }) => {
    poManager = new POManager(page);
  });

  test('Test Case: Verify user can login successfully', async ({ page }) => {
    // Arrange
    const username = "test@example.com";
    const password = "TestPassword123";
    
    // Act
    const loginPage = poManager.getLoginPage();
    await loginPage.goTo();
    await loginPage.login(username, password);
    
    // Assert
    const dashboardPage = poManager.getDashboardPage();
    await expect(page).toHaveURL(/dashboard/);
    await expect(dashboardPage.welcomeMessage).toBeVisible();
  });

  test('Test Case: Verify error message on invalid login', async ({ page }) => {
    // Arrange
    const username = "invalid@example.com";
    const password = "WrongPassword";
    
    // Act
    const loginPage = poManager.getLoginPage();
    await loginPage.goTo();
    await loginPage.login(username, password);
    
    // Assert
    await expect(loginPage.errorMessage).toBeVisible();
    const errorText = await loginPage.getErrorMessage();
    expect(errorText).toContain('Invalid credentials');
  });
});

// Data-driven test example
test.describe('Data-Driven Login Tests', () => {
  const testData = [
    { username: 'user1@test.com', password: 'pass1', expectedResult: 'success' },
    { username: 'user2@test.com', password: 'pass2', expectedResult: 'success' },
    { username: 'invalid@test.com', password: 'wrong', expectedResult: 'error' }
  ];

  testData.forEach(({ username, password, expectedResult }) => {
    test(`Login with ${username} should result in ${expectedResult}`, async ({ page }) => {
      const poManager = new POManager(page);
      const loginPage = poManager.getLoginPage();
      
      await loginPage.goTo();
      await loginPage.login(username, password);
      
      if (expectedResult === 'success') {
        await expect(page).toHaveURL(/dashboard/);
      } else {
        await expect(loginPage.errorMessage).toBeVisible();
      }
    });
  });
});
```

### Step 4: Running Standard Playwright Tests

**Update playwright.config.js for your needs:**

```javascript
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests/',
  timeout: 40 * 1000,
  expect: {
    timeout: 5000
  },
  
  // Retry failed tests
  retries: process.env.CI ? 2 : 0,
  
  // Parallel execution
  workers: process.env.CI ? 1 : undefined,
  
  // Reporter configuration
  reporter: [
    ['html', { outputFolder: 'playwright-report', open: 'never' }],
    ['json', { outputFile: 'test-results/results.json' }],
    ['junit', { outputFile: 'test-results/junit.xml' }]
  ],
  
  use: {
    browserName: 'chromium',
    headless: false,
    baseURL: process.env.BASE_URL || 'https://your-default-url.com',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    trace: 'retain-on-failure',
  },

  // Configure projects for different browsers
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
    },
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
    },
  ],
});
```

**Run commands:**

```bash
# Run all tests
npx playwright test

# Run specific test file
npx playwright test tests/UI/YourTest.spec.js

# Run tests in specific directory
npx playwright test tests/UI/

# Run with specific browser
npx playwright test --project=chromium

# Run in headed mode
npx playwright test --headed

# Run specific test by name
npx playwright test -g "login successfully"

# Debug mode
npx playwright test --debug

# Generate HTML report
npx playwright show-report
```

---

## Part 3: API Testing Integration

### Step 1: Create API Utility Class

Create `tests/utils/APIUtils.js`:

```javascript
const axios = require('axios');

class APIUtils {
  constructor(baseURL, authConfig = null) {
    this.baseURL = baseURL;
    this.authConfig = authConfig;
    this.defaultHeaders = {
      'Content-Type': 'application/json'
    };
  }

  /**
   * Send GET request
   * @param {string} endpoint
   * @param {object} headers
   * @returns {Promise<object>}
   */
  async get(endpoint, headers = {}) {
    try {
      const response = await axios.get(`${this.baseURL}${endpoint}`, {
        headers: { ...this.defaultHeaders, ...headers },
        auth: this.authConfig
      });
      return response;
    } catch (error) {
      console.error('GET request failed:', error.message);
      throw error;
    }
  }

  /**
   * Send POST request
   * @param {string} endpoint
   * @param {object} data
   * @param {object} headers
   * @returns {Promise<object>}
   */
  async post(endpoint, data, headers = {}) {
    try {
      const response = await axios.post(`${this.baseURL}${endpoint}`, data, {
        headers: { ...this.defaultHeaders, ...headers },
        auth: this.authConfig
      });
      return response;
    } catch (error) {
      console.error('POST request failed:', error.message);
      throw error;
    }
  }

  /**
   * Send SOAP request
   * @param {string} endpoint
   * @param {string} xmlPayload
   * @param {string} soapAction
   * @returns {Promise<object>}
   */
  async sendSOAPRequest(endpoint, xmlPayload, soapAction) {
    try {
      const response = await axios.post(`${this.baseURL}${endpoint}`, xmlPayload, {
        headers: {
          'Content-Type': 'text/xml',
          'SOAPAction': soapAction
        },
        auth: this.authConfig
      });
      return response;
    } catch (error) {
      console.error('SOAP request failed:', error.message);
      throw error;
    }
  }

  /**
   * Validate response status
   * @param {object} response
   * @param {number} expectedStatus
   */
  validateStatus(response, expectedStatus) {
    if (response.status !== expectedStatus) {
      throw new Error(`Expected status ${expectedStatus} but got ${response.status}`);
    }
  }

  /**
   * Extract value from XML response
   * @param {string} xmlString
   * @param {string} nodeName
   * @returns {string}
   */
  extractXMLNodeValue(xmlString, nodeName) {
    const regex = new RegExp(`<${nodeName}>(.*?)<\/${nodeName}>`);
    const match = xmlString.match(regex);
    return match ? match[1] : null;
  }
}

module.exports = { APIUtils };
```

### Step 2: Create API Test Spec

Create `tests/API/YourAPITest.spec.js`:

```javascript
const { test, expect } = require('@playwright/test');
const { APIUtils } = require('../utils/APIUtils');
const fs = require('fs');
const path = require('path');

test.describe('API Test Suite', () => {
  let apiUtils;

  test.beforeAll(() => {
    apiUtils = new APIUtils(
      'https://api.your-domain.com',
      {
        username: 'your-username',
        password: 'your-password'
      }
    );
  });

  test('Verify GET endpoint returns correct data', async () => {
    // Send request
    const response = await apiUtils.get('/api/users/1');
    
    // Validate status
    apiUtils.validateStatus(response, 200);
    
    // Validate response body
    expect(response.data).toHaveProperty('id', 1);
    expect(response.data).toHaveProperty('name');
  });

  test('Verify POST endpoint creates resource', async () => {
    // Prepare data
    const testData = {
      name: 'Test User',
      email: 'test@example.com'
    };
    
    // Send request
    const response = await apiUtils.post('/api/users', testData);
    
    // Validate
    apiUtils.validateStatus(response, 201);
    expect(response.data).toHaveProperty('id');
    expect(response.data.name).toBe(testData.name);
  });

  test('Verify SOAP request for contract creation', async () => {
    // Load XML template
    const xmlPath = path.resolve(__dirname, '../../payloads/NewContractRequest.xml');
    let xmlPayload = fs.readFileSync(xmlPath, 'utf-8');
    
    // Modify XML with dynamic data
    const referenceNumber = `REF_${Date.now()}`;
    xmlPayload = xmlPayload.replace(
      /<ReferenceNumber>.*<\/ReferenceNumber>/,
      `<ReferenceNumber>${referenceNumber}</ReferenceNumber>`
    );
    
    // Send SOAP request
    const response = await apiUtils.sendSOAPRequest(
      '/ContractService',
      xmlPayload,
      'http://ubapi.globalpay.com/IContractService2_3/NewContract'
    );
    
    // Validate
    apiUtils.validateStatus(response, 200);
    const status = apiUtils.extractXMLNodeValue(response.data, 'Status');
    expect(status).toBe('PreBoarding');
  });
});
```

---

## Part 4: Best Practices and Common Patterns

### 1. Wait Strategies

```javascript
// Wait for element to be visible
await page.locator('#element').waitFor({ state: 'visible' });

// Wait for network to be idle
await page.waitForLoadState('networkidle');

// Wait for specific condition
await page.waitForFunction(() => document.querySelector('#element').innerText.length > 0);

// Wait with timeout
await page.locator('#element').waitFor({ state: 'visible', timeout: 10000 });
```

### 2. Error Handling

```javascript
class YourPage {
  async performActionWithRetry(maxRetries = 3) {
    for (let i = 0; i < maxRetries; i++) {
      try {
        await this.element.click();
        return true;
      } catch (error) {
        console.log(`Attempt ${i + 1} failed: ${error.message}`);
        if (i === maxRetries - 1) throw error;
        await this.page.waitForTimeout(1000);
      }
    }
  }

  async safeClick(locator) {
    try {
      await locator.waitFor({ state: 'visible', timeout: 5000 });
      await locator.click();
    } catch (error) {
      console.error('Click failed:', error.message);
      // Take screenshot for debugging
      await this.page.screenshot({ 
        path: `error-screenshots/${Date.now()}.png` 
      });
      throw error;
    }
  }
}
```

### 3. Dynamic Data Generation

```javascript
class TestDataGenerator {
  static generateUniqueEmail() {
    return `test_${Date.now()}@example.com`;
  }

  static generateRandomString(length = 10) {
    return Math.random().toString(36).substring(2, length + 2);
  }

  static generateReferenceNumber() {
    const timestamp = Date.now();
    const random = Math.random().toString(36).substring(2, 8);
    return `REF_${timestamp}_${random}`;
  }
}
```

### 4. Assertions Best Practices

```javascript
// Use Playwright's built-in assertions
await expect(page.locator('#element')).toBeVisible();
await expect(page.locator('#element')).toHaveText('Expected Text');
await expect(page.locator('#element')).toHaveAttribute('class', 'active');

// Use Chai for complex validations
const { expect } = require('chai');
expect(actualValue).to.equal(expectedValue);
expect(array).to.include(expectedItem);
expect(object).to.have.property('key', 'value');
```

### 5. Taking Screenshots

```javascript
// In test spec
test('Test with screenshot', async ({ page }) => {
  await page.goto('https://example.com');
  await page.screenshot({ path: 'screenshots/homepage.png' });
  
  // Full page screenshot
  await page.screenshot({ 
    path: 'screenshots/fullpage.png', 
    fullPage: true 
  });
  
  // Element screenshot
  await page.locator('#element').screenshot({ 
    path: 'screenshots/element.png' 
  });
});

// On failure (in test hooks)
test.afterEach(async ({ page }, testInfo) => {
  if (testInfo.status !== testInfo.expectedStatus) {
    await page.screenshot({ 
      path: `screenshots/failure-${testInfo.title}.png` 
    });
  }
});
```

### 6. Working with iframes

```javascript
class PageWithIframes {
  async interactWithIframe() {
    // Single iframe
    const frame = this.page.frameLocator('iframe[name="frameName"]');
    await frame.locator('#element').click();
    
    // Nested iframes (Method 1 - frameLocator)
    const outerFrame = this.page.frameLocator('iframe[name="outer"]');
    const innerFrame = outerFrame.frameLocator('iframe[name="inner"]');
    await innerFrame.locator('#element').click();
    
    // Nested iframes (Method 2 - contentFrame)
    const outerFrameElement = this.page.locator('frame[name="outer"]');
    const outerContent = await outerFrameElement.contentFrame();
    const innerFrameElement = outerContent.locator('iframe[name="inner"]');
    const innerContent = await innerFrameElement.contentFrame();
    await innerContent.locator('#element').click();
  }
}
```

### 7. File Operations

```javascript
const fs = require('fs');
const path = require('path');

// Read JSON file
function readJSONFile(filename) {
  const filePath = path.resolve(__dirname, `../test-data/${filename}`);
  const content = fs.readFileSync(filePath, 'utf-8');
  return JSON.parse(content);
}

// Read XML file
function readXMLFile(filename) {
  const filePath = path.resolve(__dirname, `../payloads/${filename}`);
  return fs.readFileSync(filePath, 'utf-8');
}

// Write results to file
function writeResults(filename, data) {
  const filePath = path.resolve(__dirname, `../test-results/${filename}`);
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
}
```

---

## Part 5: Troubleshooting Common Issues

### Issue 1: Element Not Found

**Solution:**
```javascript
// Use explicit waits
await page.locator('#element').waitFor({ state: 'visible', timeout: 10000 });

// Use more flexible locators
const element = page.locator('button:has-text("Submit")');
const element = page.locator('[data-testid="submit-btn"]');
```

### Issue 2: Stale Element Reference

**Solution:**
```javascript
// Re-query the element each time
async clickWithRetry() {
  for (let i = 0; i < 3; i++) {
    try {
      await this.page.locator('#element').click();
      break;
    } catch (error) {
      if (i === 2) throw error;
      await this.page.waitForTimeout(500);
    }
  }
}
```

### Issue 3: Timeout Errors

**Solution:**
```javascript
// Increase timeout in config
export default defineConfig({
  timeout: 60 * 1000, // 60 seconds
  expect: {
    timeout: 10000 // 10 seconds for assertions
  }
});

// Or in specific test
test('Long running test', { timeout: 120000 }, async ({ page }) => {
  // test code
});
```

### Issue 4: Authentication Issues

**Solution:**
```javascript
// Store authentication state
test.beforeAll(async ({ browser }) => {
  const context = await browser.newContext();
  const page = await context.newPage();
  
  // Perform login
  await page.goto('https://app.com/login');
  await page.fill('#username', 'user');
  await page.fill('#password', 'pass');
  await page.click('#login');
  
  // Save state
  await context.storageState({ path: 'auth-state.json' });
});

// Use saved state
test('Test with auth', async ({ browser }) => {
  const context = await browser.newContext({
    storageState: 'auth-state.json'
  });
  const page = await context.newPage();
  // Now already logged in
});
```

---

## Part 6: CI/CD Integration

### GitHub Actions Example

Create `.github/workflows/playwright-tests.yml`:

```yaml
name: Playwright Tests

on:
  push:
    branches: [ main, develop ]
  pull_request:
    branches: [ main ]

jobs:
  test:
    runs-on: windows-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Install Playwright browsers
        run: npx playwright install --with-deps
      
      - name: Run Playwright tests
        run: npx playwright test
      
      - name: Upload test results
        if: always()
        uses: actions/upload-artifact@v3
        with:
          name: playwright-report
          path: playwright-report/
      
      - name: Upload screenshots
        if: failure()
        uses: actions/upload-artifact@v3
        with:
          name: test-screenshots
          path: test-results/
```

---

## Part 7: Maintenance and Updates

### Regular Maintenance Tasks

1. **Update dependencies monthly:**
   ```bash
   npm update
   npm audit fix
   ```

2. **Review and refactor page objects:**
   - Remove unused methods
   - Consolidate duplicate code
   - Update selectors if UI changes

3. **Update test data:**
   - Refresh credentials if expired
   - Update URLs for environment changes
   - Review and update test datasets

4. **Monitor flaky tests:**
   - Identify tests that fail intermittently
   - Add better waits and error handling
   - Consider using test retries for unstable environments

---

## Quick Start Checklist

- [ ] Create feature file in `BDD_MOSS/Features/` (for BDD tests)
- [ ] Create page objects in `BDD_MOSS/pageObjects/` or `pageobjects/`
- [ ] Update POManager with new page objects
- [ ] Create step definitions in `BDD_MOSS/stepDefinations/` (for BDD tests)
- [ ] Create test spec in `tests/` (for standard Playwright tests)
- [ ] Add application URLs to `utils/appUrls.properties`
- [ ] Add test data to `payloads/` or test data files
- [ ] Run tests to validate
- [ ] Review test results and screenshots
- [ ] Commit changes to version control

---

## Support and Resources

- **Playwright Documentation**: https://playwright.dev/
- **Cucumber.js Documentation**: https://github.com/cucumber/cucumber-js
- **Framework Issues**: Check `test-results/` for error logs and screenshots
- **Best Practices**: Refer to existing tests in `tests/Practice/` for examples

---

**Last Updated**: December 2025
**Framework Version**: 1.0.0
