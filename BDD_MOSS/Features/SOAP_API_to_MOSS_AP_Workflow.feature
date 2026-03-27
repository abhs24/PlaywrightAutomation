Feature: End-to-End SOAP API to MOSS AP Workflow Validation
  As a QA automation engineer
  I want to execute SOAP API POST and validate the response data in MOSS AP application  
  So that I can ensure complete end-to-end workflow from API creation to UI verification

  Background:
    Given the SOAP API endpoint is configured
    And the GlobalVariables are reset for new test execution

  @soap @api @moss @e2e @workflow
  Scenario: Execute SOAP API POST and store response data in GlobalVariables
    Given I load the SOAP API XML payload from "NewContractRequest.xml"
    When I generate a unique reference number and update the XML payload
    And I execute SOAP API POST request to the contract service endpoint
    Then the SOAP API response should be successful
    And the response should contain ControlNumber and Status
    When I store the ControlNumber and Status in GlobalVariables
    Then the GlobalVariables should contain SOAP API response data

  @soap @api @validation
  Scenario: Verify GlobalVariables contain SOAP API response data 
    Given the SOAP API has been executed successfully
    When I retrieve data from GlobalVariables
    Then the ControlNumber should be available in GlobalVariables
    And the Status should be available in GlobalVariables  
    And the ReferenceNumber should be available in GlobalVariables

  @moss @ui @navigation @workflow
  Scenario: Navigate to MOSS AP and search for API generated ControlNumber
    Given the SOAP API response data is stored in GlobalVariables
    And I navigate to MOSS AP application URL from appUrls.properties
    When I am on the MOSS AP homepage
    And I scroll down on the left side of the page
    And I collapse "Adjudication" workbench if it is expanded on left side in "navigation" frame
    And I scroll down and expand "Waiting For Docs" workbench if it is not expanded on left bottom side
    And I click on child category "To Be Worked On" under "Waiting For Docs" workbench in "navigation" frame
    Then I should be navigated to the "To Be Worked On" page
    When I enter API generated ControlNumber from GlobalVariables in "search with Order" field
    And I click the Search button
    Then I should see the searched ControlNumber in the search results
    When I click on the searched ControlNumber from results
    Then I should be navigated to the order details page
    And I should see job title field is displayed
    And the job title information should be available

  @e2e @integration @complete-workflow  
  Scenario: End-to-End API to UI Workflow Validation
    Given I reset GlobalVariables for a fresh test run
    When I execute the complete SOAP API POST operation
      | XMLPayload | NewContractRequest.xml |
      | Endpoint   | ContractService        |
    Then the SOAP API should return success response with ControlNumber
    And I store all response data in GlobalVariables including:
      | ControlNumber   |
      | Status         |
      | ReferenceNumber |
      | ResponseCode   |
    When I navigate to MOSS AP application for UI validation
    And I perform the complete navigation workflow to search the API generated ControlNumber
    Then the ControlNumber from API should be found in MOSS AP search results
    And I should be able to access the order details successfully
    And the end-to-end workflow should be validated successfully

  @soap @error-handling  
  Scenario: Handle SOAP API error scenarios
    Given I have an invalid SOAP API request payload
    When I attempt to execute SOAP API POST request
    Then the API should return an error response
    And appropriate error handling should be performed
    And error details should be logged for debugging

  @moss @no-results
  Scenario: Handle no search results in MOSS AP
    Given I navigate to MOSS AP application
    And I am on the "To Be Worked On" search page  
    When I search for a non-existent ControlNumber "INVALID_CONTROL_NUMBER_123"
    Then I should see appropriate message for no results found
    And the system should handle the no-results scenario gracefully