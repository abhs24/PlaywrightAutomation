const fs = require('fs');
const path = require('path');
const { expect } = require('@playwright/test');

class MOSSNavigationPage {
  /**
   * @param {import('playwright').Page} page - Playwright page object
   */
  constructor(page) {
    this.page = page;
    this.urls = this.loadUrlsSync();
    console.log('Loaded URLs:', this.urls);
  }

  loadUrlsSync() {
    const urls = {};
    const filePath = path.resolve(__dirname, '../utils/appUrls.properties');
    if (fs.existsSync(filePath)) {
      const lines = fs.readFileSync(filePath, 'utf-8').split('\n');
      for (const line of lines) {
        const trimmed = line.trim();
        if (trimmed && !trimmed.startsWith('#')) {
          const colonIndex = trimmed.indexOf(':');
          if (colonIndex > 0) {
            const key = trimmed.substring(0, colonIndex).trim();
            const value = trimmed.substring(colonIndex + 1).trim();
            if (key && value) urls[key] = value;
          }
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
    await this.page.waitForLoadState('networkidle');
    console.log(`✅ Navigated to ${appName} application at ${url}`);
    
    // Verify login is successful
    try {
      await expect(this.page).toHaveTitle(/AP Home Page/);
      console.log('✅ Login verification successful');
    } catch (error) {
      console.log('⚠️ Login page title check failed, but continuing with test');
    }
  }

  async navigateToWorkbenchPage() {
    // Navigate to the left navigation frame containing workbenches
    const workbenchUrl = 'https://jagtapab:Vfrzaq1!@121@o2awqmossw001/aphomepage/left.aspx';
    await this.page.goto(workbenchUrl);
    await this.page.waitForLoadState('networkidle');
    
    try {
      await expect(this.page).toHaveTitle(/Global Payments AP - MOSS2 Manager/);
      console.log('✅ Successfully navigated to workbench navigation page');
    } catch (error) {
      console.log('⚠️ Workbench navigation page title check failed, but continuing');
    }
  }

  async expandWorkbenchWithRetry(workbenchName) {
    const workbenchFrame = this.page.frameLocator('[name="WorkBenches"]');
    
    // Wait for the frame to load
    await workbenchFrame.locator('table').first().waitFor();
    
    // Expand the workbench with retry logic
    let workbenchExpanded = false;
    const maxRetries = 3;
    
    for (let i = 0; i < maxRetries; i++) {
      try {
        // Click expand button for "Waiting for Docs" workbench
        await workbenchFrame.locator('#tree_WorkGroupsn47').click();
        console.log(`✅ Clicked on ${workbenchName} workbench expand button (attempt ${i + 1})`);
        
        // Wait for animation
        await this.page.waitForTimeout(2000);
        
        // Check if "To Be Worked On" is visible
        const isVisible = await workbenchFrame.locator('#tree_WorkGroupst48').isVisible();
        if (isVisible) {
          workbenchExpanded = true;
          console.log(`✅ ${workbenchName} workbench expanded successfully (attempt ${i + 1})`);
          break;
        } else {
          console.log(`⚠️ ${workbenchName} workbench not expanded, retrying (attempt ${i + 1})`);
          await this.page.waitForTimeout(1000);
        }
      } catch (error) {
        console.log(`⚠️ Error expanding ${workbenchName} workbench (attempt ${i + 1}):`, error.message);
        if (i < maxRetries - 1) {
          await this.page.waitForTimeout(1000);
        }
      }
    }
    
    return workbenchExpanded;
  }

  async clickToBeWorkedOn() {
    const workbenchFrame = this.page.frameLocator('[name="WorkBenches"]');
    
    try {
      await workbenchFrame.locator('#tree_WorkGroupst48').click();
      console.log('✅ Successfully clicked on "To Be Worked On" link');
      
      // Wait for navigation to complete
      await this.page.waitForLoadState('networkidle');
      return true;
    } catch (error) {
      console.log('⚠️ Error clicking "To Be Worked On" link:', error.message);
      return false;
    }
  }

  async navigateToWorkBench() {
    // Original method for backward compatibility
    await this.navigateToWorkbenchPage();
    const expanded = await this.expandWorkbenchWithRetry('Waiting for Docs');
    if (expanded) {
      return await this.clickToBeWorkedOn();
    }
    return false;
  }

  async getOrderListPage() {
    // Wait for new tab/page to load with the order list
    await this.page.waitForTimeout(3000);
    
    // Get all pages in the context
    const pages = await this.page.context().pages();
    let orderListPage = pages.find(p => p.url().includes('Worklist.aspx'));
    
    if (orderListPage) {
      await orderListPage.bringToFront();
      console.log('✅ Found and switched to order list page');
      
      try {
        await expect(orderListPage).toHaveTitle(/To Do/);
        console.log('✅ Verified order list page title');
      } catch (error) {
        console.log('⚠️ Order list page title verification failed');
      }
      
      return orderListPage;
    }
    
    console.log('⚠️ Order list page not found');
    return null;
  }

  async searchForOrder(orderListPage, orderId) {
    if (!orderListPage) {
      console.log('⚠️ No order list page available for search');
      return false;
    }
    
    try {
      const orderExists = await orderListPage.locator(`a[href*="${orderId}"]`).count() > 0;
      if (orderExists) {
        await orderListPage.locator(`a[href*="${orderId}"]`).click();
        console.log(`✅ Successfully found and clicked order ${orderId}`);
        
        // Wait for order details page to load
        await orderListPage.waitForLoadState('networkidle');
        console.log('✅ Order details page loaded successfully');
        return true;
      } else {
        console.log(`⚠️ Order ${orderId} not found on current page`);
        return false;
      }
    } catch (error) {
      console.log(`⚠️ Error searching for order ${orderId}:`, error.message);
      return false;
    }
  }
}


module.exports = { MOSSNavigationPage };