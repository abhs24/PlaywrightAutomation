const { test, expect } = require('@playwright/test');
//Autoomation alert PopUPs,hover mouse action
test("PopUp validation", async ({page}) => {
    await page.goto("https://rahulshettyacademy.com/AutomationPractice/");
    await expect(page.locator("#displayed-text")).toBeVisible();
    await page.locator("#hide-textbox").click();
    await expect(page.locator("#displayed-text")).toBeHidden();
    await page.pause();
    
     //we can also use dialog.dismiss() to cancel the alert
    page.on('dialog',dialog=>dialog.accept());
   
     //we can also use dialog.dismiss() to cancel the alert

 //page.on('dialog',dialog=>dialog.dismiss());
    await page.locator("#confirmbtn").click();

    //hover mouse action
    await page.locator("#mousehover").hover();

    //iframe handling

    const framepage=page.frameLocator("#courses-iframe");
   await framepage.locator("li a[href*='lifetime-access']:visible").click(); 
   const textChek= await framepage.locator(".text h2").textContent();
   console.log(textChek.split(" ")[1]);

});
