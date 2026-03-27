class MassWorkbench {
    constructor(page) {
        this.page = page;
        
        // Locators
        this.workbenchTitle = page.locator('[data-testid="workbench-title"]');
        this.searchInput = page.locator('input[placeholder*="search"]');
        this.searchButton = page.locator('button[type="submit"]');
        this.resultsTable = page.locator('[data-testid="results-table"]');
        this.loadingSpinner = page.locator('.loading-spinner');
        this.errorMessage = page.locator('.error-message');
    }

    async navigateToWorkbench() {
        await this.page.goto('/workbench');
        await this.page.waitForLoadState('networkidle');
    }

    async searchForRecord(searchTerm) {
        await this.searchInput.fill(searchTerm);
        await this.searchButton.click();
        await this.loadingSpinner.waitFor({ state: 'hidden' });
    }

    async getSearchResults() {
        return await this.resultsTable.locator('tr').count();
    }

    async isWorkbenchLoaded() {
        return await this.workbenchTitle.isVisible();
    }

    async clearSearch() {
        await this.searchInput.clear();
    }
}

module.exports = {MassWorkbench};