# Route Mocking and Deterministic Test Data Test Plan

## Application Overview

Hermetic route-mocking scenarios that exercise Playwright's `page.route` interception with the shared `utils/routeMocks` helpers. These tests never depend on the shared public target or third-party services: they fulfill HTML, JSON, delayed, error, and aborted responses in-process and assert request capture, UI state, and isolation invariants.

## Test Scenarios

### 1. Hermetic route mocking

**Seed:** `e2e/seed.spec.ts`

#### 1.1. Mocked JSON endpoint renders data without external network access

**File:** `e2e/route-mocking/route-mocking.spec.ts`

**Steps:**
  1. Intercept a mock application origin and its JSON API with `mockHtmlRoute` and `mockJsonRoute`, blocking all other origins.
  2. Navigate to the mocked app URL and assert the rendered list, status text, and that the mocked endpoint was requested exactly once.

#### 1.2. Delayed mock responses show loading state and then resolve

**File:** `e2e/route-mocking/route-mocking.spec.ts`

**Steps:**
  1. Register a JSON route with a small deterministic delay.
  2. Trigger the fetch, assert the loading indicator is visible, then assert the resolved state appears after the response.

#### 1.3. Request method, headers, and body are captured by a mocked POST handler

**File:** `e2e/route-mocking/route-mocking.spec.ts`

**Steps:**
  1. Register a mock POST endpoint that records the request body and returns a JSON acknowledgement.
  2. Submit the mocked form and assert the returned acknowledgement and captured payload.

#### 1.4. Error responses and aborted requests are handled by the mocked UI

**File:** `e2e/route-mocking/route-mocking.spec.ts`

**Steps:**
  1. Register an error-status JSON route and a separate aborted route.
  2. Trigger both requests and assert the UI exposes the error and network-failure states without uncaught page errors.
