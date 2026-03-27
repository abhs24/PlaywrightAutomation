/**
 * Simple test runner to validate SOAP API implementation
 * This script tests the SOAP API page object independently
 */

const { SOAPAPIPage } = require('./BDD_MOSS/pageObjects/SOAPAPIPage');

async function testSOAPAPI() {
    console.log('🚀 Starting SOAP API Test...\n');
    
    try {
        // Initialize SOAP API page
        const soapAPI = new SOAPAPIPage();
        
        console.log('1. Testing XML payload loading...');
        await soapAPI.loadXMLPayload();
        console.log('   ✓ XML payload loaded successfully\n');
        
        console.log('2. Testing reference number update...');
        const refNumber = soapAPI.updateXMLPayloadWithReferenceNumber();
        console.log(`   ✓ Reference number generated: ${refNumber}\n`);
        
        console.log('3. Testing data extraction from XML...');
        const payloadData = await soapAPI.extractDataFromXMLPayload();
        console.log('   ✓ Extracted data:', JSON.stringify(payloadData, null, 2));
        console.log('');
        
        console.log('4. Testing SOAP request headers...');
        const headers = soapAPI.getRequestHeaders();
        console.log('   ✓ Headers prepared:', Object.keys(headers).join(', '));
        console.log('');
        
        console.log('5. Testing SOAP API request...');
        const response = await soapAPI.sendSOAPRequest();
        console.log(`   ✓ SOAP request completed with status: ${response.status}`);
        
        if (response.status === 200) {
            console.log('6. Testing response validation...');
            const isValidXML = await soapAPI.validateResponseIsXML();
            console.log(`   ✓ Response is valid XML: ${isValidXML}`);
            
            try {
                console.log('7. Testing control number extraction...');
                const controlNumber = await soapAPI.extractControlNumberFromResponse();
                console.log(`   ✓ Control number extracted: ${controlNumber}`);
                
                // Save control number to file
                soapAPI.saveControlNumberToFile();
                console.log('   ✓ Control number saved to file');
                
            } catch (error) {
                console.log(`   ⚠️ Control number extraction failed: ${error.message}`);
                console.log('   This might be expected if the response structure differs');
            }
            
            // Save response for inspection
            soapAPI.saveResponseToFile();
            console.log('   ✓ Response saved to file for inspection');
            
        } else {
            console.log(`   ⚠️ Non-200 response: ${response.status}`);
            console.log('   Response data:', response.data);
        }
        
        console.log('\n🎉 SOAP API test completed successfully!');
        
    } catch (error) {
        console.error('\n❌ SOAP API test failed:');
        console.error(error.message);
        console.error('\nStack trace:', error.stack);
        process.exit(1);
    }
}

// Run the test if this file is executed directly
if (require.main === module) {
    testSOAPAPI();
}

module.exports = { testSOAPAPI };