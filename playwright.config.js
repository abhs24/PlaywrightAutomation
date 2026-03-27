const { chromium, defineConfig, devices } = require('@playwright/test');

module.exports = defineConfig({
  testDir: './tests/',
  //Global timeout for one test case
  timeout:40*1000,
  //timeout for each await test
  expect:{
    timeout:15000
  } ,

 reporter: [['html', { outputFolder: 'playwright-report', open: 'never' }]],
 
  use: {

   browserName:'chromium',
   headless: false,
   baseURL: process.env.BASE_URL


  },

  
 
});
