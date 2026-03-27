const path = require('path');

module.exports = {
  default: {
    features: [path.join(__dirname, 'BDD_MOSS', 'Features', 'SOAP_API_to_MOSS_AP_Workflow.feature')],
    require: [path.join(__dirname, 'BDD_MOSS', 'stepDefinations', 'SOAP_API_to_MOSS_AP_Workflow.steps.cjs')],
    format: ['progress-bar', 'html:test-results/soap-api-report.html'],
    parallel: 0,
    timeout: 60000
  }
};