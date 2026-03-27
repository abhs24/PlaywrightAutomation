import { test, expect } from '@playwright/test';



test('has title', async ({ page }) => {
  await page.goto('https://playwright.dev/');
//to print in output
console.log(await page.title());
  // Expect a title "to contain" a substring.
  await expect(page).toHaveTitle("Fast and reliable end-to-end testing for modern web apps | Playwright");
 
});


test('Testing through Page Fixture', async ({ page }) => {
  await page.goto('https://sso.teachable.com/secure/9521/identity/login/password?force=true');
console.log(await page.title());
  await page.locator("[id='email']").fill('rahulsheety');

 await page.locator("[id='password']").fill('rahulsheety');
 await page.locator("[value='Log in']").click();
console.log(await page.locator("[data-transition='entered']").textContent());
//assertion
await expect(page.locator("[data-transition='entered']")).toContainText('Incorrect');
});


test('Testing Amazon wesite by extracting multiple webelements', async ({ page }) => {
  const navLinks =  page.locator(".nav-ul a");
  
  await page.goto('https://www.amazon.com/ref=nav_logo');
  await page.title();
  //display 1st link
await navLinks.first().textContent();
console.log(await navLinks.first().textContent());
//display title of all links
const allNavLinkTexts = await navLinks.allTextContents();
console.log(await allNavLinkTexts);

});



test('UI Controls', async ({ page }) => {
  const navLinks =  page.locator(".nav-ul a");
  const documentlink=page.locator("[href*='documents-request']");
  
  await page.goto('https://rahulshettyacademy.com/loginpagePractise/');

  //Selct user from dropdown
  const dropdown = page.locator("Select.form-control");
  await dropdown.selectOption("Consultant");

//Select Radio button
  await page.locator(".radiotextsty").last().click();
await page.locator("#okayBtn").click();
   //page.pause() Playwright Inspector opens, allowing you to interact with the browser, debug, and inspect elements
//await page.pause()

//Assertion
console.log(await page.locator(".radiotextsty").last().isChecked());
await expect(page.locator(".radiotextsty").last()).toBeChecked();
// Ensure the first radio button is not checked because only the last one should be selected
await expect(page.locator(".radiotextsty").first()).not.toBeChecked();

//verfiying blinking text present on screen
await expect(documentlink).toHaveAttribute('class','blinkingText');

//Promise.all method is used to handle multiple asynchronous operations concurrently.
browser.newContext(); //this is open new browser

});


test('Child window handles', async ({ browser }) => {
  const context = await browser.newContext(); //this is open new browser
  const page = await context.newPage();
  const userName = page.locator('#username');
   await page.goto("https://rahulshettyacademy.com/loginpagePractise/");
    const documentLink = page.locator("[href*='documents-request']");

    //Promise.all method is used to handle multiple asynchronous operations concurrently.
    const [newPage]=await Promise.all(
      [
    context.waitForEvent('page'),//listen for any new page pending,rejected,fulfilled
     documentLink.click(),
    ])//newpage is opened after clicking on document link

 const  text = await newPage.locator('a[href="mailto:mentor@rahulshettyacademy.com"]').textContent();
 const arrayText=text.split("@")//split the text and get 3rd word
 const domain=arrayText[1].split(" ")[0];//split again to get domain name
console.log(domain);

await page.locator("#username").fill(domain);
    console.log(await page.locator("#username").inputValue());



});




test('MOSS AP', async ({ page }) => {
  
await page.goto('https://jagtapab:-=ch9g7WrIca@o2awqmossw001/aphomepage/apindex.html');
 console.log(await page.title());

 //display all links
  const navLinks =  page.locator("#body a");
  console.log(await navLinks.textContent());

});

//codegen test for google
test('test', async ({ page }) => {
  await page.goto('https://www.google.com/?zx=1760681129112&no_sw_cr=1');
  await page.getByRole('link', { name: 'Gmail' }).click();
  await page.getByRole('link', { name: 'Open the Sign into Gmail page' }).click();
  await page.getByRole('textbox', { name: 'Email or phone' }).fill('snckknsck');
  await page.getByRole('button', { name: 'Next' }).click();
  await page.getByText('This browser or app may not').click();
  await page.getByText('Try using a different browser').click();
  await page.getByRole('link', { name: 'Try again' }).click();
});


//
test('@Webst Client App login', async ({ page }) => {

  const email="anshika@gmail.com";
  const productName='ZARA COAT 3';
   const products = page.locator(".card-body");
 await page.goto("https://rahulshettyacademy.com/client");
   await page.locator("#userEmail").fill(email);
   await page.locator("#userPassword").fill("Iamking@000");
   await page.locator("[value='Login']").click();
   await page.locator(".card-body b").first().waitFor();
    await page.waitForLoadState('networkidle');
   const titles = await page.locator(".card-body b").allTextContents();
  console.log(titles);
const count = await products.count();
console.log('Total number of products displayed: ${count}');

for (let i = 0; i < count; ++i) {

  if (await products.nth(i).locator("b").textContent() === productName) 
    {
    await products.nth(i).locator("text= Add to Cart").click();
    break
  }
}

//click on cart
await page.locator("[routerlink*='cart']").click();
//await page.pause();

//Verify product is added in cart
 await page.locator("div li").first().waitFor();
  const bool = await page.locator("h3:has-text('ZARA COAT 3')").isVisible();
  expect(bool).toBeTruthy();
   await page.locator("text=Checkout").click();

  // Here, a delay of 150 milliseconds is introduced between each key press.That means it enters  i → (delay 150 ms) → enters n → (delay 150 ms) → enters d By doing this, you give the application enough time to respond with the relevant options.
     await page.locator("[placeholder*='Country']").pressSequentially("ind", { delay: 150 });

      const dropdown = page.locator(".ta-results");

      await dropdown.waitFor();
   const optionsCount = await dropdown.locator("button").count();
    for (let i = 0; i < optionsCount; ++i) {
      const option = dropdown.locator("button").nth(i);
      if (await option.textContent() === " India") {
        await option.click();
        break;
      }
    }
    expect(page.locator(".user__name [type='text']").first()).toHaveText(email);
   await page.locator(".action__submit").click();

    await expect(page.locator(".hero-primary")).toHaveText(" Thankyou for the order. ");  

     const orderId = await page.locator(".em-spacer-1 .ng-star-inserted").textContent();
   console.log(orderId);
 
   await page.locator("button[routerlink*='myorders']").click();
   await page.locator("tbody").waitFor();
   const rows = await page.locator("tbody tr");
 
 
   for (let i = 0; i < await rows.count(); ++i) {
      const rowOrderId = await rows.nth(i).locator("th").textContent();
      if (orderId.includes(rowOrderId)) {
         await rows.nth(i).locator("button").first().click();
         break;
      }
   }
   const orderIdDetails = await page.locator(".col-text").textContent();
   expect(orderId.includes(orderIdDetails)).toBeTruthy();
 

});
  