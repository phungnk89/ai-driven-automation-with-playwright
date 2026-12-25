# Network & Console Test Plan

## Application Overview

Test the Network & Console page at https://the-internet.herokuapp.com/network_console (slug: `network-console`). The page returns HTTP 200, is titled "The Internet", shows heading level 3 "Network & Console", and includes two explanatory paragraphs plus five buttons that trigger observable browser network/console activity. The response includes the header `Content-Security-Policy-Report-Only: img-src 'self'` (report-only; there is no enforcing CSP). The buttons and their live-verified behavior are:

- `#fetch-json` label "Fetch JSON": sends `GET /network_console/data` (HTTP 200, `application/json`, body `{"fruit":"apple","count":3}`) and appends `<li class="fetch-json">Fetched JSON: {"fruit":"apple","count":3}</li>` to `ul#event-log`. Each click sends a new request and appends another list item.
- `#fetch-error` label "Request that fails (500)": sends `GET /status_codes/500`, which responds HTTP 500 (`text/html`); the fetch resolves and the page appends `<li class="fetch-error">Request failed with status 500</li>`. Chromium also emits a console error "Failed to load resource: the server responded with a status of 500 ()".
- `#log-console` label "Log to the console": emits three console messages in order: type `log` `the-internet: a log message`, type `warning` `the-internet: a warning`, and type `error` `the-internet: an error message`; the page appends `<li class="log-console">Logged a message, a warning and an error</li>`.
- `#throw-error` label "Throw a JavaScript error": schedules `throw new Error('the-internet: thrown on purpose')` with `setTimeout(..., 0)`; `page.on('pageerror')` receives an `Error` with message `the-internet: thrown on purpose`; the page's `window` error listener appends `<li class="throw-error">Uncaught error: Uncaught Error: the-internet: thrown on purpose</li>`. No console message was observed for this handled throw.
- `#csp-violation` label "Cause a CSP violation": creates a `data:image/gif;base64,R0lGODlhAQABAAAAACw=` image and appends it to `#event-log` (report-only means the image is still appended, count 1 inside the log). The page's `securitypolicyviolation` listener appends `<li class="csp-violation">CSP violation: img-src (data)</li>`; Chromium logs an `info` console message stating that loading the `data:` image violates the `img-src 'self'` Content Security Policy, that the policy is report-only, and that the violation was logged but no further action taken.

`ul#event-log` starts empty and each list item's `class` equals the id of the button that created it (`fetch-json`, `fetch-error`, `log-console`, `throw-error`, `csp-violation`). Reloading the page clears the list back to zero items. Note: the page loads `/js/vendor/298279967.js`, which makes third-party requests to `298279967.log.optimizely.com` that fail in the test environment and can produce unrelated console errors such as `Failed to load resource: net::ERR_NAME_NOT_RESOLVED` (possibly several times). Always filter captured console messages by expected text/type and filter network requests/responses by pathname; do not assert an exact total console count.

Playwright notes (live-verified unless marked API guidance): attach `page.on('console')`, `page.on('pageerror')`, `page.on('request')`, and `page.on('response')` listeners before the action of interest. Because the page updates `#event-log` asynchronously after a fetch, register `page.waitForResponse(resp => resp.url().includes('/network_console/data'))` (or `.includes('/status_codes/500')`) BEFORE clicking, then await the response and assert the list item with auto-waiting `expect(locator)`. Console message type is read via `msg.type()` (`log`, `warning`, `error`, `info` in Chromium). For `throw-error`, capture the error through `page.on('pageerror')` or `page.waitForEvent('pageerror')` registered before the click. Exact CSP console wording is browser-version dependent, so assert substrings such as "Content Security Policy", "img-src 'self'", "report-only", and "data:image/gif". Each scenario starts from a fresh page load and does not depend on state from another scenario.

## Test Scenarios

### 1. Network events and event log

**Seed:** `e2e/seed.spec.ts`

#### 1.1. Initial page state

**File:** `e2e/network-console/network-console.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/network_console and keep the main response.
    - expect: The response status is 200.
    - expect: The document title is "The Internet".
    - expect: Heading level 3 "Network & Console" is visible.
    - expect: The response header `content-security-policy-report-only` contains `img-src 'self'`.
  2. Inspect the five buttons.
    - expect: `#fetch-json` has text "Fetch JSON".
    - expect: `#fetch-error` has text "Request that fails (500)".
    - expect: `#log-console` has text "Log to the console".
    - expect: `#throw-error` has text "Throw a JavaScript error".
    - expect: `#csp-violation` has text "Cause a CSP violation".
    - expect: All five buttons are visible and enabled.
  3. Inspect the event log.
    - expect: `ul#event-log` is present.
    - expect: `#event-log` has zero `<li>` children.
    - expect: The explanatory paragraph mentioning `Content-Security-Policy-Report-Only: img-src 'self'` is visible.

#### 1.2. Fetch JSON sends a request and logs the parsed response

**File:** `e2e/network-console/network-console.spec.ts`

**Steps:**
  1. Navigate to /network_console.
    - expect: `#event-log` is empty.
  2. Register a response listener for `/network_console/data`, then click "Fetch JSON" (`#fetch-json`).
    - expect: A `GET` request is made to `https://the-internet.herokuapp.com/network_console/data`.
    - expect: The response status is 200 and its content-type is `application/json`.
    - expect: The JSON body equals `{"fruit":"apple","count":3}` (fruit `apple`, count `3`).
  3. Wait for the event log to update.
    - expect: `#event-log` contains exactly one `<li>`.
    - expect: The item has class `fetch-json`.
    - expect: Its text is exactly `Fetched JSON: {"fruit":"apple","count":3}`.

#### 1.3. Repeated fetches append one log entry per click

**File:** `e2e/network-console/network-console.spec.ts`

**Steps:**
  1. Navigate to /network_console.
    - expect: `#event-log` has zero items.
  2. Wait for `/network_console/data` and click "Fetch JSON"; wait for the next `/network_console/data` response and click "Fetch JSON" again.
    - expect: Two data requests complete with status 200.
    - expect: `#event-log` has exactly two `<li>` items.
  3. Inspect both list items.
    - expect: Both items have class `fetch-json`.
    - expect: Both items have the exact text `Fetched JSON: {"fruit":"apple","count":3}`.

#### 1.4. Failing request (HTTP 500) is logged without a page error

**File:** `e2e/network-console/network-console.spec.ts`

**Steps:**
  1. Navigate to /network_console and start collecting `page.on('pageerror')` events and console messages.
    - expect: `#event-log` is empty.
  2. Register a response listener for `/status_codes/500`, then click `#fetch-error` ("Request that fails (500)").
    - expect: A `GET` request is made to `https://the-internet.herokuapp.com/status_codes/500`.
    - expect: The response status is 500.
  3. Wait for the event log to update.
    - expect: `#event-log` has exactly one item with class `fetch-error` and exact text `Request failed with status 500`.
    - expect: The captured console includes an error containing `500` (e.g. `Failed to load resource: the server responded with a status of 500 ()`).
    - expect: No `pageerror` event was emitted for this action.
    - expect: The page remains interactive and responsive to further actions.

#### 1.5. Different buttons accumulate event log entries in click order

**File:** `e2e/network-console/network-console.spec.ts`

**Steps:**
  1. Navigate to /network_console.
    - expect: `#event-log` is empty.
  2. Register a response listener for `/network_console/data`, click `#fetch-json`, and await the `li.fetch-json` item.
    - expect: `#event-log` has one item with class `fetch-json` and text `Fetched JSON: {"fruit":"apple","count":3}`.
  3. Click `#log-console` and await the `li.log-console` item.
    - expect: `#event-log` has two items; the second has class `log-console` and exact text `Logged a message, a warning and an error`.
  4. Click `#csp-violation` and await the `li.csp-violation` item.
    - expect: `#event-log` has three items with classes `fetch-json`, `log-console`, `csp-violation` in that DOM order.
    - expect: The third item has exact text `CSP violation: img-src (data)`.

### 2. Console messages, JavaScript errors, CSP and reset

**Seed:** `e2e/seed.spec.ts`

#### 2.1. Log to the console emits log, warning and error messages

**File:** `e2e/network-console/network-console.spec.ts`

**Steps:**
  1. Navigate to /network_console and attach a `page.on('console')` listener before clicking.
    - expect: The "Log to the console" button is visible.
  2. Click `#log-console`.
    - expect: The page appends one item with class `log-console` and exact text `Logged a message, a warning and an error`.
  3. Filter the captured console messages to those starting with `the-internet:` and assert their order and types.
    - expect: There are exactly three such messages.
    - expect: First: type `log`, text `the-internet: a log message`.
    - expect: Second: type `warning`, text `the-internet: a warning`.
    - expect: Third: type `error`, text `the-internet: an error message`.

#### 2.2. Throwing a JavaScript error raises pageerror and logs an uncaught error

**File:** `e2e/network-console/network-console.spec.ts`

**Steps:**
  1. Navigate to /network_console and start collecting `pageerror` events and console messages before any click.
    - expect: `#event-log` is empty.
    - expect: No `pageerror` has been recorded yet.
  2. Click `#throw-error` ("Throw a JavaScript error").
    - expect: A `pageerror` event is emitted asynchronously with error name `Error` and message `the-internet: thrown on purpose`.
  3. Wait for the event log item.
    - expect: `#event-log` has exactly one item with class `throw-error`.
    - expect: Its exact text is `Uncaught error: Uncaught Error: the-internet: thrown on purpose`.
  4. Verify the page still works afterwards by waiting for `/network_console/data` and clicking `#fetch-json`.
    - expect: A second item with class `fetch-json` and text `Fetched JSON: {"fruit":"apple","count":3}` is appended.
    - expect: No additional `pageerror` is emitted.

#### 2.3. CSP violation appends the image and logs the violation

**File:** `e2e/network-console/network-console.spec.ts`

**Steps:**
  1. Navigate to /network_console and start collecting console messages and `pageerror` events.
    - expect: `#event-log` contains zero `<img>` elements.
  2. Click `#csp-violation` ("Cause a CSP violation").
    - expect: `#event-log` gains one `<img>` element (the report-only policy does not block it), with `src` starting with `data:image/gif;base64,R0lGODlhAQABAAAAACw=`.
    - expect: The event log has one item with class `csp-violation` and exact text `CSP violation: img-src (data)`.
  3. Inspect the captured console messages.
    - expect: An `info` console message is captured that contains `data:image/gif;base64,R0lGODlhAQABAAAAACw=`, `Content Security Policy`, `img-src 'self'`, and `report-only`.
    - expect: No `pageerror` is emitted.
    - expect: The image is present in the DOM immediately after the click and the page remains interactive.

#### 2.4. Reloading clears the event log and restores the initial page

**File:** `e2e/network-console/network-console.spec.ts`

**Steps:**
  1. Navigate to /network_console, wait for `/network_console/data` while clicking `#fetch-json`, then click `#log-console` and await the log item.
    - expect: `#event-log` has two items (classes `fetch-json`, `log-console`).
  2. Reload the page (`page.reload()`).
    - expect: The heading "Network & Console" and all five buttons are visible.
    - expect: `#event-log` has zero `<li>` items.
  3. Click `#fetch-json` once more (registering the response wait first).
    - expect: `#event-log` has exactly one item with class `fetch-json` and text `Fetched JSON: {"fruit":"apple","count":3}`.
