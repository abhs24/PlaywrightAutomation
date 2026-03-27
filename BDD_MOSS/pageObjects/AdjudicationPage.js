class AdjudicationPage {
    constructor(page) {
        this.page = page;
    }

    // Page elements
    get pageTitle() {
        return this.page.locator('h1');
    }

    get adjudicationTable() {
        return this.page.locator('table[data-testid="adjudication-table"]');
    }

    get addButton() {
        return this.page.locator('button[data-testid="add-adjudication"]');
    }

    get searchInput() {
        return this.page.locator('input[data-testid="search-adjudication"]');
    }

    get filterDropdown() {
        return this.page.locator('select[data-testid="filter-dropdown"]');
    }

    // Page actions
    async navigateToAdjudication() {
        await this.page.goto('/adjudication');
    }

    async searchAdjudication(searchTerm) {
        await this.searchInput.fill(searchTerm);
        await this.page.keyboard.press('Enter');
    }

    async addNewAdjudication() {
        await this.addButton.click();
    }

    async selectFilter(filterOption) {
        await this.filterDropdown.selectOption(filterOption);
    }

    async getAdjudicationCount() {
        return await this.adjudicationTable.locator('tbody tr').count();
    }

    async waitForPageLoad() {
        await this.page.waitForLoadState('networkidle');
        await this.pageTitle.waitFor({ state: 'visible' });
    }
}

module.exports = {AdjudicationPage};