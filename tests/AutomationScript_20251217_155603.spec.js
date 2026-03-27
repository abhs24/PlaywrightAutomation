import { test, expect } from '@playwright/test';

test('AutomationScript_20251217_155603', async ({ page }) => {
  // Step 1: Navigate to MOSS AP Application
  await page.goto('https://jagtapab:Vfrzaq1!@121@o2awqmossw001/aphomepage/apindex.html');
  
  // Wait for page to load and verify login is successful
  await expect(page).toHaveTitle(/AP Home Page/);
  
  // Step 2: Navigate to left.aspx frame for navigation
  await page.goto('https://jagtapab:Vfrzaq1!@121@o2awqmossw001/aphomepage/left.aspx');
  
  // Wait for page to load
  await page.waitForLoadState('networkidle');
  
  // Step 3: Click on "To Be Worked On" link under Waiting for Docs workbench
  // The link is within an iframe named "WorkBenches" - use specific text including count
  const frame = page.frameLocator('[name="WorkBenches"]');
  await frame.getByRole('link', { name: 'To Be Worked On (81)' }).click();
  
  // Step 4: Switch to the new tab that opened
  const pagePromise = page.waitForEvent('popup');
  const newPage = await pagePromise;
  
  // Wait for the worklist page to load and verify workbench expands
  await newPage.waitForLoadState('networkidle');
  await expect(newPage).toHaveTitle(/To Do - To Be Worked On/);
  
  // Step 5: Click on order "A03250000FB"
  await newPage.getByRole('link', { name: 'A03250000FB' }).click();
  
  // Verify navigation to order details page
  await newPage.waitForLoadState('networkidle');
  await expect(newPage).toHaveTitle(/TEST SKG BLENDED/);
});