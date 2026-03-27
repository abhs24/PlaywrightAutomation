# SOAP API New Contract - BDD Implementation

## Overview
This implementation provides a complete BDD (Behavior-Driven Development) framework for testing SOAP API operations using Cucumber and Page Object Model (POM) design pattern.

## Files Created

### 1. Feature File
**Location**: `BDD_MOSS/Features/SOAPAPINewContract.feature`
- Contains Cucumber scenarios for SOAP API testing
- Includes background setup and data validation scenarios
- Uses tags for easy test filtering (@api, @soap, @contract)

### 2. Page Object
**Location**: `BDD_MOSS/pageObjects/SOAPAPIPage.js`
- Implements all SOAP API operations
- Handles XML payload manipulation
- Manages API requests and response parsing
- Provides control number extraction and storage

### 3. Step Definitions
**Location**: `BDD_MOSS/stepDefinations/SOAPAPINewContract.steps.cjs`
- Maps Cucumber steps to page object methods
- Includes comprehensive validation and error handling
- Stores control number globally for cross-scenario access

### 4. Updated POManager
**Location**: `BDD_MOSS/pageObjects/POManager.js`
- Added SOAPAPIPage integration
- Provides centralized access to all page objects

## API Configuration

The implementation uses the following API details:
- **Endpoint**: `https://gpapi.qa.globalpay.com/apis-qa/ContractService`
- **SOAPAction**: `http://ubapi.globalpay.com/IContractService2_3/NewContract`
- **Username**: `e1970e05-9ed0-4c80-bbee-59099acb7c09`
- **Password**: `lQ7dW5wQ3rF1qQ5pQ1iS2eO0hF2dR4mL5qJ7iJ1bF2fJ6lP3vU`

## Key Features

### 1. Automatic Reference Number Generation
- Generates unique reference numbers with timestamp
- Format: `Test_YYYYMMDDTHHMMSS_XXX`
- Updates XML payload automatically

### 2. Control Number Extraction
- Extracts control number from SOAP response
- Stores in variable for later use
- Saves to file: `tempFolder/ControlNumber.txt`

### 3. Data Validation
- Validates XML payload structure
- Compares response data with input data
- Verifies response status and format

### 4. Error Handling
- Comprehensive error messages
- Response debugging (saves failed responses)
- Graceful handling of API failures

## Usage Examples

### Running Specific SOAP API Tests
```bash
# Run all SOAP API scenarios
npx cucumber-js BDD_MOSS/Features/SOAPAPINewContract.feature --require BDD_MOSS/stepDefinations/**/*.cjs

# Run only contract creation scenarios
npx cucumber-js BDD_MOSS/Features/SOAPAPINewContract.feature --tags "@contract" --require BDD_MOSS/stepDefinations/**/*.cjs

# Run with custom configuration
npx cucumber-js --config cucumber-soap-api.config.js
```

### Using in Other Step Definitions
```javascript
const { POManager } = require('../pageObjects/POManager');

// In your step definition file
Given('I have a control number from SOAP API', async function() {
    const poManager = new POManager(this.page);
    const soapAPI = poManager.getSOAPAPIPage();
    
    // Load and send SOAP request
    await soapAPI.loadXMLPayload();
    soapAPI.updateXMLPayloadWithReferenceNumber();
    await soapAPI.sendSOAPRequest();
    
    // Extract control number
    const controlNumber = await soapAPI.extractControlNumberFromResponse();
    this.controlNumber = controlNumber;
});

// Access stored control number from global context
When('I use the stored control number', async function() {
    const controlNumber = global.getStoredControlNumber();
    // Use control number in UI operations
});
```

### Programmatic Usage
```javascript
const { SOAPAPIPage } = require('./BDD_MOSS/pageObjects/SOAPAPIPage');

async function createContract() {
    const soapAPI = new SOAPAPIPage();
    
    // Load XML and update reference number
    await soapAPI.loadXMLPayload();
    const refNumber = soapAPI.updateXMLPayloadWithReferenceNumber();
    
    // Send SOAP request
    const response = await soapAPI.sendSOAPRequest();
    
    // Extract control number
    if (response.status === 200) {
        const controlNumber = await soapAPI.extractControlNumberFromResponse();
        console.log('Control Number:', controlNumber);
        return controlNumber;
    }
}
```

## File Outputs

### Control Number Storage
- **Location**: `tempFolder/ControlNumber.txt`
- Contains the extracted control number for external use

### API Response Storage
- **Location**: `tempFolder/api_response.xml`
- Contains the full SOAP response for debugging

### Debug Files (on failure)
- **Location**: `tempFolder/failed_*.xml`
- Contains responses from failed test runs

## Dependencies

Required packages (automatically added to package.json):
- `axios`: HTTP client for API requests
- `xml2js`: XML parsing and manipulation
- `@cucumber/cucumber`: BDD test framework
- `@playwright/test`: Testing utilities

## Environment Variables (Optional)

You can override API configuration using environment variables:
```bash
export SOAP_ENDPOINT="https://your-api-endpoint.com"
export SOAP_USERNAME="your-username"
export SOAP_PASSWORD="your-password"
```

## Validation Tests

The implementation includes a standalone test runner:
```bash
node test-soap-api.js
```

This tests all SOAP API functionality without Cucumber framework.

## Integration with Existing Tests

The SOAP API page object is integrated into the existing POManager, making it accessible from any step definition file:

```javascript
// In any step definition
const poManager = new POManager(this.page);
const soapAPI = poManager.getSOAPAPIPage();

// Use SOAP API methods
await soapAPI.loadXMLPayload();
const controlNumber = await soapAPI.extractControlNumberFromResponse();
```

## Error Scenarios Handled

1. **Network connectivity issues**
2. **Invalid XML payload**
3. **API authentication failures**
4. **Missing control number in response**
5. **Invalid response format**
6. **File system access issues**

All errors include detailed messages and debugging information.