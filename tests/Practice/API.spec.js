
import { test, expect } from '@playwright/test';
import axios from 'axios';
import fs from 'fs';
import { waitForDebugger } from 'inspector';
import path from 'path';
let ControlNumber;

test('SOAP API - Post New Contract', async () => {
  const soapEndpoint = 'https://gpapi.qa.globalpay.com/apis-qa/ContractService'; // Replace with your SOAP endpoint
  const soapAction = 'http://ubapi.globalpay.com/IContractService2_3/NewContract'; // Replace with your SOAP action (if required)

  // XML Payload for the SOAP request
 
 let xmlPayload = fs.readFileSync(
    path.resolve(__dirname, '../payloads/NewContractRequest.xml'),
    'utf-8'
   // C:\PLAYWRIGHT-AUTOMATION\tests\payloads
  );
 

  // Generate a dynamic ReferenceNumber
  const dynamicReferenceNumber = `HK_12_Order_${Date.now()}`;

  // Update the <ReferenceNumber> tag in the XML
  xmlPayload = xmlPayload.replace(
    /<ReferenceNumber>.*<\/ReferenceNumber>/,
    `<ReferenceNumber>${dynamicReferenceNumber}</ReferenceNumber>`
  );

  try {
    // Send the SOAP request
    const response = await axios.post(soapEndpoint, xmlPayload, {
      headers: {
        'Content-Type': 'text/xml', // Required for SOAP requests
        'SOAPAction': soapAction, // Optional, depends on the SOAP service
      },

 auth: {
    username: 'e1970e05-9ed0-4c80-bbee-59099acb7c09', // Replace with your username
    password: 'lQ7dW5wQ3rF1qQ5pQ1iS2eO0hF2dR4mL5qJ7iJ1bF2fJ6lP3vU', // Replace with your password
  },


    });

    // Log the response
    //console.log('Response:', response.data);
     
    // 1. Validate HTTP status code
    expect(response.status).toBe(200);
    
    // 2. Validate HTTP status text
    expect(response.statusText).toBe('OK');

    // 3. Validate that the response contains a unique ControlNumber 
    expect(response.ControlNumber).not.toBeNull();
    

 // Extract and display the ControlNumber from the response
    const controlNumberMatch = response.data.match(/<ControlNumber>(.*?)<\/ControlNumber>/);
    if (controlNumberMatch) {
       ControlNumber = controlNumberMatch[1];
      console.log('ControlNumber:', ControlNumber);
    } else {
      console.error('ControlNumber not found in the response.');
    }


  } catch (error) {
    console.error('Error:', error.message);
  }
});

test.describe.serial('Dependent Tests', () => {
  test('SOAP API - Post New Contract', async () => {
    // Implementation will go here
  });
  test('MOSS AP', async ({ page }) => {
    // Implementation will go here
  });
});


test('MOSS AP-Waiting for Docs', async ({ page }) => {
 
  console.log(`ControlNumber inside MOSS AP test: ${ControlNumber}`);
  // Replace with the actual ControlNumber obtained from the SOAP response
  let mainFrame = await page.locator('frame[name="MainFrame"]').contentFrame();
  
  await page.goto('https://jagtapab:-%3Dch9g7WrIca@o2awqmossw001/aphomepage/apindex.html');
  
//waitiing for docs
  await page
  .locator('frame[name="navigation"]')
  .contentFrame()
  .locator('iframe[name="WorkBenches"]')
  .contentFrame()
  .locator('a[id="tree_WorkGroupst48"]') // Use the unique id for the desired link
  .click();

  await page.waitForLoadState('networkidle');

await mainFrame.locator('a[href*="MOSSOrderID=' + ControlNumber + '"]:has-text("' + ControlNumber + '")').click();

  await page.waitForLoadState('networkidle');


const allDocsReceived = mainFrame.locator('a#btnAccept')
await allDocsReceived.waitFor({ state: 'visible' });
await allDocsReceived.click();

page.waitForTimeout(2000);

  if (!await mainFrame.locator('input#btnProceedAction').isVisible()) {
    await page.reload();
    await page.waitForLoadState('networkidle');

    await page
      .locator('frame[name="navigation"]')
      .contentFrame()
      .locator('iframe[name="WorkBenches"]')
      .contentFrame()
  .locator('a[id="tree_WorkGroupst48"]') // Use the unique id for the desired link
  .click();

await page.waitForLoadState('networkidle');




await mainFrame.locator('a[href*="MOSSOrderID=' + ControlNumber + '"]:has-text("' + ControlNumber + '")').click();

//await mainFrame.locator(`a[href*="MOSSOrderID=${ControlNumber}"]:has-text("${ControlNumber}")`).click();

const allDocsReceived = mainFrame.locator('a#btnAccept')
await allDocsReceived.waitFor({ state: 'visible' });

await allDocsReceived.click();

await page.waitForLoadState('networkidle');

await page.locator('frame[name="MainFrame"]').contentFrame().locator('input#btnProceedAction').click();
  //await page.locator('frame[name="MainFrame"]').contentFrame().locator('tr:nth-child(12) > td:nth-child(3)').click();
 console.log("Proceeded to adjudicatio WB step1");
  } 
  
  else{
await mainFrame.waitForLoadState('networkidle');
    await page.locator('frame[name="MainFrame"]').contentFrame().locator('input#btnProceedAction').click();
    console.log("Proceeded to adjudicatio WB step2");
  }

await page.waitForLoadState('networkidle');

//inside adjudication WB

console.log(`ControlNumber inside MOSS AP-Adjudication test: ${ControlNumber}`);

  mainFrame = await page.locator('frame[name="MainFrame"]').contentFrame();

  await page
  .locator('frame[name="navigation"]')
  .contentFrame()
  .locator('iframe[name="WorkBenches"]')
  .contentFrame()
  .locator('a[id="tree_WorkGroupst37"]') // Use the unique id for the desired link
  .click();


  await page.waitForLoadState('networkidle');

 
page.waitForTimeout(2000);

   // Access the 'MainFrame' frame

  if (!mainFrame) {
    throw new Error('Frame "MainFrame" not found');
  }

  // Wait for the "MOSSOrderID" link to be visible
  await mainFrame.locator('a[href*="MOSSOrderID=' + ControlNumber + '"]:has-text("' + ControlNumber + '")').click();

await page.waitForLoadState('networkidle');

await mainFrame.locator('a#btnAccept').waitFor({ state: 'visible' });

await page.locator('frame[name="MainFrame"]').contentFrame().locator('a#btnAccept').click();

await page.waitForLoadState('networkidle');

await page.locator('frame[name="MainFrame"]').contentFrame().locator('input#txtTotalMerchantRisk').fill('1');

mainFrame.locator('input#btnProceedAction').click();

console.log("Proceeded to Payment WB step");

});


