const { Given, When, Then } = require('@cucumber/cucumber');
const { expect, request } = require('@playwright/test');
const fs = require('fs');

let xml;
let apiResponse;
let referenceNumber;

Given('I have a valid API payload from {string}', function (xmlPath) {
  xml = fs.readFileSync(`c:/PLAYWRIGHT-AUTOMATION/Playwright_Agent/${xmlPath}`, 'utf-8');
});



When('I send the payload to the backend endpoint {string}', async function (endpoint) {
  const apiContext = await request.newContext();
  apiResponse = await apiContext.post(endpoint, {
    data: xml,
    headers: {
      'Content-Type': 'text/xml',
      'SOAPAction': ''
    }
  });
  expect(apiResponse.ok()).toBeTruthy();
});

Then('the API response should be HTTP 200 and contain {string}', async function (key) {
  const responseBody = await apiResponse.text();
  expect(responseBody).toContain(key);
  // Example: extract ReferenceNumber if needed
  // const match = responseBody.match(/<ReferenceNumber>(.*?)<\/ReferenceNumber>/);
  // referenceNumber = match ? match[1] : null;
});

Then('I navigate to the web application homepage', async function () {
  await this.page.goto('https://your-webapp-url');
});

Then('I should see the new contract with {string} displayed in the UI', async function (key) {
  // If you extracted referenceNumber above, use it here
  // await expect(this.page.locator(`text=${referenceNumber}`)).toBeVisible();
  await expect(this.page.locator(`text=${key}`)).toBeVisible();
});



Then('the user verifies response node {string} value as {string}', function (string, string2) {
           // Write code here that turns the phrase above into concrete actions
           return 'pending';
          });


         When('the user navigates to {string} application', function (string) {
           // Write code here that turns the phrase above into concrete actions
           return 'pending';
         });


           Then('navigates to waiting for doc page', function () {
           // Write code here that turns the phrase above into concrete actions
           return 'pending';
         });

           Then('navigates to adjudication page', function () {
           // Write code here that turns the phrase above into concrete actions
           return 'pending';
         });

             Then('navigates to adjudication page', function () {
           // Write code here that turns the phrase above into concrete actions
           return 'pending';
         });

      
         Then('verify charge types in MOSS page', function () {
           // Write code here that turns the phrase above into concrete actions
           return 'pending';
         });

