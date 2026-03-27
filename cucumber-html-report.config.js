module.exports = {
  default: {
    features: ['BDD_MOSS/Features/SOAP_API_to_MOSS_AP_Workflow.feature'],
    require: ['BDD_MOSS/stepDefinations/SOAP_API_to_MOSS_AP_Workflow.steps.cjs'],
    format: [
      'progress-bar',
      'json:test-results/cucumber-report.json',
      'html:test-results/cucumber-report.html'
    ],
    parallel: 0,
    timeout: 60000,
    formatOptions: {
      snippetInterface: 'async-await',
      colorsEnabled: true
    },
    dryRun: false,
    failFast: false,
    strict: false,
    worldParameters: {
      timeout: 60000
    }
  }
};