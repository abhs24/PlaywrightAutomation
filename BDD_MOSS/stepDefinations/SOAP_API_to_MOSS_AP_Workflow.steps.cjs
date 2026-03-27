const { Given, When, Then, Before, After } = require('@cucumber/cucumber');
const { expect } = require('chai');
const { chromium } = require('playwright');
const { POManager } = require('../pageObjects/POManager');
const { globalVariables } = require('../utils/GlobalVariables');
const fs = require('fs');
const path = require('path');
const { spawn, exec } = require('child_process');

// Test data store for scenario-specific data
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
let chromeProcess;

// Function to check if Chrome debugging is running
async function isChromeDebuggingRunning() {
  return new Promise((resolve) => {
    const { exec } = require('child_process');
    exec('netstat -an | findstr :9222', (error, stdout) => {
      resolve(stdout.includes(':9222'));
    });
  });
}

// Function to start Chrome with debugging
async function startChromeWithDebugging() {
  return new Promise((resolve, reject) => {
    const chromePath = process.env.CHROME_PATH || 
      'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
    
    chromeProcess = spawn(chromePath, [
      '--remote-debugging-port=9222',
      '--disable-web-security',
      '--user-data-dir=C:\\temp\\chrome_debug',
      '--disable-features=VizDisplayCompositor'
    ], { detached: true });

    // Wait a bit for Chrome to start
    setTimeout(() => resolve(), 3000);
  });
}

Before(async function() {
  try {
    // Check if Chrome debugging is already running
    const isRunning = await isChromeDebuggingRunning();
    
    if (!isRunning) {
      console.log('🚀 Starting Chrome with remote debugging...');
      await startChromeWithDebugging();
    }
    
    // Configure browser to connect to Chrome session with debugging
    browser = await chromium.connectOverCDP('http://localhost:9222');
    const context = browser.contexts()[0] || await browser.newContext();
    const pages = context.pages();
    page = pages[0] || await context.newPage();
  
    poManager = new POManager(page);
    this.page = page;
    this.poManager = poManager;
    this.testDataStore = testDataStore;
    
    console.log('🚀 Test setup completed - Browser and POM initialized');
  } catch (error) {
    console.error('❌ Failed to setup browser:', error.message);
    throw error;
  }
});

After(async function(scenario) {
  // Take screenshot on failure
  if (scenario.result.status === 'FAILED') {
    try {
      const screenshot = await page.screenshot();
      this.attach(screenshot, 'image/png');
      
      // Save error details to file
      const errorFilePath = path.join(__dirname, '../../tempFolder', `failed_${scenario.pickle.name.replace(/[^a-zA-Z0-9]/g, '_')}_response.xml`);
      const errorDetails = {
        scenarioName: scenario.pickle.name,
        status: scenario.result.status,
        errorMessage: scenario.result.message || 'Test failed',
        globalVariables: globalVariables.getAllVariables(),
        timestamp: new Date().toISOString()
      };
      fs.writeFileSync(errorFilePath, JSON.stringify(errorDetails, null, 2));
      console.log(`❌ Error details saved to: ${errorFilePath}`);
    } catch (error) {
      console.log('Failed to capture failure details:', error);
    }
  }
  
  // Save GlobalVariables after each scenario
  globalVariables.saveToFile('tempFolder/GlobalVariables.json');
  
  console.log('🏁 Test cleanup completed');
});

// ========== SOAP API RELATED STEPS ==========

Given('the SOAP API endpoint is configured', async function() {
  const soapAPIPage = poManager.getSOAPAPIPage();
  
  // Test connectivity first
  await soapAPIPage.testConnectivity();
  
  expect(soapAPIPage.soapEndpoint).to.include('gpapi.qa.globalpay.com');
  expect(soapAPIPage.username).to.not.be.empty;
  expect(soapAPIPage.password).to.not.be.empty;
  console.log('✅ SOAP API endpoint configuration verified');
});

Given('the GlobalVariables are reset for new test execution', function() {
  globalVariables.resetVariables();
  console.log('🔄 GlobalVariables reset for new test execution');
});

Given('I load the SOAP API XML payload from {string}', async function(xmlFileName) {
  const soapAPIPage = poManager.getSOAPAPIPage();
  await soapAPIPage.loadXMLPayload();
  testDataStore.setValue('xmlFileName', xmlFileName);
  console.log(`📄 Loaded XML payload: ${xmlFileName}`);
});

When('I generate a unique reference number and update the XML payload', async function() {
  const soapAPIPage = poManager.getSOAPAPIPage();
  const referenceNumber = soapAPIPage.generateReferenceNumber();
  soapAPIPage.updateXMLPayloadWithReferenceNumber();
  
  testDataStore.setValue('generatedReferenceNumber', referenceNumber);
  globalVariables.setVariable('REFERENCE_NUMBER', referenceNumber);
  console.log(`🔢 Generated reference number: ${referenceNumber}`);
});

When('I execute SOAP API POST request to the contract service endpoint', { timeout: 70000 }, async function() {
  const soapAPIPage = poManager.getSOAPAPIPage();
  
  try {
    await soapAPIPage.sendSOAPRequest();
    console.log('✅ SOAP API POST request executed successfully');
  } catch (error) {
    console.error('❌ SOAP API POST request failed:', error.message);
    console.error('❌ Error details:', error);
    throw error;
  }
});

Then('the SOAP API response should be successful', function() {
  const soapAPIPage = poManager.getSOAPAPIPage();
  expect(soapAPIPage.apiResponse).to.not.be.null;
  expect(soapAPIPage.apiResponse.status).to.equal(200);
  console.log('✅ SOAP API response is successful');
});

Then('the response should contain ControlNumber and Status', function() {
  const soapAPIPage = poManager.getSOAPAPIPage();
  expect(soapAPIPage.controlNumber).to.not.be.null;
  expect(soapAPIPage.controlNumber).to.not.be.empty;
  expect(soapAPIPage.status).to.not.be.null;
  expect(soapAPIPage.status).to.not.be.empty;
  console.log(`✅ Response contains ControlNumber: ${soapAPIPage.controlNumber} and Status: ${soapAPIPage.status}`);
});

When('I store the ControlNumber and Status in GlobalVariables', function() {
  const soapAPIPage = poManager.getSOAPAPIPage();
  soapAPIPage.storeResponseDataInGlobalVariables();
  console.log('💾 ControlNumber and Status stored in GlobalVariables');
});

Then('the GlobalVariables should contain SOAP API response data', function() {
  const soapAPIPage = poManager.getSOAPAPIPage();
  const isValid = soapAPIPage.validateGlobalVariablesData();
  expect(isValid).to.be.true;
  console.log('✅ GlobalVariables validation successful');
});

// ========== GLOBALVARIABLES VALIDATION STEPS ==========

Given('the SOAP API has been executed successfully', function() {
  const controlNumber = globalVariables.getVariable('CONTROL_NUMBER');
  const status = globalVariables.getVariable('STATUS');
  expect(controlNumber).to.not.be.null;
  expect(status).to.not.be.null;
  console.log('✅ SOAP API execution verified from GlobalVariables');
});

When('I retrieve data from GlobalVariables', function() {
  const responseData = globalVariables.getSOAPResponseData();
  testDataStore.setValue('retrievedResponseData', responseData);
  console.log('📋 Data retrieved from GlobalVariables');
});

Then('the ControlNumber should be available in GlobalVariables', function() {
  const controlNumber = globalVariables.getVariable('CONTROL_NUMBER');
  expect(controlNumber).to.not.be.null;
  expect(controlNumber).to.not.be.empty;
  console.log(`✅ ControlNumber available: ${controlNumber}`);
});

Then('the Status should be available in GlobalVariables', function() {
  const status = globalVariables.getVariable('STATUS');
  expect(status).to.not.be.null;
  expect(status).to.not.be.empty;
  console.log(`✅ Status available: ${status}`);
});

Then('the ReferenceNumber should be available in GlobalVariables', function() {
  const referenceNumber = globalVariables.getVariable('REFERENCE_NUMBER');
  expect(referenceNumber).to.not.be.null;
  expect(referenceNumber).to.not.be.empty;
  console.log(`✅ ReferenceNumber available: ${referenceNumber}`);
});

// ========== MOSS AP APPLICATION NAVIGATION STEPS ==========

Given('the SOAP API response data is stored in GlobalVariables', function() {
  const hasData = globalVariables.hasVariable('CONTROL_NUMBER') && 
                 globalVariables.hasVariable('STATUS');
  expect(hasData).to.be.true;
  console.log('✅ SOAP API response data verified in GlobalVariables');
});

Given('I navigate to MOSS AP application URL from appUrls.properties', async function() {
  const appUrlsPath = path.join(__dirname, '../../utils/appUrls.properties');
  const appUrls = fs.readFileSync(appUrlsPath, 'utf8');
  const mossAPUrl = appUrls.match(/MOSS-AP=(.+)/)[1];
  
  const mossAPWorkflow = poManager.getMOSSAPWorkflowPage();
  await page.goto(mossAPUrl);
  
  testDataStore.setValue('mossAPUrl', mossAPUrl);
  console.log(`🌐 Navigated to MOSS AP: ${mossAPUrl}`);
});

When('I am on the MOSS AP homepage', async function() {
  const mossAPWorkflow = poManager.getMOSSAPWorkflowPage();
  await mossAPWorkflow.waitForHomepageLoad();
  
  const pageTitle = await page.title();
  expect(pageTitle).to.include('MOSS');
  console.log('✅ Confirmed on MOSS AP homepage');
});

When('I scroll down on the left side of the page', async function() {
  const mossAPWorkflow = poManager.getMOSSAPWorkflowPage();
  await mossAPWorkflow.scrollToNavigationArea();
  console.log('📜 Scrolled to navigation area');
});

When('I collapse {string} workbench if it is expanded on left side in {string} frame', async function(workbenchName, frameName) {
  const mossAPWorkflow = poManager.getMOSSAPWorkflowPage();
  
  if (workbenchName === 'Adjudication') {
    await mossAPWorkflow.collapseAdjudicationWorkbench();
    console.log(`📁 Collapsed ${workbenchName} workbench`);
  } else {
    throw new Error(`Workbench ${workbenchName} not supported`);
  }
});

When('I scroll down and expand {string} workbench if it is not expanded on left bottom side', async function(workbenchName) {
  const mossAPWorkflow = poManager.getMOSSAPWorkflowPage();
  
  if (workbenchName === 'Waiting For Docs') {
    await mossAPWorkflow.expandWaitingForDocsWorkbench();
    console.log(`📂 Expanded ${workbenchName} workbench`);
  } else {
    throw new Error(`Workbench ${workbenchName} not supported`);
  }
});

When('I click on child category {string} under {string} workbench in {string} frame', async function(childCategory, parentWorkbench, frameName) {
  const mossAPWorkflow = poManager.getMOSSAPWorkflowPage();
  
  if (childCategory === 'To Be Worked On' && parentWorkbench === 'Waiting For Docs') {
    await mossAPWorkflow.clickToBeWorkedOnCategory();
    console.log(`🔗 Clicked on ${childCategory} under ${parentWorkbench}`);
  } else {
    throw new Error(`Category combination not supported: ${childCategory} under ${parentWorkbench}`);
  }
});

Then('I should be navigated to the {string} page', async function(expectedPage) {
  const mossAPWorkflow = poManager.getMOSSAPWorkflowPage();
  const isOnPage = await mossAPWorkflow.verifyPageNavigation(expectedPage);
  expect(isOnPage).to.be.true;
  console.log(`✅ Successfully navigated to ${expectedPage} page`);
});

When('I enter API generated ControlNumber from GlobalVariables in {string} field', async function(fieldName) {
  const controlNumber = globalVariables.getVariable('CONTROL_NUMBER');
  expect(controlNumber).to.not.be.null;
  
  const searchPage = poManager.getSearchorderPage();
  await searchPage.enterSearchTerm(controlNumber);
  
  testDataStore.setValue('searchedControlNumber', controlNumber);
  console.log(`🔍 Entered ControlNumber in search field: ${controlNumber}`);
});

When('I click the Search button', async function() {
  const searchPage = poManager.getSearchorderPage();
  await searchPage.clickSearchButton();
  console.log('🔍 Clicked Search button');
});

Then('I should see the searched ControlNumber in the search results', async function() {
  const controlNumber = testDataStore.getValue('searchedControlNumber');
  const searchPage = poManager.getSearchorderPage();
  
  const isFound = await searchPage.verifySearchResultsContain(controlNumber);
  expect(isFound).to.be.true;
  console.log(`✅ ControlNumber found in search results: ${controlNumber}`);
});

When('I click on the searched ControlNumber from results', async function() {
  const controlNumber = testDataStore.getValue('searchedControlNumber');
  const searchPage = poManager.getSearchorderPage();
  
  await searchPage.clickOnSearchResult(controlNumber);
  console.log(`🔗 Clicked on search result: ${controlNumber}`);
});

Then('I should be navigated to the order details page', async function() {
  const mossAPWorkflow = poManager.getMOSSAPWorkflowPage();
  const isOnOrderDetails = await mossAPWorkflow.verifyOrderDetailsPage();
  expect(isOnOrderDetails).to.be.true;
  console.log('✅ Successfully navigated to order details page');
});

Then('I should see job title field is displayed', async function() {
  const mossAPWorkflow = poManager.getMOSSAPWorkflowPage();
  const isDisplayed = await mossAPWorkflow.isJobTitleDisplayed();
  expect(isDisplayed).to.be.true;
  console.log('✅ Job title field is displayed');
});

Then('the job title information should be available', async function() {
  const mossAPWorkflow = poManager.getMOSSAPWorkflowPage();
  const jobTitle = await mossAPWorkflow.getJobTitleValue();
  expect(jobTitle).to.not.equal('NOT_FOUND');
  expect(jobTitle).to.not.equal('ERROR');
  
  testDataStore.setValue('jobTitle', jobTitle);
  console.log(`✅ Job title information available: ${jobTitle}`);
});

// ========== END-TO-END WORKFLOW STEPS ==========

Given('I reset GlobalVariables for a fresh test run', function() {
  globalVariables.resetVariables();
  console.log('🔄 GlobalVariables reset for fresh E2E test run');
});

When('I execute the complete SOAP API POST operation', async function(dataTable) {
  const soapAPIPage = poManager.getSOAPAPIPage();
  
  // Load XML payload
  await soapAPIPage.loadXMLPayload();
  
  // Generate reference number and update payload
  soapAPIPage.updateXMLPayloadWithReferenceNumber();
  
  // Execute SOAP request
  await soapAPIPage.sendSOAPRequest();
  
  console.log('✅ Complete SOAP API POST operation executed');
});

Then('the SOAP API should return success response with ControlNumber', function() {
  const soapAPIPage = poManager.getSOAPAPIPage();
  expect(soapAPIPage.apiResponse.status).to.equal(200);
  expect(soapAPIPage.controlNumber).to.not.be.null;
  expect(soapAPIPage.controlNumber).to.not.be.empty;
  console.log(`✅ SOAP API success with ControlNumber: ${soapAPIPage.controlNumber}`);
});

When('I store all response data in GlobalVariables including:', function(dataTable) {
  const soapAPIPage = poManager.getSOAPAPIPage();
  soapAPIPage.storeResponseDataInGlobalVariables();
  
  const dataRows = dataTable.raw();
  dataRows.forEach(row => {
    const variableName = row[0];
    const hasVariable = globalVariables.hasVariable(variableName);
    expect(hasVariable).to.be.true;
    console.log(`✅ ${variableName} stored in GlobalVariables`);
  });
});

When('I navigate to MOSS AP application for UI validation', async function() {
  const appUrlsPath = path.join(__dirname, '../../utils/appUrls.properties');
  const appUrls = fs.readFileSync(appUrlsPath, 'utf8');
  const mossAPUrl = appUrls.match(/MOSS-AP=(.+)/)[1];
  
  await page.goto(mossAPUrl);
  console.log('🌐 Navigated to MOSS AP for UI validation');
});

When('I perform the complete navigation workflow to search the API generated ControlNumber', async function() {
  const mossAPWorkflow = poManager.getMOSSAPWorkflowPage();
  const searchPage = poManager.getSearchorderPage();
  const controlNumber = globalVariables.getVariable('CONTROL_NUMBER');
  
  // Complete navigation workflow
  await mossAPWorkflow.waitForHomepageLoad();
  await mossAPWorkflow.scrollToNavigationArea();
  await mossAPWorkflow.collapseAdjudicationWorkbench();
  await mossAPWorkflow.expandWaitingForDocsWorkbench();
  await mossAPWorkflow.clickToBeWorkedOnCategory();
  
  // Search for the control number
  await searchPage.enterSearchTerm(controlNumber);
  await searchPage.clickSearchButton();
  
  console.log(`✅ Complete navigation workflow performed for ControlNumber: ${controlNumber}`);
});

Then('the ControlNumber from API should be found in MOSS AP search results', async function() {
  const controlNumber = globalVariables.getVariable('CONTROL_NUMBER');
  const searchPage = poManager.getSearchorderPage();
  
  const isFound = await searchPage.verifySearchResultsContain(controlNumber);
  expect(isFound).to.be.true;
  console.log(`✅ API ControlNumber found in MOSS AP: ${controlNumber}`);
});

Then('I should be able to access the order details successfully', async function() {
  const controlNumber = globalVariables.getVariable('CONTROL_NUMBER');
  const searchPage = poManager.getSearchorderPage();
  const mossAPWorkflow = poManager.getMOSSAPWorkflowPage();
  
  await searchPage.clickOnSearchResult(controlNumber);
  const isOnOrderDetails = await mossAPWorkflow.verifyOrderDetailsPage();
  expect(isOnOrderDetails).to.be.true;
  console.log('✅ Successfully accessed order details');
});

Then('the end-to-end workflow should be validated successfully', async function() {
  const mossAPWorkflow = poManager.getMOSSAPWorkflowPage();
  const isJobTitleDisplayed = await mossAPWorkflow.isJobTitleDisplayed();
  expect(isJobTitleDisplayed).to.be.true;
  
  // Save integration report
  const reportData = {
    testType: 'End-to-End Integration',
    timestamp: new Date().toISOString(),
    soapAPIData: globalVariables.getSOAPResponseData(),
    mossAPValidation: 'SUCCESS',
    jobTitleVerified: true,
    status: 'PASSED'
  };
  
  const reportPath = path.join(__dirname, '../../tempFolder/Integration_Report_MOSS_AP.md');
  const reportContent = `# Integration Test Report\n\n${JSON.stringify(reportData, null, 2)}`;
  fs.writeFileSync(reportPath, reportContent);
  
  console.log('🎉 End-to-end workflow validation completed successfully!');
});

// ========== ERROR HANDLING STEPS ==========

Given('I have an invalid SOAP API request payload', async function() {
  const soapAPIPage = poManager.getSOAPAPIPage();
  soapAPIPage.xmlPayloadData = '<invalid>xml</payload>';
  console.log('⚠️ Invalid SOAP API payload set for error testing');
});

When('I attempt to execute SOAP API POST request', async function() {
  const soapAPIPage = poManager.getSOAPAPIPage();
  
  try {
    await soapAPIPage.sendSOAPRequest();
    testDataStore.setValue('apiErrorOccurred', false);
  } catch (error) {
    testDataStore.setValue('apiErrorOccurred', true);
    testDataStore.setValue('apiError', error.message);
    console.log(`❌ SOAP API error captured: ${error.message}`);
  }
});

Then('the API should return an error response', function() {
  const errorOccurred = testDataStore.getValue('apiErrorOccurred');
  expect(errorOccurred).to.be.true;
  console.log('✅ API error response validated');
});

Then('appropriate error handling should be performed', function() {
  const error = testDataStore.getValue('apiError');
  expect(error).to.not.be.undefined;
  
  // Save error to file
  const errorFilePath = path.join(__dirname, '../../tempFolder/APIError.txt');
  fs.writeFileSync(errorFilePath, error);
  console.log(`📝 Error details logged to: ${errorFilePath}`);
});

Then('error details should be logged for debugging', function() {
  const errorFilePath = path.join(__dirname, '../../tempFolder/APIError.txt');
  const errorExists = fs.existsSync(errorFilePath);
  expect(errorExists).to.be.true;
  console.log('✅ Error details logged for debugging');
});

// ========== NO RESULTS HANDLING STEPS ==========

// ========== NO RESULTS HANDLING STEPS ==========

Given('I navigate to MOSS AP application', async function() {
  const appUrlsPath = path.join(__dirname, '../../utils/appUrls.properties');
  const appUrls = fs.readFileSync(appUrlsPath, 'utf8');
  const mossAPUrl = appUrls.match(/MOSS-AP=(.+)/)[1];
  
  await page.goto(mossAPUrl);
  console.log(`🌐 Navigated to MOSS AP: ${mossAPUrl}`);
});

Given('I am on the {string} search page', async function(searchPageName) {
  const mossAPWorkflow = poManager.getMOSSAPWorkflowPage();
  
  // Perform navigation to reach the search page
  await mossAPWorkflow.waitForHomepageLoad();
  await mossAPWorkflow.scrollToNavigationArea();
  await mossAPWorkflow.collapseAdjudicationWorkbench();
  await mossAPWorkflow.expandWaitingForDocsWorkbench();
  await mossAPWorkflow.clickToBeWorkedOnCategory();
  
  // Verify we're on the expected page
  const isOnPage = await mossAPWorkflow.verifyPageNavigation(searchPageName);
  expect(isOnPage).to.be.true;
  console.log(`✅ Successfully navigated to ${searchPageName} search page`);
});

When('I search for a non-existent ControlNumber {string}', async function(invalidControlNumber) {
  const searchPage = poManager.getSearchorderPage();
  await searchPage.enterSearchTerm(invalidControlNumber);
  await searchPage.clickSearchButton();
  
  testDataStore.setValue('invalidSearchTerm', invalidControlNumber);
  console.log(`🔍 Searched for invalid ControlNumber: ${invalidControlNumber}`);
});

Then('I should see appropriate message for no results found', async function() {
  const searchPage = poManager.getSearchorderPage();
  const hasNoResultsMessage = await searchPage.verifyNoResultsMessage();
  expect(hasNoResultsMessage).to.be.true;
  console.log('✅ No results message displayed appropriately');
});

Then('the system should handle the no-results scenario gracefully', async function() {
  // Verify that the page is still functional and didn't crash
  const pageTitle = await page.title();
  expect(pageTitle).to.not.be.empty;
  
  const searchPage = poManager.getSearchorderPage();
  const canPerformNewSearch = await searchPage.canPerformNewSearch();
  expect(canPerformNewSearch).to.be.true;
  console.log('✅ System handled no-results scenario gracefully');
});

// ========== UTILITY STEPS ==========

Then('I wait for {int} seconds', async function(seconds) {
  await page.waitForTimeout(seconds * 1000);
  console.log(`⏰ Waited for ${seconds} seconds`);
});

Then('I take a screenshot for debugging', async function() {
  const screenshot = await page.screenshot();
  this.attach(screenshot, 'image/png');
  console.log('📸 Screenshot captured for debugging');
});

Then('I print GlobalVariables summary', function() {
  globalVariables.printAllVariables();
});