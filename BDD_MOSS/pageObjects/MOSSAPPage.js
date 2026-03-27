const { expect } = require('@playwright/test');
const { globalVariables } = require('../utils/GlobalVariables');

/**
 * MOSS AP Application Page Object
 * Handles navigation, search, and interaction with MOSS AP Workbench
 */
class MOSSAPPage {
    constructor(page) {
        this.page = page;
        this.baseURL = 'https://jagtapab:Vfrzaq1!@121@o2awqmossw001/aphomepage/apindex.html';
        
        // Page elements
        this.selectors = {
            // Navigation elements
            waitingForDocsSection: '[data-testid="waiting-for-docs"], .waiting-for-docs, div:has-text("Waiting For Docs")',
            waitingForDocsExpander: '.expander, [role="button"]:has-text("Waiting For Docs"), .collapse-toggle',
            toBeWorkedOnSubcategory: '[data-testid="to-be-worked-on"], .to-be-worked-on, a:has-text("To Be Worked On")',
            
            // Search elements
            searchOrderField: '[data-testid="search-order"], #searchOrder, input[placeholder*="search"], input[name*="search"]',
            searchButton: '[data-testid="search-btn"], .search-btn, button:has-text("Search"), input[type="submit"]',
            
            // Results elements
            searchResultsContainer: '[data-testid="search-results"], .search-results, .results-container',
            controlNumberLink: (controlNumber) => `[data-control-number="${controlNumber}"], a:has-text("${controlNumber}"), td:has-text("${controlNumber}")`
        };
        
        console.log('🚀 MOSS AP Page initialized');
        console.log(`📱 Base URL: ${this.baseURL}`);
    }

    /**
     * Navigate to MOSS AP Application
     */
    async navigateToMOSSAP() {
        try {
            console.log('🌐 Navigating to MOSS AP Application...');
            await this.page.goto(this.baseURL, { 
                waitUntil: 'networkidle',
                timeout: 60000 
            });
            
            // Wait for page to load completely
            await this.page.waitForLoadState('domcontentloaded');
            await this.page.waitForTimeout(3000);
            
            console.log('✅ Successfully navigated to MOSS AP Application');
            
            // Store navigation info in GlobalVariables
            globalVariables.setVariable('MOSS_AP_URL', this.baseURL);
            globalVariables.setVariable('MOSS_AP_NAVIGATION_TIME', new Date().toISOString());
            
        } catch (error) {
            console.error('❌ Failed to navigate to MOSS AP Application:', error.message);
            throw new Error(`Navigation failed: ${error.message}`);
        }
    }

    /**
     * Click on Adjudication workbench if it's expanded
     * @returns {boolean} true if clicked, false if not found or not expanded
     */
    async clickAdjudicationIfExpanded() {
        try {
            console.log('🔍 Looking for Adjudication workbench section...');
            
            // Wait for page elements to load
            await this.page.waitForTimeout(2000);
            
            // Multiple selectors to find Adjudication workbench
            const adjudicationSelectors = [
                'text="Adjudication"',
                'text="adjudication"',
                'text="ADJUDICATION"',
                '[data-testid*="adjudication"]',
                '[id*="adjudication"]',
                '[class*="adjudication"]',
                'div:has-text("Adjudication")',
                'span:has-text("Adjudication")',
                'a:has-text("Adjudication")',
                '.workbench-section:has-text("Adjudication")',
                '.section-title:has-text("Adjudication")',
                '[role="button"]:has-text("Adjudication")'
            ];
            
            for (const selector of adjudicationSelectors) {
                try {
                    console.log(`🔍 Trying selector: ${selector}`);
                    const element = await this.page.locator(selector).first();
                    
                    if (await element.isVisible({ timeout: 3000 })) {
                        console.log(`✅ Found Adjudication workbench with selector: ${selector}`);
                        
                        // Check if it's clickable (expanded state)
                        const isClickable = await element.isEnabled();
                        if (isClickable) {
                            await element.click();
                            await this.page.waitForTimeout(2000);
                            
                            console.log(`✅ Successfully clicked on Adjudication workbench`);
                            return true;
                        } else {
                            console.log('ℹ️ Adjudication workbench found but not clickable');
                        }
                    }
                } catch (selectorError) {
                    console.log(`⚠️ Selector ${selector} failed: ${selectorError.message}`);
                    continue;
                }
            }
            
            // If no specific selector worked, try generic approach
            console.log('🔍 No specific selector worked, trying generic approach...');
            
            // Look for any element containing "adjudication" text
            const adjudicationElements = await this.page.locator(':text-matches(".*[Aa]djudication.*", "i")').all();
            console.log(`🔍 Found ${adjudicationElements.length} elements with "Adjudication" text`);
            
            if (adjudicationElements.length > 0) {
                for (let i = 0; i < adjudicationElements.length; i++) {
                    const element = adjudicationElements[i];
                    try {
                        const text = await element.textContent();
                        const isVisible = await element.isVisible();
                        const isClickable = await element.isEnabled();
                        
                        console.log(`  Element ${i + 1}: "${text?.trim()}" - Visible: ${isVisible}, Clickable: ${isClickable}`);
                        
                        if (isVisible && isClickable) {
                            await element.click();
                            await this.page.waitForTimeout(2000);
                            console.log(`✅ Successfully clicked on Adjudication element: "${text?.trim()}"`);
                            return true;
                        }
                    } catch (elementError) {
                        console.log(`⚠️ Error with element ${i + 1}: ${elementError.message}`);
                        continue;
                    }
                }
            }
            
            console.log('ℹ️ Adjudication workbench not found or not expanded - skipping');
            return false;
            
        } catch (error) {
            console.log('⚠️ Error while looking for Adjudication workbench:', error.message);
            return false;
        }
    }

    /**
     * Scroll down to find Waiting For Docs section
     */
    async scrollToWaitingForDocs() {
        try {
            console.log('📜 Scrolling to find Waiting For Docs section...');
            
            // Scroll down to bottom of page to find the workbench section
            await this.page.evaluate(() => {
                window.scrollTo(0, document.body.scrollHeight);
            });
            
            await this.page.waitForTimeout(2000);
            
            // Try to locate the Waiting For Docs section
            const waitingForDocsElement = await this.page.locator(this.selectors.waitingForDocsSection).first();
            
            if (await waitingForDocsElement.isVisible()) {
                await waitingForDocsElement.scrollIntoViewIfNeeded();
                console.log('✅ Found and scrolled to Waiting For Docs section');
            } else {
                console.log('⚠️ Waiting For Docs section not immediately visible, continuing...');
            }
            
        } catch (error) {
            console.log('⚠️ Scroll operation completed with warnings:', error.message);
        }
    }

    /**
     * Expand Waiting For Docs section if not already expanded
     */
    async expandWaitingForDocs() {
        try {
            console.log('🔍 Checking if Waiting For Docs section needs to be expanded...');
            
            // Wait a bit for page to settle
            await this.page.waitForTimeout(2000);
            
            // First try to find any element containing "waiting" or "docs"
            const waitingElements = await this.page.locator(':text-matches(".*[Ww]aiting.*[Dd]ocs.*|.*[Dd]ocs.*", "i")').all();
            
            console.log(`🔍 Found ${waitingElements.length} elements containing "waiting" or "docs"`);
            
            if (waitingElements.length > 0) {
                for (let i = 0; i < waitingElements.length; i++) {
                    const element = waitingElements[i];
                    const text = await element.textContent();
                    console.log(`   Element ${i + 1}: "${text}"`);
                    
                    // Try to click on the element to expand it
                    if (text && (text.toLowerCase().includes('waiting') || text.toLowerCase().includes('docs'))) {
                        try {
                            await element.click();
                            console.log(`✅ Clicked on: "${text}"`);
                            await this.page.waitForTimeout(2000);
                            
                            // Check if subcategories are now visible
                            const subElements = await this.page.locator(':text-matches(".*[Ww]orked.*", "i")').all();
                            if (subElements.length > 0) {
                                console.log('✅ Found subcategories after clicking');
                                globalVariables.setVariable('WAITING_FOR_DOCS_EXPANDED', true);
                                return;
                            }
                        } catch (clickError) {
                            console.log(`⚠️ Could not click element: ${clickError.message}`);
                            continue;
                        }
                    }
                }
            }
            
            // Alternative approach - try to find and click any expandable elements
            console.log('🔄 Trying to find expandable elements...');
            const expandableSelectors = [
                '[role="button"]',
                'button',
                '.expander',
                '.collapse-toggle',
                '[onclick]',
                '.clickable',
                '[aria-expanded="false"]'
            ];
            
            for (const selector of expandableSelectors) {
                try {
                    const elements = await this.page.locator(selector).all();
                    console.log(`🔍 Found ${elements.length} elements with selector: ${selector}`);
                    
                    for (const element of elements.slice(0, 5)) { // Try first 5 elements
                        const text = await element.textContent();
                        if (text && (text.toLowerCase().includes('doc') || text.toLowerCase().includes('wait'))) {
                            try {
                                await element.click();
                                console.log(`✅ Clicked expandable element: "${text}"`);
                                await this.page.waitForTimeout(1000);
                            } catch (clickError) {
                                continue;
                            }
                        }
                    }
                } catch (selectorError) {
                    continue;
                }
            }
            
            // Store expansion attempt
            globalVariables.setVariable('WAITING_FOR_DOCS_EXPANDED', true);
            console.log('✅ Expansion attempts completed');
            
        } catch (error) {
            console.error('❌ Failed to expand Waiting For Docs:', error.message);
            
            // Still mark as attempted
            globalVariables.setVariable('WAITING_FOR_DOCS_EXPANDED', true);
            
            // Take screenshot for debugging
            await this.takeScreenshot('waiting_for_docs_debug.png');
            
            console.log('🔄 Continuing despite expansion issues...');
        }
    }

    /**
     * Click on "To Be Worked On" subcategory
     */
    async clickToBeWorkedOn() {
        try {
            console.log('🎯 Looking for "To Be Worked On" subcategory...');
            
            // More flexible selectors for the subcategory
            const alternativeSelectors = [
                // Exact text matches
                'text="To Be Worked On"',
                'text="to be worked on"',
                'text="To be worked on"',
                
                // Link-based selectors
                'a:has-text("To Be Worked On")',
                'a:has-text("to be worked on")',
                'a[href*="worked"]',
                'a[href*="tobeworked"]',
                'a[href*="pending"]',
                
                // Generic element selectors
                '[title*="To Be Worked On"]',
                '[title*="worked on"]',
                'span:has-text("To Be Worked On")',
                'div:has-text("To Be Worked On")',
                
                // Menu/navigation selectors
                '.menu-item:has-text("To Be Worked On")',
                '.nav-item:has-text("To Be Worked On")',
                '.subcategory:has-text("To Be Worked On")',
                
                // Class-based selectors (common patterns)
                '.to-be-worked-on',
                '.tobeworkedon',
                '.pending-work',
                '.work-queue',
                
                // Data attribute selectors
                '[data-testid*="worked"]',
                '[data-section*="worked"]',
                '[data-category*="worked"]'
            ];
            
            // Try each selector with a shorter timeout
            for (const selector of alternativeSelectors) {
                try {
                    console.log(`🔍 Trying selector: ${selector}`);
                    const element = this.page.locator(selector).first();
                    
                    // Wait for element with shorter timeout
                    await element.waitFor({ state: 'visible', timeout: 3000 });
                    
                    if (await element.isVisible()) {
                        console.log(`✅ Found "To Be Worked On" with selector: ${selector}`);
                        await element.click();
                        
                        // Wait for page navigation/content load
                        await this.page.waitForLoadState('domcontentloaded');
                        await this.page.waitForTimeout(2000);
                        
                        console.log('✅ Successfully clicked on "To Be Worked On"');
                        
                        // Store navigation info
                        globalVariables.setVariable('TO_BE_WORKED_ON_CLICKED', true);
                        globalVariables.setVariable('CURRENT_SECTION', 'To Be Worked On');
                        globalVariables.setVariable('SUCCESSFUL_SELECTOR', selector);
                        
                        return true;
                    }
                } catch (selectorError) {
                    console.log(`⚠️ Selector ${selector} failed: ${selectorError.message}`);
                    continue;
                }
            }
            
            // If no selector worked, try to find any clickable elements for debugging
            console.log('🔍 No specific selector worked, looking for any clickable elements...');
            await this.debugAvailableElements();
            
            // Try a more generic approach - look for any element containing "worked"
            try {
                const genericElement = this.page.locator(':text-matches(".*[Ww]orked.*", "i")').first();
                await genericElement.waitFor({ state: 'visible', timeout: 5000 });
                
                if (await genericElement.isVisible()) {
                    console.log('✅ Found generic element containing "worked"');
                    await genericElement.click();
                    await this.page.waitForTimeout(2000);
                    return true;
                }
            } catch (genericError) {
                console.log('⚠️ Generic approach also failed');
            }
            
            throw new Error('Could not find "To Be Worked On" subcategory with any selector');
            
        } catch (error) {
            console.error('❌ Failed to click "To Be Worked On":', error.message);
            
            // Take screenshot for debugging
            await this.takeScreenshot('to_be_worked_on_error.png');
            
            // Try one last desperate attempt - click on anything that might be a navigation element
            try {
                console.log('🔄 Last attempt - looking for any navigation elements...');
                const navElements = await this.page.locator('a, button, [role="button"], .clickable').all();
                
                for (let i = 0; i < Math.min(navElements.length, 10); i++) {
                    const element = navElements[i];
                    const text = await element.textContent();
                    console.log(`📋 Found clickable element ${i + 1}: "${text}"`);
                    
                    if (text && (text.toLowerCase().includes('work') || text.toLowerCase().includes('pending'))) {
                        console.log(`🎯 Attempting to click on: "${text}"`);
                        await element.click();
                        await this.page.waitForTimeout(1000);
                        return true;
                    }
                }
            } catch (finalError) {
                console.log('⚠️ Final attempt also failed');
            }
            
            throw new Error(`Failed to click "To Be Worked On": ${error.message}`);
        }
    }

    /**
     * Search for a specific Control Number
     * @param {string} controlNumber - Control Number to search for
     */
    async searchForControlNumber(controlNumber) {
        try {
            console.log(`🔍 Searching for Control Number: ${controlNumber}`);
            
            // Look for the search field
            const searchField = this.page.locator(this.selectors.searchOrderField).first();
            
            // Wait for search field to be visible
            await searchField.waitFor({ state: 'visible', timeout: 10000 });
            
            // Clear and enter the control number
            await searchField.clear();
            await searchField.fill(controlNumber);
            
            console.log(`✅ Entered Control Number: ${controlNumber} in search field`);
            
            // Find and click search button
            const searchButton = this.page.locator(this.selectors.searchButton).first();
            await searchButton.waitFor({ state: 'visible', timeout: 5000 });
            await searchButton.click();
            
            console.log('✅ Clicked Search button');
            
            // Wait for search results
            await this.page.waitForTimeout(3000);
            await this.page.waitForLoadState('networkidle');
            
            // Store search info
            globalVariables.setVariable('SEARCHED_CONTROL_NUMBER', controlNumber);
            globalVariables.setVariable('SEARCH_PERFORMED', true);
            globalVariables.setVariable('SEARCH_TIME', new Date().toISOString());
            
        } catch (error) {
            console.error('❌ Failed to search for Control Number:', error.message);
            
            // Try alternative search methods
            console.log('🔄 Trying alternative search approaches...');
            
            try {
                // Alternative search field selectors
                const altSearchSelectors = [
                    'input[type="text"]',
                    'input[placeholder*="Order"]',
                    'input[placeholder*="Search"]',
                    '#search',
                    '.search-input'
                ];
                
                for (const selector of altSearchSelectors) {
                    const searchElement = this.page.locator(selector).first();
                    if (await searchElement.isVisible()) {
                        await searchElement.clear();
                        await searchElement.fill(controlNumber);
                        await searchElement.press('Enter');
                        console.log(`✅ Used alternative search selector: ${selector}`);
                        return;
                    }
                }
                
            } catch (altError) {
                console.log('⚠️ Alternative search methods also failed');
            }
            
            throw new Error(`Search failed: ${error.message}`);
        }
    }

    /**
     * Click on the searched Control Number in results
     * @param {string} controlNumber - Control Number to click on
     */
    async clickOnControlNumber(controlNumber) {
        try {
            console.log(`🎯 Looking for Control Number in search results: ${controlNumber}`);
            
            // Wait for search results to load
            await this.page.waitForTimeout(2000);
            
            // Look for the control number in results
            const controlNumberElement = this.page.locator(this.selectors.controlNumberLink(controlNumber)).first();
            
            // Wait for the element to appear in results
            await controlNumberElement.waitFor({ state: 'visible', timeout: 15000 });
            
            console.log(`✅ Found Control Number in search results: ${controlNumber}`);
            
            // Click on the control number
            await controlNumberElement.click();
            
            // Wait for the page to load
            await this.page.waitForLoadState('domcontentloaded');
            await this.page.waitForTimeout(3000);
            
            console.log(`✅ Successfully clicked on Control Number: ${controlNumber}`);
            
            // Store click info
            globalVariables.setVariable('CONTROL_NUMBER_CLICKED', controlNumber);
            globalVariables.setVariable('CONTROL_NUMBER_ACCESSED', true);
            globalVariables.setVariable('ACCESS_TIME', new Date().toISOString());
            
            return true;
            
        } catch (error) {
            console.error('❌ Failed to click on Control Number:', error.message);
            
            // Try alternative approaches
            console.log('🔄 Trying alternative approaches to find Control Number...');
            
            try {
                // Alternative ways to find the control number
                const altSelectors = [
                    `text="${controlNumber}"`,
                    `[href*="${controlNumber}"]`,
                    `td:has-text("${controlNumber}")`,
                    `a:text-is("${controlNumber}")`,
                    `.result-item:has-text("${controlNumber}")`,
                    `tr:has-text("${controlNumber}") a`
                ];
                
                for (const selector of altSelectors) {
                    const element = this.page.locator(selector).first();
                    if (await element.isVisible()) {
                        await element.click();
                        console.log(`✅ Successfully clicked using selector: ${selector}`);
                        return true;
                    }
                }
                
                // Take screenshot for debugging
                await this.page.screenshot({ path: `tempFolder/control_number_search_debug_${controlNumber}.png` });
                console.log('📸 Screenshot taken for debugging');
                
            } catch (altError) {
                console.log('⚠️ Alternative approaches also failed');
            }
            
            throw new Error(`Failed to click on Control Number ${controlNumber}: ${error.message}`);
        }
    }

    /**
     * Verify the Control Number page is loaded
     * @param {string} controlNumber - Expected Control Number
     */
    async verifyControlNumberPageLoaded(controlNumber) {
        try {
            console.log(`🔍 Verifying Control Number page loaded for: ${controlNumber}`);
            
            // Wait for page to stabilize
            await this.page.waitForLoadState('networkidle');
            
            // Check if the control number appears on the page
            const pageContent = await this.page.content();
            const hasControlNumber = pageContent.includes(controlNumber);
            
            if (hasControlNumber) {
                console.log(`✅ Control Number ${controlNumber} page loaded successfully`);
                
                // Store verification info
                globalVariables.setVariable('CONTROL_NUMBER_PAGE_LOADED', true);
                globalVariables.setVariable('VERIFIED_CONTROL_NUMBER', controlNumber);
                
                return true;
            } else {
                console.log(`⚠️ Control Number ${controlNumber} not found on current page`);
                return false;
            }
            
        } catch (error) {
            console.error('❌ Failed to verify Control Number page:', error.message);
            throw new Error(`Page verification failed: ${error.message}`);
        }
    }

    /**
     * Debug available elements on the page
     */
    async debugAvailableElements() {
        try {
            console.log('🔍 Debugging available elements on the page...');
            
            // Get all text content from the page
            const pageText = await this.page.textContent('body');
            console.log('📄 Page text sample:', pageText ? pageText.substring(0, 500) + '...' : 'No text found');
            
            // Look for all links
            const links = await this.page.locator('a').all();
            console.log(`🔗 Found ${links.length} links on the page:`);
            
            for (let i = 0; i < Math.min(links.length, 15); i++) {
                const link = links[i];
                const text = await link.textContent();
                const href = await link.getAttribute('href');
                console.log(`   Link ${i + 1}: "${text}" -> ${href}`);
            }
            
            // Look for elements containing "work" or "docs"
            const workElements = await this.page.locator(':text-matches(".*[Ww]ork.*|.*[Dd]oc.*", "i")').all();
            console.log(`📋 Found ${workElements.length} elements containing "work" or "doc":`);
            
            for (let i = 0; i < Math.min(workElements.length, 10); i++) {
                const element = workElements[i];
                const text = await element.textContent();
                const tagName = await element.evaluate(el => el.tagName);
                console.log(`   Element ${i + 1} (${tagName}): "${text}"`);
            }
            
            // Look for clickable elements
            const clickableElements = await this.page.locator('button, [role="button"], [onclick], .clickable').all();
            console.log(`🖱️ Found ${clickableElements.length} clickable elements:`);
            
            for (let i = 0; i < Math.min(clickableElements.length, 10); i++) {
                const element = clickableElements[i];
                const text = await element.textContent();
                const tagName = await element.evaluate(el => el.tagName);
                console.log(`   Clickable ${i + 1} (${tagName}): "${text}"`);
            }
            
        } catch (error) {
            console.log('⚠️ Debug failed:', error.message);
        }
    }

    /**
     * Get current page URL
     */
    async getCurrentURL() {
        return await this.page.url();
    }

    /**
     * Take screenshot for debugging
     * @param {string} filename - Screenshot filename
     */
    async takeScreenshot(filename) {
        try {
            const screenshotPath = `tempFolder/${filename}`;
            await this.page.screenshot({ path: screenshotPath, fullPage: true });
            console.log(`📸 Screenshot saved: ${screenshotPath}`);
            return screenshotPath;
        } catch (error) {
            console.error('❌ Failed to take screenshot:', error.message);
        }
    }

    /**
     * Get page title
     */
    async getPageTitle() {
        try {
            const title = await this.page.title();
            console.log(`📄 Current page title: ${title}`);
            return title;
        } catch (error) {
            console.error('❌ Failed to get page title:', error.message);
            return null;
        }
    }
}

module.exports = { MOSSAPPage };