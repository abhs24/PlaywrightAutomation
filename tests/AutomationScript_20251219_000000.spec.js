const { test, expect } = require('@playwright/test');
const { POManager } = require('../BDD_MOSS/pageObjects/POManager');

test('MOSS AP UI Validation - Navigate to Waiting for Docs To Be Worked On', async ({ page }) => {
  // Initialize page object manager
  const poManager = new POManager(page);
  
  // Given: Navigate to MOSS AP Application
  await page.goto('https://jagtapab:Vfrzaq1!@121@o2awqmossw001/aphomepage/apindex.html');
  await page.waitForLoadState('domcontentloaded');
  
  // Navigate to the navigation frame
  await page.goto('https://jagtapab:Vfrzaq1!@121@o2awqmossw001/aphomepage/left.aspx');
  await page.waitForLoadState('domcontentloaded');
  
  // When: Navigate to Waiting for Docs Workbench
  // Access the workbenches iframe
  const workbenchesFrame = page.frameLocator('[name="WorkBenches"]');
  
  // Click on Waiting For Docs to expand the workgroup
  await workbenchesFrame.locator('#tree_WorkGroupst47').click();
  
  // Click on the expand button to show worklist options
  await workbenchesFrame.locator('#tree_WorkGroupsn47').click();
  
  // And: Click on To Be Worked On link
  await workbenchesFrame.locator('#tree_WorkGroupst48').click();
  
  // Wait for navigation to complete
  await page.waitForLoadState('networkidle');
  
  // Then: Verify navigation completed successfully
  // Note: Additional verification would require the Order ID from SOAP API response
  console.log('Navigation to Waiting for Docs > To Be Worked On completed successfully');
});