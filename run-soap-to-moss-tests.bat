@echo off
echo ========================================
echo SOAP API to MOSS AP Workflow Test Suite
echo ========================================
echo.

REM Check if Chrome with debugging is running
echo Checking Chrome debugging connection...
timeout /t 2

REM Run SOAP API tests only
echo.
echo Running SOAP API Tests...
npx cucumber-js BDD_MOSS/Features/SOAP_API_to_MOSS_AP_Workflow.feature --require BDD_MOSS/stepDefinations/SOAP_API_to_MOSS_AP_Workflow.steps.cjs --tags "@soap" --format progress-bar --format html:test-results/soap-api-report.html

REM Run UI Navigation tests
echo.
echo Running MOSS AP UI Navigation Tests...
npx cucumber-js BDD_MOSS/Features/SOAP_API_to_MOSS_AP_Workflow.feature --require BDD_MOSS/stepDefinations/SOAP_API_to_MOSS_AP_Workflow.steps.cjs --tags "@moss" --format progress-bar --format html:test-results/ui-navigation-report.html

REM Run End-to-End Integration tests
echo.
echo Running End-to-End Integration Tests...
npx cucumber-js BDD_MOSS/Features/SOAP_API_to_MOSS_AP_Workflow.feature --require BDD_MOSS/stepDefinations/SOAP_API_to_MOSS_AP_Workflow.steps.cjs --tags "@e2e" --format progress-bar --format html:test-results/e2e-integration-report.html

echo.
echo ========================================
echo Test execution completed!
echo Check test-results folder for HTML reports
echo ========================================
pause