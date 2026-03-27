    import { test, expect } from '@playwright/test';

test.only('Calender validation', async ({ page }) =>{

    const Date = "30";
    const Month = "August";
    const Year = "2024";

    await page.goto("https://rahulshettyacademy.com/seleniumPractise/#/offers");

    await page.locator(".react-date-picker__inputGroup").click();
    await page.locator(".react-calendar__navigation__label").click();
    await page.locator(".react-calendar__navigation__label").click();
    //await page.locator(".react-calendar__decade-view__years").filter
    await page.getByText(Year).click();

await page.locator(".react-calendar__year-view").click();

await page.locator("//abbr[text()='"+Date+"']").click();
  

});