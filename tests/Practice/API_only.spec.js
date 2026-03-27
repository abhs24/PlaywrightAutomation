import { test, expect } from '@playwright/test';
import axios from 'axios';
import fs from 'fs';
import path from 'path';


test('SOAP API - Post New Contract', async () => {
  const soapEndpoint = 'https://gpapi.qa.globalpay.com/apis-qa/ContractService';
  const soapAction = 'http://ubapi.globalpay.com/IContractService2_3/NewContract';

  // Read the XML file
  let xmlPayload = fs.readFileSync(
    path.resolve(__dirname, '../payloads/NewContractRequest.xml'),
    'utf-8'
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
        'Content-Type': 'text/xml',
        'SOAPAction': soapAction,
      },
      auth: {
        username: 'e1970e05-9ed0-4c80-bbee-59099acb7c09',
        password: 'lQ7dW5wQ3rF1qQ5pQ1iS2eO0hF2dR4mL5qJ7iJ1bF2fJ6lP3vU',
      },
    });

    // Extract and assign the ControlNumber
    const controlNumberMatch = response.data.match(/<ControlNumber>(.*?)<\/ControlNumber>/);
    let ControlNumber;
    if (controlNumberMatch) {
      ControlNumber = controlNumberMatch[1];
      console.log('ControlNumber:', ControlNumber);
    } else {
      throw new Error('ControlNumber not found in the response.');
    }

    // Validate HTTP status code
    expect(response.status).toBe(200);
    expect(response.statusText).toBe('OK');
    expect(response.headers['content-type']).toBe('text/xml; charset=utf-8');


  } catch (error) {
    console.error('Error:', error.message);
    throw error; // Fail the test if an error occurs
  } 
  console.log('Test completed successfully.**');
});

