const reporter = require('cucumber-html-reporter');
const fs = require('fs');
const path = require('path');

// Ensure test-results directory exists
const testResultsDir = path.join(__dirname, 'test-results');
if (!fs.existsSync(testResultsDir)) {
    fs.mkdirSync(testResultsDir, { recursive: true });
}

// Get current timestamp for report naming
const timestamp = new Date().toISOString().replace(/[:.]/g, '-').replace('T', '_').split('.')[0];

const options = {
    theme: 'bootstrap',
    jsonFile: path.join(testResultsDir, 'cucumber-report.json'),
    output: path.join(testResultsDir, `cucumber-html-report-${timestamp}.html`),
    reportSuiteAsScenarios: true,
    scenarioTimestamp: true,
    launchReport: false,
    metadata: {
        "Test Environment": "Development",
        "Browser": "Chrome",
        "Platform": "Windows",
        "Parallel": "No",
        "Executed": "Local Machine"
    },
    failedSummaryReport: true,
    brandTitle: 'SOAP API to MOSS AP Workflow - BDD Test Report',
    name: 'Playwright Automation BDD Tests',
    columnLayout: 1,
    storeScreenshots: true,
    noInlineScreenshots: false
};

// Check if JSON file exists before generating report
const jsonFilePath = options.jsonFile;
if (fs.existsSync(jsonFilePath)) {
    reporter.generate(options);
    console.log(`✅ HTML Report Generated: ${options.output}`);
    
    // Also create a latest report without timestamp
    const latestReportPath = path.join(testResultsDir, 'cucumber-html-report-latest.html');
    const reportOptions = { ...options, output: latestReportPath };
    reporter.generate(reportOptions);
    console.log(`✅ Latest Report: ${latestReportPath}`);
    
    console.log('\n📊 Report Details:');
    console.log(`- JSON Source: ${jsonFilePath}`);
    console.log(`- HTML Report: ${options.output}`);
    console.log(`- Latest Report: ${latestReportPath}`);
} else {
    console.log(`❌ JSON report file not found: ${jsonFilePath}`);
    console.log('Please run the cucumber tests first to generate the JSON output.');
    process.exit(1);
}