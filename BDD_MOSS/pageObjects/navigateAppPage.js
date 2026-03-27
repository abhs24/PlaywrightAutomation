const fs = require('fs');
const path = require('path');

/**
 * Reads URLs from appUrls.properties and returns an object mapping app names to URLs.
 */
function readAppUrls() {
  const urls = {};
  const filePath = path.resolve(__dirname, '../utils/appUrls.properties');
  
  if (fs.existsSync(filePath)) {
    const fileContent = fs.readFileSync(filePath, 'utf8');
    const lines = fileContent.split('\n');
    
    lines.forEach(line => {
      const trimmedLine = line.trim();
      if (trimmedLine && !trimmedLine.startsWith('#')) {
        const index = trimmedLine.indexOf('=');
        if (index > 0) {
          const key = trimmedLine.substring(0, index).trim();
          const value = trimmedLine.substring(index + 1).trim();
          if (key && value) {
            urls[key] = value;
          }
        }
      }
    });
  }
  return urls;
}
/**
 * Gets the raw URL for the specified application.
 * @param {string} appName - Application name (e.g., 'MOSS-AP')
 * @returns {string} The URL as stored in the properties file
 */
function getAppUrl(appName) {
    const urls = readAppUrls();
    const url = urls[appName];
    if (!url) {
        throw new Error(`No URL mapping found for application: ${appName}`);
    }
    return url;
}
/**
 * Navigates to the application URL using Playwright.
 * @param {import('playwright').Page} page - Playwright page object
 * @param {string} appName - Application name (e.g., 'MOSS-AP')
 */
async function navigateToApplication(page, appName) {
  const urls = readAppUrls();
  const url = urls[appName];
  if (!url) {
    throw new Error(`No URL mapping found for application: ${appName}`);
  }
  await page.goto(url);
  console.log(`Navigated to ${appName} application at ${url}`);
}

module.exports = { navigateToApplication };
