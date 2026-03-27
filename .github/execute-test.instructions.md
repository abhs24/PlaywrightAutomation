---
applyTo: '**'
---
# ExecuteManualTestCases - GitHub Copilot Instructions

This instruction file provides guidance for using GitHub Copilot to assist in executing manual test cases fetched from C:\PLAYWRIGHT-AUTOMATION\Manual_Test_Cases.

## Overview

The manual test execution workflow is designed to ensure a clean, repeatable, and auditable process for validating application functionality based on manual test cases from C:\PLAYWRIGHT-AUTOMATION\Manual_Test_Cases. The process is strictly step-driven and must be followed exactly as described below.

## Step 1: Environment Preparation and Cleanup

**MANDATORY:** Before starting any test execution, perform the following cleanup activities:

- Delete all files inside the `\tempFolder\manualTestCases` folder.

This ensures that each manual test execution starts with a clean environment, free from artifacts of previous runs.

## Step 2: Manual Test Case Retrieval

- Read the manual test cases from the file located at `C:\PLAYWRIGHT-AUTOMATION\Manual_Test_Cases`.
- Copy the test case content to a new `.md` file inside the `\tempFolder\manualTestCases` folder (e.g., `ManualTestCase_yyyyMMdd_HHmmss.md`).

This step ensures traceability and documentation of the requirements being tested.

---

## Step 3: Step-by-Step Manual Execution

- **Do NOT** create a new CDP-enabled session; only use the existing one.
- You can use the following command to check if the existing Chrome browser instance is running with CDP enabled at `localhost:9222`:

  ```powershell
  try { Invoke-RestMethod -Uri "http://localhost:9222/json" -Method Get } catch { Write-Host "Chrome CDP not accessible" }
  ``` 
- For each test step in the manual test case:
  - Execute the step using test-genie MCP tools (e.g., browser navigation, click, type, etc.).
  - If any validation step is there to validate the presence of any element/text, try using Assert element presence tool
  - After **ALL** steps are executed, for each relevant step, read the `### Interacted Element Details` (if present) from the snapshot output and write it in a new `.md` file inside `\tempFolder\TestReport` folder.
  - Use the following format for each step:
    ```
    Step 1: Click on Log in Link
    Interacted Element Details:
        {
          "ref": "e32",
          "found": true,
          "tagName": "A",
          "text": "Log In",
          "attributes": {
            "href": "/ver2/login/getlogin",
            "class": "btn btn-primary text-white text-nowrap",
            "id": "loginTopLink",
            "text": "Log In"
          },
          "state": {
            "visible": true,
            "enabled": true
          },
          "accessibility": {
            "role": "a",
            "name": "Log In"
          },
          "bestLocator": {
            "type": "id",
            "value": "#loginTopLink",
            "unique": true
          },
          "frameworkLocators": {
            "selenium": "driver.find_element(By.ID, \"loginTopLink\")",
            "playwright": "page.getByRole('a', { name: 'Log In' })",
            "cypress": "cy.contains('a', 'Log In')"
          }
        }
    ```

- If `### Interacted Element Details` is not present for a step, skip the element details for that step.
- Only If a step requires any assertions, mention "Assertion Required : <assertion details>" after Interacted Element Details:

---

## Step 4: Output Policy

- **DO NOT** produce any additional output except the file(s) in the specified format.
- All documentation and results must be written to the appropriate `.md` files as described above.

---

## Best Practices

- Always start with a clean environment as described in Step 1.
- Follow each step in the exact order; do not skip or reorder steps.
- Ensure all file outputs strictly follow the required format for traceability and auditability.
- Use the MCP tools for all browser and UI interactions; do not perform steps manually or outside the prescribed tools.
- If a step does not result in an interacted element, document only the step description.

---

## Example Workflow

1. Cleanup environment (delete files as specified)
2. Read manual test cases from `C:\PLAYWRIGHT-AUTOMATION\Manual_Test_Cases` and save to `manualTestCases` folder
3. Execute each test step using MCP tools
4. After all steps, write interacted element details for each step (if present) to a new `.md` file in `TestReport`

---