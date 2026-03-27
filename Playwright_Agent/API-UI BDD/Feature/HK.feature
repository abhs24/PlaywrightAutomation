Feature: Post SOAP XML to API endpoint


Scenario: API request creates new contract and UI displays it
  Given I have a valid API payload from "Test_Data/test1.xml"
  When I send the payload to the backend endpoint "https://your-api-endpoint"
  Then the API response should be HTTP 200 and contain "ReferenceNumber"
  And I navigate to the web application homepage
  And I should see the new contract with "ReferenceNumber" displayed in the UI

