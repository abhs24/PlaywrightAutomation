class SearchOrderPage {
  constructor(page) {
    this.page = page;
    
    // Enhanced selectors for MOSS AP application
    this.selectors = {
      searchInput: [
        'input[placeholder*="search with Order"]',
        'input[name*="searchOrder"]',
        '#searchOrderField',
        'input[type="text"]'
      ],
      searchButton: [
        'button:has-text("Search")',
        'input[type="submit"]',
        '.search-btn',
        '[data-action="search"]',
        'input[value="Search"]'
      ],
      searchResults: [
        '.search-results',
        '.results-container',
        '.search-output',
        'table.results-table',
        '.data-grid'
      ],
      noResultsMessage: [
        '.no-results',
        '.empty-message',
        ':text("No results found")',
        '.no-data'
      ]
    };
    
    console.log('🔍 SearchOrderPage initialized with enhanced selectors');
  }

  /**
   * Enter search term in the search field
   * @param {string} searchTerm - The term to search for
   */
  async enterSearchTerm(searchTerm) {
    console.log(`🔍 Entering search term: ${searchTerm}`);
    
    let searchInput = null;
    for (const selector of this.selectors.searchInput) {
      try {
        searchInput = this.page.locator(selector).first();
        if (await searchInput.isVisible({ timeout: 5000 })) {
          break;
        }
      } catch (error) {
        continue;
      }
    }
    
    if (!searchInput) {
      throw new Error('Search input field not found');
    }
    
    await searchInput.clear();
    await searchInput.fill(searchTerm);
    console.log(`✅ Search term entered: ${searchTerm}`);
  }

  /**
   * Click the search button
   */
  async clickSearchButton() {
    console.log('🔍 Clicking search button');
    
    let searchButton = null;
    for (const selector of this.selectors.searchButton) {
      try {
        searchButton = this.page.locator(selector).first();
        if (await searchButton.isVisible({ timeout: 5000 })) {
          break;
        }
      } catch (error) {
        continue;
      }
    }
    
    if (!searchButton) {
      throw new Error('Search button not found');
    }
    
    await searchButton.click();
    await this.page.waitForTimeout(2000); // Wait for search to process
    console.log('✅ Search button clicked');
  }

  /**
   * Verify search results contain the specified control number
   * @param {string} controlNumber - The control number to verify
   */
  async verifySearchResultsContain(controlNumber) {
    console.log(`🔍 Verifying search results contain: ${controlNumber}`);
    
    // Wait for search results or no results message
    try {
      await this.page.waitForSelector('.search-results, .no-results, table', { timeout: 15000 });
    } catch (error) {
      console.log('⚠️ Search results took longer than expected');
    }
    
    // Check if results contain the control number
    const controlNumberLocators = [
      `a:has-text("${controlNumber}")`,
      `td:has-text("${controlNumber}")`,
      `tr:has-text("${controlNumber}")`,
      `.control-number:has-text("${controlNumber}")`,
      `[data-control-number="${controlNumber}"]`
    ];
    
    for (const locator of controlNumberLocators) {
      const element = this.page.locator(locator).first();
      if (await element.isVisible({ timeout: 2000 }).catch(() => false)) {
        console.log(`✅ ControlNumber found in search results: ${controlNumber}`);
        return true;
      }
    }
    
    console.log(`❌ ControlNumber not found in search results: ${controlNumber}`);
    return false;
  }

  /**
   * Click on a specific search result by control number
   * @param {string} controlNumber - The control number to click on
   */
  async clickOnSearchResult(controlNumber) {
    console.log(`🔗 Clicking on search result: ${controlNumber}`);
    
    const controlNumberLocators = [
      `a:has-text("${controlNumber}")`,
      `td:has-text("${controlNumber}") a`,
      `tr:has-text("${controlNumber}") a`,
      `.control-number:has-text("${controlNumber}")`,
      `[data-control-number="${controlNumber}"] a`
    ];
    
    for (const locator of controlNumberLocators) {
      const element = this.page.locator(locator).first();
      if (await element.isVisible({ timeout: 5000 }).catch(() => false)) {
        await element.click();
        console.log(`✅ Clicked on search result: ${controlNumber}`);
        return true;
      }
    }
    
    throw new Error(`Could not click on search result for ControlNumber: ${controlNumber}`);
  }

  /**
   * Verify no results message is displayed
   */
  async verifyNoResultsMessage() {
    console.log('🔍 Verifying no results message');
    
    for (const selector of this.selectors.noResultsMessage) {
      const element = this.page.locator(selector).first();
      if (await element.isVisible({ timeout: 10000 }).catch(() => false)) {
        console.log('✅ No results message found');
        return true;
      }
    }
    
    console.log('❌ No results message not found');
    return false;
  }

  /**
   * Check if new search can be performed (page is functional)
   */
  async canPerformNewSearch() {
    console.log('🔍 Checking if new search can be performed');
    
    let searchInput = null;
    for (const selector of this.selectors.searchInput) {
      try {
        searchInput = this.page.locator(selector).first();
        if (await searchInput.isVisible({ timeout: 5000 })) {
          break;
        }
      } catch (error) {
        continue;
      }
    }
    
    if (searchInput && await searchInput.isEnabled()) {
      console.log('✅ New search can be performed');
      return true;
    }
    
    console.log('❌ Cannot perform new search');
    return false;
  }

  // Additional methods for workflow steps
  async searchForOrder(orderNumber) {
    console.log(`Searching for order: ${orderNumber}`);
    await this.searchInput.fill(orderNumber);
    await this.searchButton.click();
    await this.waitForResults();
  }

  async openOrder(orderNumber) {
    console.log(`Opening order: ${orderNumber}`);
    // First search for the order if not already searched
    if (await this.searchInput.inputValue() !== orderNumber) {
      await this.searchForOrder(orderNumber);
    }
    // Click on the first matching order result
    const orderLink = this.page.locator(`a:has-text("${orderNumber}"), .order-item:has-text("${orderNumber}")`).first();
    await orderLink.click();
  }
}

module.exports = { SearchOrderPage };