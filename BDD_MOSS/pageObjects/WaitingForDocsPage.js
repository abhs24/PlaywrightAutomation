class WaitingForDocsPage {
  /**
   * @param {import('playwright').Page} page - Playwright page object
   */
  constructor(page) {
    this.page = page;
  }

  async getMainFrame() {
    return await this.page.locator('frame[name="MainFrame"]').contentFrame();
  }

  async navigateToWorkBench() {
    await this.page
      .locator('frame[name="navigation"]')
      .contentFrame()
      .locator('iframe[name="WorkBenches"]')
      .contentFrame()
      .locator('a[id="tree_WorkGroupst48"]')
      .click();
    await this.page.waitForLoadState('networkidle');
  }

  async clickOrderByControlNumber(mainFrame, controlNumber) {
    await mainFrame.locator(`a[href*="MOSSOrderID=${controlNumber}"]:has-text("${controlNumber}")`).click();
    await this.page.waitForLoadState('networkidle');
  }

  async acceptAllDocs(mainFrame) {
    const allDocsReceived = mainFrame.locator('a#btnAccept');
    await allDocsReceived.waitFor({ state: 'visible' });
    await allDocsReceived.click();
    await this.page.waitForLoadState('networkidle');
  }

  async proceedAction() {
    await this.page.locator('frame[name="MainFrame"]').contentFrame().locator('input#btnProceedAction').click();
  }

}


module.exports = { WaitingForDocsPage };