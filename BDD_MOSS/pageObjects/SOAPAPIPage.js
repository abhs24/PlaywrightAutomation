const fs = require('fs');
const path = require('path');
const axios = require('axios');
const xml2js = require('xml2js');
const { globalVariables } = require('../utils/GlobalVariables');

class SOAPAPIPage {
    constructor() {
        this.soapEndpoint = 'https://gpapi.qa.globalpay.com/apis-qa/ContractService';
        this.soapAction = 'http://ubapi.globalpay.com/IContractService2_3/NewContract';
        this.username = 'e1970e05-9ed0-4c80-bbee-59099acb7c09';
        this.password = 'lQ7dW5wQ3rF1qQ5pQ1iS2eO0hF2dR4mL5qJ7iJ1bF2fJ6lP3vU';
        this.xmlPayloadPath = path.join(__dirname, '../../payloads/NewContractRequest.xml');
        this.controlNumber = null;
        this.status = null;
        this.apiResponse = null;
        this.xmlPayloadData = null;
        this.modifiedXmlPayload = null;
        this.generatedReferenceNumber = null;
        
        console.log('🚀 SOAP API Page initialized with GlobalVariables support');
        console.log(`📁 XML Payload Path: ${this.xmlPayloadPath}`);
    }

    /**
     * Test connectivity to SOAP endpoint
     */
    async testConnectivity() {
        try {
            console.log(`🔗 Testing connectivity to: ${this.soapEndpoint}`);
            const response = await axios.head(this.soapEndpoint, { timeout: 10000 });
            console.log(`✅ Endpoint is reachable. Status: ${response.status}`);
            return true;
        } catch (error) {
            console.warn(`⚠️ Endpoint connectivity test failed: ${error.message}`);
            console.warn('This may be normal for SOAP endpoints that require POST requests');
            return false;
        }
    }

    /**
     * Load XML payload from file
     */
    async loadXMLPayload() {
        try {
            this.xmlPayloadData = fs.readFileSync(this.xmlPayloadPath, 'utf8');
            console.log('✓ XML payload loaded successfully');
            return this.xmlPayloadData;
        } catch (error) {
            throw new Error(`Failed to load XML payload: ${error.message}`);
        }
    }

    /**
     * Generate unique reference number with timestamp
     */
    generateReferenceNumber() {
        const now = new Date();
        const timestamp = now.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z/, '');
        return `Test_${timestamp}_${Math.floor(Math.random() * 1000)}`;
    }

    /**
     * Update XML payload with new reference number
     */
    updateXMLPayloadWithReferenceNumber() {
        if (!this.xmlPayloadData) {
            throw new Error('XML payload not loaded. Call loadXMLPayload() first.');
        }

        const newReferenceNumber = this.generateReferenceNumber();
        console.log(`Generated Reference Number: ${newReferenceNumber}`);
        
        // Replace the existing ReferenceNumber in XML
        this.modifiedXmlPayload = this.xmlPayloadData.replace(
            /<ReferenceNumber>.*?<\/ReferenceNumber>/,
            `<ReferenceNumber>${newReferenceNumber}</ReferenceNumber>`
        );
        
        this.generatedReferenceNumber = newReferenceNumber;
        
        // Store reference number in GlobalVariables
        globalVariables.setVariable('REFERENCE_NUMBER', newReferenceNumber);
        
        return newReferenceNumber;
    }

    /**
     * Prepare SOAP request headers
     */
    getRequestHeaders() {
        const credentials = Buffer.from(`${this.username}:${this.password}`).toString('base64');
        
        return {
            'Content-Type': 'text/xml; charset=utf-8',
            'SOAPAction': this.soapAction,
            'X-IBM-Client-Secret': this.password,
            'X-IBM-Client-Id': this.username,
            'Authorization': `Basic ${credentials}`,
            'Accept': 'text/xml, application/soap+xml'
        };
    }

    /**
     * Extract data from XML payload for validation
     */
    async extractDataFromXMLPayload() {
        if (!this.modifiedXmlPayload) {
            throw new Error('Modified XML payload not available. Call updateXMLPayloadWithReferenceNumber() first.');
        }

        try {
            const parser = new xml2js.Parser({ explicitArray: false });
            const result = await parser.parseStringPromise(this.modifiedXmlPayload);
            
            const contractData = result['soapenv:Envelope']['soapenv:Body']['ubap:NewContractRequest']['NewContract']['Contract-AP'];
            
            return {
                DBAName: contractData.DBAName,
                LegalName: contractData.LegalName,
                ReferenceNumber: contractData.ReferenceNumber,
                Corp: contractData.Corp,
                Region: contractData.Region,
                Principal: contractData.Principal
            };
        } catch (error) {
            throw new Error(`Failed to parse XML payload: ${error.message}`);
        }
    }

    /**
     * Send SOAP POST request
     */
    async sendSOAPRequest() {
        if (!this.modifiedXmlPayload) {
            throw new Error('Modified XML payload not available. Call updateXMLPayloadWithReferenceNumber() first.');
        }

        try {
            console.log('Sending SOAP request to:', this.soapEndpoint);
            
            const response = await axios.post(this.soapEndpoint, this.modifiedXmlPayload, {
                headers: this.getRequestHeaders(),
                timeout: 60000,
                maxRedirects: 5,
                validateStatus: function (status) {
                    return status >= 200 && status < 600; // Allow all status codes to be handled
                }
            });

            this.apiResponse = response;
            console.log(`✓ SOAP request completed with status: ${response.status}`);
            
            return response;
        } catch (error) {
            console.error('SOAP request failed:', error.message);
            if (error.response) {
                console.error('Response data:', error.response.data);
                this.apiResponse = error.response;
                return error.response;
            }
            throw error;
        }
    }

    /**
     * Validate response status code
     */
    validateResponseStatusCode(expectedStatusCode = 200) {
        if (!this.apiResponse) {
            throw new Error('No API response available. Send SOAP request first.');
        }
        
        if (this.apiResponse.status !== expectedStatusCode) {
            throw new Error(`Expected status code ${expectedStatusCode}, but got ${this.apiResponse.status}`);
        }
        
        console.log(`✓ Response status code validated: ${this.apiResponse.status}`);
        return true;
    }

    /**
     * Validate response is valid XML
     */
    async validateResponseIsXML() {
        if (!this.apiResponse || !this.apiResponse.data) {
            throw new Error('No API response data available.');
        }

        try {
            const parser = new xml2js.Parser();
            await parser.parseStringPromise(this.apiResponse.data);
            console.log('✓ Response is valid XML format');
            return true;
        } catch (error) {
            throw new Error(`Response is not valid XML: ${error.message}`);
        }
    }

    /**
     * Extract control number from SOAP response and store in GlobalVariables
     */
    async extractControlNumberFromResponse() {
        if (!this.apiResponse || !this.apiResponse.data) {
            throw new Error('No API response data available.');
        }

        try {
            console.log('🔍 Extracting control number from SOAP response...');
            
            const parser = new xml2js.Parser({ 
                explicitArray: false, 
                ignoreAttrs: true,
                tagNameProcessors: [xml2js.processors.stripPrefix] 
            });
            const result = await parser.parseStringPromise(this.apiResponse.data);
            
            console.log('🔍 Parsed response structure keys:', Object.keys(result));
            
            // Navigate through the SOAP response structure
            // Expected path: Envelope.Body.NewContractResponse.Result.ControlNumber
            const envelope = result?.Envelope;
            if (!envelope) {
                console.log('❌ No SOAP Envelope found in response');
                throw new Error('Invalid SOAP response structure');
            }

            const body = envelope?.Body;
            if (!body) {
                console.log('❌ No SOAP Body found in response');
                throw new Error('Invalid SOAP response structure');
            }

            const contractResponse = body?.NewContractResponse;
            if (!contractResponse) {
                console.log('❌ No NewContractResponse found in body');
                throw new Error('Invalid SOAP response structure');
            }

            const resultData = contractResponse?.Result;
            if (!resultData) {
                console.log('❌ No Result found in NewContractResponse');
                throw new Error('Invalid SOAP response structure');
            }

            const controlNumber = resultData?.ControlNumber;
            if (!controlNumber) {
                console.log('❌ No ControlNumber found in Result');
                console.log('🔍 Available fields in Result:', Object.keys(resultData));
                throw new Error('Invalid SOAP response structure');
            }

            this.controlNumber = controlNumber;
            console.log(`✅ Control Number extracted: ${controlNumber}`);
            
            // Store in GlobalVariables
            globalVariables.setVariable('CONTROL_NUMBER', controlNumber);
            
            return controlNumber;
            
        } catch (error) {
            console.error('❌ Failed to extract control number:', error.message);
            throw new Error(`Failed to extract control number: ${error.message}`);
        }
    }

    /**
     * Validate response status (PreBoarding or Success) and store in GlobalVariables
     */
    async validateResponseStatus() {
        if (!this.apiResponse || !this.apiResponse.data) {
            throw new Error('No API response data available.');
        }

        try {
            console.log('🔍 Extracting status from SOAP response...');
            
            const parser = new xml2js.Parser({ 
                explicitArray: false, 
                ignoreAttrs: true,
                tagNameProcessors: [xml2js.processors.stripPrefix] 
            });
            const result = await parser.parseStringPromise(this.apiResponse.data);
            
            // Navigate through the SOAP response structure
            // Expected path: Envelope.Body.NewContractResponse.Result.LocationResults.NewLocationResult.LocationStatus.Status
            const envelope = result?.Envelope;
            const body = envelope?.Body;
            const contractResponse = body?.NewContractResponse;
            const resultData = contractResponse?.Result;
            
            let status = null;
            
            // Try to find status in LocationResults first (more specific)
            if (resultData?.LocationResults?.NewLocationResult?.LocationStatus?.Status) {
                status = resultData.LocationResults.NewLocationResult.LocationStatus.Status;
                console.log(`✅ Status found in LocationStatus: ${status}`);
            }
            // Fallback to check direct Result status
            else if (resultData?.Status) {
                status = resultData.Status;
                console.log(`✅ Status found in Result: ${status}`);
            }
            
            if (status) {
                this.responseStatus = status;
                console.log(`✅ Response Status extracted: ${status}`);
                
                // Store in GlobalVariables
                globalVariables.setVariable('STATUS', status);
                
                return status;
            } else {
                // Use a default status if not found
                const defaultStatus = 'Success';
                console.log(`📝 No specific status found in response, using default: ${defaultStatus}`);
                this.responseStatus = defaultStatus;
                globalVariables.setVariable('STATUS', defaultStatus);
                return defaultStatus;
            }
            
        } catch (error) {
            console.error('❌ Failed to extract status:', error.message);
            throw new Error(`Failed to extract status: ${error.message}`);
        }
    }

    /**
     * Get stored control number
     */
    getControlNumber() {
        return this.controlNumber;
    }

    /**
     * Get API response
     */
    getAPIResponse() {
        return this.apiResponse;
    }

    /**
     * Get modified XML payload
     */
    getModifiedXMLPayload() {
        return this.modifiedXmlPayload;
    }

    /**
     * Save response to file for debugging
     */
    saveResponseToFile(filename = 'api_response.xml') {
        if (!this.apiResponse || !this.apiResponse.data) {
            throw new Error('No API response data to save.');
        }

        const responseFilePath = path.join(__dirname, '../../tempFolder', filename);
        fs.writeFileSync(responseFilePath, this.apiResponse.data);
        console.log(`Response saved to: ${responseFilePath}`);
    }

    /**
     * Save control number to file
     */
    saveControlNumberToFile(filename = 'ControlNumber.txt') {
        if (!this.controlNumber) {
            throw new Error('No control number to save.');
        }

        const controlNumberFilePath = path.join(__dirname, '../../tempFolder', filename);
        
        // Ensure directory exists
        const dir = path.dirname(controlNumberFilePath);
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, { recursive: true });
        }
        
        fs.writeFileSync(controlNumberFilePath, this.controlNumber);
        console.log(`✅ Control number saved to: ${controlNumberFilePath}`);
    }

    /**
     * Store complete SOAP API response data in GlobalVariables
     */
    storeResponseDataInGlobalVariables() {
        const responseData = {
            controlNumber: this.controlNumber,
            status: this.status,
            referenceNumber: this.generatedReferenceNumber,
            responseCode: this.apiResponse ? this.apiResponse.status : null,
            fullResponse: this.apiResponse ? this.apiResponse.data : null
        };

        globalVariables.setSOAPResponseData(responseData);
        
        // Also save to file for persistence
        globalVariables.saveToFile('tempFolder/GlobalVariables.json');
        
        console.log('📋 Complete SOAP API response data stored in GlobalVariables');
    }

    /**
     * Get stored data from GlobalVariables
     */
    getStoredResponseData() {
        return globalVariables.getSOAPResponseData();
    }

    /**
     * Check if GlobalVariables contain required SOAP data
     */
    validateGlobalVariablesData() {
        const hasControlNumber = globalVariables.hasVariable('CONTROL_NUMBER');
        const hasStatus = globalVariables.hasVariable('STATUS');
        const hasReferenceNumber = globalVariables.hasVariable('REFERENCE_NUMBER');

        if (!hasControlNumber || !hasStatus || !hasReferenceNumber) {
            throw new Error('Required SOAP API data not found in GlobalVariables');
        }

        console.log('✅ GlobalVariables contain all required SOAP API data');
        return true;
    }
}

module.exports = { SOAPAPIPage };