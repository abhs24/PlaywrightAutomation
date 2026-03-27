#!/bin/bash

# Create temporary directory for isolated SOAP test
mkdir -p temp-soap-test/stepDefinations
mkdir -p temp-soap-test/Features

# Copy only SOAP-related files
cp BDD_MOSS/Features/SOAPAPINewContract.feature temp-soap-test/Features/
cp BDD_MOSS/stepDefinations/SOAPAPINewContract.steps.cjs temp-soap-test/stepDefinations/

# Run cucumber with isolated files
npx cucumber-js temp-soap-test/Features/SOAPAPINewContract.feature --require temp-soap-test/stepDefinations/**/*.cjs

# Clean up
rm -rf temp-soap-test