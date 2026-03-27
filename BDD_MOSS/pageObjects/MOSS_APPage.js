class MOSS_APPage {
  /**
   * @param {import('playwright').Page} page - Playwright page object
   */
  constructor(page) {
    this.page = page;
    this.applicationUrl = "https://jagtapab:-=ch9g7WrIca@o2awqmossw001/aphomepage/apindex.html";
    
    // Frame locators
    this.navigationFrame = this.page.locator('frame[name="navigation"]');
    this.workBenchesFrame = this.page.locator('iframe[name="WorkBenches"]');
    this.mainFrame = this.page.locator('frame[name="MainFrame"]');
    
    // Element locators within frames
    this.waitingForDocsLink = 'a[id="tree_WorkGroupst47"]';
    this.toBeWorkedOnLink = 'a[id="tree_WorkGroupst48"]';
    this.searchInput = 'input[id="stext"]';
    this.searchButton = 'input[id="bsearch"]';
  }

  /**
   * Navigate to MOSS AP application
   */
  async navigateToApplication() {
    await this.page.goto(this.applicationUrl);
    await this.page.waitForLoadState('networkidle');
    await this.page.waitForTimeout(3000); // Allow for full page load
  }

  /**
   * Navigate to Waiting for Docs section and expand it
   */
  async navigateToWaitingForDocs() {
    // Navigate to navigation frame, then to WorkBenches frame
    const navigationFrame = await this.navigationFrame.contentFrame();
    const workBenchFrame = await navigationFrame.locator(this.workBenchesFrame).contentFrame();
    
    // Click on Waiting For Docs to expand
    await workBenchFrame.locator(this.waitingForDocsLink).click();
    await this.page.waitForTimeout(2000);
  }

  /**
   * Click on "To Be Worked On" link
   */
  async clickToBeWorkedOn() {
    // Navigate through frames to find To Be Worked On link
    const navigationFrame = await this.navigationFrame.contentFrame();
    const workBenchFrame = await navigationFrame.locator(this.workBenchesFrame).contentFrame();
    
    // Click on To Be Worked On link
    await workBenchFrame.locator(this.toBeWorkedOnLink).click();
    await this.page.waitForLoadState('networkidle');
    await this.page.waitForTimeout(3000);
  }

  /**
   * Search for a specific order ID
   * @param {string} orderId - The order ID to search for
   */
  async searchForOrder(orderId) {
    // Switch back to default content and then to main frame
    const mainFrame = await this.mainFrame.contentFrame();
    
    // Clear and enter search text
    await mainFrame.locator(this.searchInput).clear();
    await mainFrame.locator(this.searchInput).fill(orderId);
    
    // Click search button
    await mainFrame.locator(this.searchButton).click();
    await this.page.waitForLoadState('networkidle');
    await this.page.waitForTimeout(3000);
  }

  /**
   * Click on the order link from search results
   * @param {string} orderId - The order ID to click on
   */
  async clickOrderLink(orderId) {
    const mainFrame = await this.mainFrame.contentFrame();
    
    // Wait for and click the order link
    await mainFrame.locator(`a:has-text("${orderId}")`).waitFor({ state: 'visible' });
    await mainFrame.locator(`a:has-text("${orderId}")`).click();
    await this.page.waitForLoadState('networkidle');
    await this.page.waitForTimeout(5000); // Allow for order details to load
  }

  /**
   * Validate that a specific field contains expected text
   * @param {string} fieldName - The field name to validate
   * @param {string} expectedValue - The expected value
   * @returns {Promise<boolean>}
   */
  async validateFieldValue(fieldName, expectedValue) {
    const mainFrame = await this.mainFrame.contentFrame();
    
    // Wait for the page to contain the field
    await mainFrame.waitForSelector('body', { state: 'attached' });
    
    // Get page content and check if it contains the field and expected value
    const pageContent = await mainFrame.textContent('body');
    
    // Check if both field name and expected value are present
    const hasField = pageContent.includes(fieldName);
    const hasValue = pageContent.includes(expectedValue);
    
    console.log(`Field validation - Field: ${fieldName}, Expected: ${expectedValue}`);
    console.log(`Field found: ${hasField}, Value found: ${hasValue}`);
    
    return hasField && hasValue;
  }

  /**
   * Get the current page text content
   * @returns {Promise<string>}
   */
  async getPageContent() {
    const mainFrame = await this.mainFrame.contentFrame();
    return await mainFrame.textContent('body');
  }

  /**
   * Wait for page title to contain specific text
   * @param {string} titleText - Text to wait for in title
   */
  async waitForTitle(titleText) {
    await this.page.waitForFunction(
      (text) => document.title.includes(text),
      titleText
    );
  }

  /**
   * Comprehensive workflow for MOSS AP testing
   * @param {string} orderId - Order ID to search for
   * @param {string} expectedJobTitle - Expected job title value
   */
  async performCompleteWorkflow(orderId, expectedJobTitle) {
    await this.navigateToApplication();
    await this.navigateToWaitingForDocs();
    await this.clickToBeWorkedOn();
    await this.searchForOrder(orderId);
    await this.clickOrderLink(orderId);
    
    // Validate job title
    const isValid = await this.validateFieldValue("Job Title", expectedJobTitle);
    
    if (!isValid) {
      const pageContent = await this.getPageContent();
      console.log("Current page content:", pageContent);
      throw new Error(`Job Title validation failed. Expected: ${expectedJobTitle}, not found in page.`);
    }
    
    return isValid;
  }
}

module.exports = { MOSS_APPage };