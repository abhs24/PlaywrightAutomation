// playwright test for fetching Apple stock value from nasdaq.com
const { test, expect } = require('@playwright/test');

test('Fetch Apple stock value from Nasdaq', async ({ page }) => {
  // Go to Nasdaq
  await page.goto('https://www.nasdaq.com');

  // Open search
  await page.getByRole('textbox', { name: 'Search Button - Click to open the Search Overlay Modal Box' }).click();

  // Type APPLE and submit
  await page.getByRole('textbox', { name: 'Search Nasdaq.com' }).fill('APPLE');
  await page.getByRole('textbox', { name: 'Search Nasdaq.com' }).press('Enter');

  // Click on Apple Inc. Common Stock (AAPL)
  await page.getByRole('link', { name: /Apple Inc. Common Stock \(AAPL\)/ }).click();

  // Wait for the price to be visible
  const price = await page.locator('text=/\$[0-9,.]+/').first();
  await expect(price).toBeVisible();
  const value = await price.textContent();
  console.log('Current Apple Stock Value:', value);
});
