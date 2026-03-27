module.exports = {
  default: {
    features: ['BDD_MOSS/Features/AutomationScript_20251222_000000.feature'],
    requireModule: [],
    require: ['BDD_MOSS/stepDefinations/AutomationScript_20251222_000000.steps.cjs'],
    format: [
      'progress-bar'
    ],
    formatOptions: {
      snippetInterface: 'async-await'
    },
    parallel: 0,
    timeout: 60000,
    retry: 0,
    publishQuiet: true
  }
};