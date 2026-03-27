#!/usr/bin/env node

const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🚀 Starting SOAP API to MOSS AP Workflow BDD Tests with HTML Reporting...\n');

// Ensure test-results directory exists
const testResultsDir = path.join(__dirname, 'test-results');
if (!fs.existsSync(testResultsDir)) {
    fs.mkdirSync(testResultsDir, { recursive: true });
    console.log('📁 Created test-results directory');
}

// Clean previous reports
const cleanPreviousReports = () => {
    const files = ['cucumber-report.json', 'cucumber-report.html'];
    files.forEach(file => {
        const filePath = path.join(testResultsDir, file);
        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
            console.log(`🧹 Cleaned previous ${file}`);
        }
    });
};

// Run Cucumber tests
const runTests = () => {
    return new Promise((resolve, reject) => {
        console.log('🏃 Running Cucumber BDD tests...');
        
        const cucumber = spawn('npx', [
            'cucumber-js',
            '--config', 'cucumber-html-report.config.js'
        ], {
            stdio: 'inherit',
            shell: true
        });

        cucumber.on('close', (code) => {
            console.log(`\n📋 Tests completed with exit code: ${code}`);
            resolve(code);
        });

        cucumber.on('error', (error) => {
            console.error('❌ Error running tests:', error);
            reject(error);
        });
    });
};

// Generate HTML report
const generateReport = () => {
    return new Promise((resolve, reject) => {
        console.log('📊 Generating HTML report...');
        
        const reportGenerator = spawn('node', ['generate-html-report.js'], {
            stdio: 'inherit',
            shell: true
        });

        reportGenerator.on('close', (code) => {
            if (code === 0) {
                console.log('✅ HTML report generation completed successfully');
            } else {
                console.log(`⚠️ HTML report generation completed with code: ${code}`);
            }
            resolve(code);
        });

        reportGenerator.on('error', (error) => {
            console.error('❌ Error generating report:', error);
            reject(error);
        });
    });
};

// Main execution
const main = async () => {
    try {
        console.log('🎯 SOAP API to MOSS AP Workflow - BDD Test Suite');
        console.log('================================================\n');
        
        cleanPreviousReports();
        
        const testCode = await runTests();
        
        // Generate report regardless of test results
        await generateReport();
        
        console.log('\n📋 Test Execution Summary:');
        console.log('==========================');
        console.log(`Test Exit Code: ${testCode}`);
        console.log(`Reports Location: ${testResultsDir}`);
        
        if (testCode === 0) {
            console.log('✅ All tests passed!');
        } else {
            console.log('⚠️ Some tests failed or had issues. Check the HTML report for details.');
        }
        
        console.log('\n📊 Available Reports:');
        console.log('- JSON: test-results/cucumber-report.json');
        console.log('- HTML: test-results/cucumber-html-report-latest.html');
        console.log('- Timestamped HTML: test-results/cucumber-html-report-[timestamp].html');
        
    } catch (error) {
        console.error('❌ Error in test execution:', error);
        process.exit(1);
    }
};

// Handle process signals
process.on('SIGINT', () => {
    console.log('\n⚠️ Test execution interrupted by user');
    process.exit(1);
});

process.on('SIGTERM', () => {
    console.log('\n⚠️ Test execution terminated');
    process.exit(1);
});

main();