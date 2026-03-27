const axios = require('axios');
const xml2js = require('xml2js');
const fs = require('fs');
const path = require('path');
const { globalVariables } = require('../utils/GlobalVariables');

/**
 * Generic API Page Object for handling various API operations
 * Supports REST, SOAP, GraphQL and other API types
 */
class APIPage {
    constructor() {
        this.baseURL = '';
        this.headers = {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
        };
        this.timeout = 30000; // 30 seconds default timeout
        this.apiResponse = null;
        this.lastRequest = null;
        this.authentication = null;
        
        console.log('🚀 Generic API Page initialized');
    }

    /**
     * Set base URL for API endpoints
     * @param {string} baseURL - Base URL for API
     */
    setBaseURL(baseURL) {
        this.baseURL = baseURL.endsWith('/') ? baseURL.slice(0, -1) : baseURL;
        console.log(`🔗 Base URL set: ${this.baseURL}`);
    }

    /**
     * Set authentication credentials
     * @param {string} type - Authentication type (basic, bearer, apikey, custom)
     * @param {object} credentials - Authentication credentials
     */
    setAuthentication(type, credentials) {
        this.authentication = { type, credentials };
        
        switch (type.toLowerCase()) {
            case 'basic':
                const basicAuth = Buffer.from(`${credentials.username}:${credentials.password}`).toString('base64');
                this.headers['Authorization'] = `Basic ${basicAuth}`;
                console.log(`🔐 Basic authentication configured for user: ${credentials.username}`);
                break;
                
            case 'bearer':
                this.headers['Authorization'] = `Bearer ${credentials.token}`;
                console.log('🔐 Bearer token authentication configured');
                break;
                
            case 'apikey':
                if (credentials.location === 'header') {
                    this.headers[credentials.keyName] = credentials.apiKey;
                }
                console.log(`🔐 API Key authentication configured: ${credentials.keyName}`);
                break;
                
            case 'custom':
                Object.assign(this.headers, credentials.headers);
                console.log('🔐 Custom authentication headers configured');
                break;
                
            default:
                console.log('⚠️ Unknown authentication type:', type);
        }
    }

    /**
     * Set custom headers
     * @param {object} headers - Headers object
     */
    setHeaders(headers) {
        Object.assign(this.headers, headers);
        console.log('📋 Custom headers configured:', Object.keys(headers));
    }

    /**
     * Set request timeout
     * @param {number} timeout - Timeout in milliseconds
     */
    setTimeout(timeout) {
        this.timeout = timeout;
        console.log(`⏱️ Request timeout set: ${timeout}ms`);
    }

    /**
     * Generic HTTP request method
     * @param {string} method - HTTP method (GET, POST, PUT, DELETE, PATCH)
     * @param {string} endpoint - API endpoint
     * @param {object} data - Request payload
     * @param {object} customHeaders - Additional headers for this request
     * @returns {Promise<object>} API response
     */
    async makeRequest(method, endpoint, data = null, customHeaders = {}) {
        try {
            const url = endpoint.startsWith('http') ? endpoint : `${this.baseURL}${endpoint}`;
            const requestHeaders = { ...this.headers, ...customHeaders };
            
            const config = {
                method: method.toUpperCase(),
                url,
                headers: requestHeaders,
                timeout: this.timeout
            };

            // Add data based on method
            if (data && ['POST', 'PUT', 'PATCH'].includes(method.toUpperCase())) {
                if (typeof data === 'string') {
                    config.data = data;
                } else {
                    config.data = JSON.stringify(data);
                }
            } else if (data && method.toUpperCase() === 'GET') {
                config.params = data;
            }

            console.log(`📤 Making ${method.toUpperCase()} request to: ${url}`);
            
            // Store request details
            this.lastRequest = {
                method: method.toUpperCase(),
                url,
                headers: requestHeaders,
                data,
                timestamp: new Date().toISOString()
            };

            const response = await axios(config);
            
            this.apiResponse = {
                status: response.status,
                statusText: response.statusText,
                headers: response.headers,
                data: response.data,
                timestamp: new Date().toISOString()
            };

            console.log(`✅ ${method.toUpperCase()} request completed with status: ${response.status}`);
            
            // Store response in GlobalVariables
            globalVariables.setVariable('LAST_API_RESPONSE', this.apiResponse);
            globalVariables.setVariable('LAST_REQUEST', this.lastRequest);
            
            return this.apiResponse;

        } catch (error) {
            console.error(`❌ ${method.toUpperCase()} request failed:`, error.message);
            
            // Store error details
            const errorResponse = {
                status: error.response?.status || 0,
                statusText: error.response?.statusText || error.code,
                data: error.response?.data || error.message,
                error: true,
                timestamp: new Date().toISOString()
            };
            
            this.apiResponse = errorResponse;
            globalVariables.setVariable('LAST_API_ERROR', errorResponse);
            
            throw new Error(`API request failed: ${error.message}`);
        }
    }

    /**
     * GET request
     * @param {string} endpoint - API endpoint
     * @param {object} params - Query parameters
     * @param {object} customHeaders - Additional headers
     * @returns {Promise<object>} API response
     */
    async get(endpoint, params = null, customHeaders = {}) {
        return await this.makeRequest('GET', endpoint, params, customHeaders);
    }

    /**
     * POST request
     * @param {string} endpoint - API endpoint
     * @param {object} data - Request payload
     * @param {object} customHeaders - Additional headers
     * @returns {Promise<object>} API response
     */
    async post(endpoint, data, customHeaders = {}) {
        return await this.makeRequest('POST', endpoint, data, customHeaders);
    }

    /**
     * PUT request
     * @param {string} endpoint - API endpoint
     * @param {object} data - Request payload
     * @param {object} customHeaders - Additional headers
     * @returns {Promise<object>} API response
     */
    async put(endpoint, data, customHeaders = {}) {
        return await this.makeRequest('PUT', endpoint, data, customHeaders);
    }

    /**
     * DELETE request
     * @param {string} endpoint - API endpoint
     * @param {object} customHeaders - Additional headers
     * @returns {Promise<object>} API response
     */
    async delete(endpoint, customHeaders = {}) {
        return await this.makeRequest('DELETE', endpoint, null, customHeaders);
    }

    /**
     * PATCH request
     * @param {string} endpoint - API endpoint
     * @param {object} data - Request payload
     * @param {object} customHeaders - Additional headers
     * @returns {Promise<object>} API response
     */
    async patch(endpoint, data, customHeaders = {}) {
        return await this.makeRequest('PATCH', endpoint, data, customHeaders);
    }

    /**
     * Send SOAP request
     * @param {string} endpoint - SOAP endpoint
     * @param {string} xmlPayload - SOAP XML payload
     * @param {string} soapAction - SOAP action header
     * @returns {Promise<object>} SOAP response
     */
    async sendSOAPRequest(endpoint, xmlPayload, soapAction = '') {
        const soapHeaders = {
            'Content-Type': 'text/xml; charset=utf-8',
            'SOAPAction': soapAction
        };

        return await this.makeRequest('POST', endpoint, xmlPayload, soapHeaders);
    }

    /**
     * Parse XML response to JSON
     * @param {string} xmlData - XML string to parse
     * @param {object} options - Parser options
     * @returns {Promise<object>} Parsed JSON object
     */
    async parseXMLResponse(xmlData, options = {}) {
        try {
            const parser = new xml2js.Parser({ 
                explicitArray: false, 
                ignoreAttrs: true,
                tagNameProcessors: [xml2js.processors.stripPrefix],
                ...options 
            });
            
            const result = await parser.parseStringPromise(xmlData);
            console.log('✅ XML response parsed successfully');
            
            // Store parsed response
            globalVariables.setVariable('PARSED_XML_RESPONSE', result);
            
            return result;
        } catch (error) {
            console.error('❌ Failed to parse XML response:', error.message);
            throw new Error(`XML parsing failed: ${error.message}`);
        }
    }

    /**
     * Extract value from response using JSONPath or XPath
     * @param {string} path - JSONPath or XPath expression
     * @param {object} responseData - Response data to search in
     * @returns {any} Extracted value
     */
    extractFromResponse(path, responseData = null) {
        const data = responseData || this.apiResponse?.data;
        if (!data) {
            throw new Error('No response data available for extraction');
        }

        try {
            // Simple dot notation path extraction
            const pathParts = path.split('.');
            let current = data;
            
            for (const part of pathParts) {
                if (current && typeof current === 'object' && current[part] !== undefined) {
                    current = current[part];
                } else {
                    return null;
                }
            }
            
            console.log(`✅ Extracted value from path '${path}':`, current);
            return current;
            
        } catch (error) {
            console.error(`❌ Failed to extract value from path '${path}':`, error.message);
            return null;
        }
    }

    /**
     * Validate response status
     * @param {number|number[]} expectedStatus - Expected status code(s)
     * @returns {boolean} Validation result
     */
    validateStatus(expectedStatus) {
        if (!this.apiResponse) {
            throw new Error('No API response available for validation');
        }

        const actualStatus = this.apiResponse.status;
        const expected = Array.isArray(expectedStatus) ? expectedStatus : [expectedStatus];
        
        const isValid = expected.includes(actualStatus);
        
        if (isValid) {
            console.log(`✅ Status validation passed: ${actualStatus}`);
        } else {
            console.log(`❌ Status validation failed: expected ${expected}, got ${actualStatus}`);
        }
        
        return isValid;
    }

    /**
     * Validate response contains specific data
     * @param {string|object} expectedData - Expected data in response
     * @returns {boolean} Validation result
     */
    validateResponseContains(expectedData) {
        if (!this.apiResponse) {
            throw new Error('No API response available for validation');
        }

        const responseString = JSON.stringify(this.apiResponse.data).toLowerCase();
        const searchString = typeof expectedData === 'string' 
            ? expectedData.toLowerCase() 
            : JSON.stringify(expectedData).toLowerCase();
        
        const contains = responseString.includes(searchString);
        
        if (contains) {
            console.log(`✅ Response contains expected data: ${expectedData}`);
        } else {
            console.log(`❌ Response does not contain expected data: ${expectedData}`);
        }
        
        return contains;
    }

    /**
     * Load payload from file
     * @param {string} filePath - Path to payload file
     * @returns {string|object} Loaded payload
     */
    loadPayload(filePath) {
        try {
            const fullPath = path.resolve(filePath);
            if (!fs.existsSync(fullPath)) {
                throw new Error(`Payload file not found: ${fullPath}`);
            }

            const fileContent = fs.readFileSync(fullPath, 'utf8');
            console.log(`📁 Payload loaded from: ${filePath}`);
            
            // Try to parse as JSON, otherwise return as string
            try {
                return JSON.parse(fileContent);
            } catch {
                return fileContent;
            }
        } catch (error) {
            throw new Error(`Failed to load payload: ${error.message}`);
        }
    }

    /**
     * Save response to file
     * @param {string} filename - Output filename
     * @param {string} format - Output format (json, xml, txt)
     */
    saveResponse(filename, format = 'json') {
        if (!this.apiResponse) {
            throw new Error('No API response to save');
        }

        try {
            const outputDir = path.join(__dirname, '../../tempFolder');
            if (!fs.existsSync(outputDir)) {
                fs.mkdirSync(outputDir, { recursive: true });
            }

            const filePath = path.join(outputDir, filename);
            let content;

            switch (format.toLowerCase()) {
                case 'json':
                    // Create a clean response object without circular references
                    const cleanResponse = {
                        status: this.apiResponse.status,
                        statusText: this.apiResponse.statusText,
                        data: this.apiResponse.data,
                        timestamp: this.apiResponse.timestamp,
                        headers: this.apiResponse.headers ? JSON.parse(JSON.stringify(this.apiResponse.headers, null, 2)) : null
                    };
                    content = JSON.stringify(cleanResponse, null, 2);
                    break;
                case 'xml':
                    content = typeof this.apiResponse.data === 'string' 
                        ? this.apiResponse.data 
                        : JSON.stringify(this.apiResponse.data);
                    break;
                case 'txt':
                    content = typeof this.apiResponse.data === 'string'
                        ? this.apiResponse.data
                        : JSON.stringify(this.apiResponse.data, null, 2);
                    break;
                default:
                    const defaultCleanResponse = {
                        status: this.apiResponse.status,
                        statusText: this.apiResponse.statusText,
                        data: this.apiResponse.data,
                        timestamp: this.apiResponse.timestamp
                    };
                    content = JSON.stringify(defaultCleanResponse, null, 2);
            }

            fs.writeFileSync(filePath, content);
            console.log(`💾 Response saved to: ${filePath}`);
            
        } catch (error) {
            throw new Error(`Failed to save response: ${error.message}`);
        }
    }

    /**
     * Get current response
     * @returns {object} Current API response
     */
    getResponse() {
        return this.apiResponse;
    }

    /**
     * Get last request details
     * @returns {object} Last request details
     */
    getLastRequest() {
        return this.lastRequest;
    }

    /**
     * Reset API page state
     */
    reset() {
        this.apiResponse = null;
        this.lastRequest = null;
        console.log('🔄 API Page state reset');
    }

    /**
     * Print API response summary
     */
    printResponseSummary() {
        if (!this.apiResponse) {
            console.log('📋 No API response available');
            return;
        }

        console.log('📋 API Response Summary:');
        console.log(`   Status: ${this.apiResponse.status}`);
        console.log(`   Status Text: ${this.apiResponse.statusText}`);
        console.log(`   Timestamp: ${this.apiResponse.timestamp}`);
        console.log(`   Content Type: ${this.apiResponse.headers?.['content-type'] || 'N/A'}`);
        console.log(`   Data Type: ${typeof this.apiResponse.data}`);
        
        if (typeof this.apiResponse.data === 'string') {
            console.log(`   Data Length: ${this.apiResponse.data.length} characters`);
        } else if (typeof this.apiResponse.data === 'object') {
            console.log(`   Data Keys: ${Object.keys(this.apiResponse.data)}`);
        }
    }
}

module.exports = { APIPage };