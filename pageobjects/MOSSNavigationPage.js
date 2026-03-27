class MOSSNavigationPage {
  /**
   * @param {import('playwright').Page} page - Playwright page object
   */
  constructor(page) {
    this.page = page;
  }

  async navigateToApplication(appName) {
    const appUrls = {
      'MOSS': 'https://jagtapab:-=ch9g7WrIca@o2awqmossw001/aphomepage/apindex.html',
      'MOSS-AP': 'https://jagtapab:-=ch9g7WrIca@o2awqmossw001/aphomepage/apindex.html', // Add your actual URL here
    };
    const url = this.urls[appName];
    if (!url) {
      throw new Error(`No URL mapping found for application: ${appName}`);
    }
    await this.page.goto(url);
    console.log(`Navigated to ${appName} application at ${url}`);
  }
}

const fs = require('fs');
const path = require('path');

class MOSSNavigationPage {
  /**
   * @param {import('playwright').Page} page - Playwright page object
   */
  constructor(page) {
    this.page = page;
    this.urls = this.loadUrls();
  }

  loadUrls() {
    const urls = {};
    const filePath = path.resolve(__dirname, '../utils/appUrls.properties');
    if (fs.existsSync(filePath)) {
      const lines = fs.readFileSync(filePath, 'utf-8').split('\n');
      for (const line of lines) {
        const trimmed = line.trim();
        if (trimmed && !trimmed.startsWith('#')) {
          const [key, value] = trimmed.split('=');
          if (key && value) urls[key] = value;
        }
      }
    }
    return urls;
  }

  async navigateToApplication(appName) {
    const url = this.urls[appName];
    if (!url) {
      throw new Error(`No URL mapping found for application: ${appName}`);
    }
    await this.page.goto(url);
    console.log(`Navigated to ${appName} application at ${url}`);
  }
}

module.exports = { MOSSNavigationPage };
module.exports = { MOSSNavigationPage };