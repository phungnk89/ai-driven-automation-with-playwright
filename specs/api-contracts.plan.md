# API Contract and Schema Test Plan

## Application Overview

Browserless API contract checks in the `api` Playwright project. They validate JSON response bodies against JSON Schema definitions with Ajv, assert HTTP status/header contracts for protected downloads, and verify the `/locale` header-negotiation HTML contract.

## Test Scenarios

### 1. API contracts

**Seed:** `e2e/seed.spec.ts`

#### 1.1. Authenticated sample.json matches the users JSON schema

**File:** `e2e/api-contracts/api-contracts.api.spec.ts`

**Steps:**
  1. Send GET `/download_secure/sample.json` with Basic auth credentials.
  2. Assert status 200, attachment Content-Disposition, parse the JSON body, and validate it against the users JSON schema.

#### 1.2. Unauthenticated sample.json returns the 401 challenge contract

**File:** `e2e/api-contracts/api-contracts.api.spec.ts`

**Steps:**
  1. Send GET `/download_secure/sample.json` without credentials.
  2. Assert status 401, the Basic authentication challenge header, HTML content type, and the 'Not authorized' body.

#### 1.3. Locale negotiation response matches the HTML contract schema

**File:** `e2e/api-contracts/api-contracts.api.spec.ts`

**Steps:**
  1. Send GET `/locale` with `Accept-Language: fr-CA,fr;q=0.9,en;q=0.5`.
  2. Extract the negotiated language, greeting, and server language into a contract object, validate its schema, and assert the expected French values.
