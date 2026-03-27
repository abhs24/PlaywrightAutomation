/**
 * GlobalVariables utility class for storing and retrieving shared data across test scenarios
 * This class manages SOAP API response data and other shared test variables
 */
class GlobalVariables {
    constructor() {
        this.variables = new Map();
        this.resetVariables();
    }

    /**
     * Reset all variables to default state
     */
    resetVariables() {
        this.variables.clear();
        this.variables.set('CONTROL_NUMBER', null);
        this.variables.set('STATUS', null);
        this.variables.set('REFERENCE_NUMBER', null);
        this.variables.set('RESPONSE_CODE', null);
        this.variables.set('API_RESPONSE', null);
        this.variables.set('TEST_TIMESTAMP', new Date().toISOString());
    }

    /**
     * Set a variable value
     * @param {string} key - Variable name
     * @param {any} value - Variable value
     */
    setVariable(key, value) {
        console.log(`🔧 Setting GlobalVariable: ${key} = ${value}`);
        this.variables.set(key.toString().toUpperCase(), value);
    }

    /**
     * Get a variable value
     * @param {string} key - Variable name
     * @returns {any} Variable value
     */
    getVariable(key) {
        const value = this.variables.get(key.toString().toUpperCase());
        console.log(`🔍 Getting GlobalVariable: ${key} = ${value}`);
        return value;
    }

    /**
     * Check if a variable exists and has a value
     * @param {string} key - Variable name
     * @returns {boolean} True if variable exists and is not null/undefined
     */
    hasVariable(key) {
        const value = this.variables.get(key.toString().toUpperCase());
        return value !== null && value !== undefined && value !== '';
    }

    /**
     * Set SOAP API response data
     * @param {Object} responseData - Response data object
     */
    setSOAPResponseData(responseData) {
        if (responseData.controlNumber) {
            this.setVariable('CONTROL_NUMBER', responseData.controlNumber);
        }
        if (responseData.status) {
            this.setVariable('STATUS', responseData.status);
        }
        if (responseData.responseCode) {
            this.setVariable('RESPONSE_CODE', responseData.responseCode);
        }
        if (responseData.referenceNumber) {
            this.setVariable('REFERENCE_NUMBER', responseData.referenceNumber);
        }
        if (responseData.fullResponse) {
            this.setVariable('API_RESPONSE', responseData.fullResponse);
        }
        
        console.log('✅ SOAP API response data stored in GlobalVariables');
    }

    /**
     * Get all SOAP API related variables
     * @returns {Object} Object containing all SOAP API variables
     */
    getSOAPResponseData() {
        return {
            controlNumber: this.getVariable('CONTROL_NUMBER'),
            status: this.getVariable('STATUS'),
            responseCode: this.getVariable('RESPONSE_CODE'),
            referenceNumber: this.getVariable('REFERENCE_NUMBER'),
            apiResponse: this.getVariable('API_RESPONSE')
        };
    }

    /**
     * Get all variables as an object
     * @returns {Object} All variables
     */
    getAllVariables() {
        const result = {};
        for (const [key, value] of this.variables) {
            result[key] = value;
        }
        return result;
    }

    /**
     * Print all variables (for debugging)
     */
    printAllVariables() {
        console.log('📋 GlobalVariables Summary:');
        for (const [key, value] of this.variables) {
            console.log(`  ${key}: ${value}`);
        }
    }

    /**
     * Save variables to file for persistence
     * @param {string} filePath - Path to save the variables
     */
    saveToFile(filePath = 'tempFolder/GlobalVariables.json') {
        const fs = require('fs');
        const path = require('path');
        
        const fullPath = path.resolve(filePath);
        const dir = path.dirname(fullPath);
        
        // Ensure directory exists
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, { recursive: true });
        }
        
        const data = this.getAllVariables();
        fs.writeFileSync(fullPath, JSON.stringify(data, null, 2));
        console.log(`💾 GlobalVariables saved to: ${fullPath}`);
    }

    /**
     * Load variables from file
     * @param {string} filePath - Path to load the variables from
     */
    loadFromFile(filePath = 'tempFolder/GlobalVariables.json') {
        const fs = require('fs');
        const path = require('path');
        
        const fullPath = path.resolve(filePath);
        
        if (fs.existsSync(fullPath)) {
            const data = JSON.parse(fs.readFileSync(fullPath, 'utf8'));
            for (const [key, value] of Object.entries(data)) {
                this.variables.set(key, value);
            }
            console.log(`📂 GlobalVariables loaded from: ${fullPath}`);
        } else {
            console.log(`⚠️ GlobalVariables file not found: ${fullPath}`);
        }
    }
}

// Create a singleton instance
const globalVariables = new GlobalVariables();

module.exports = { GlobalVariables, globalVariables };