# Slow & Failing API Test Plan

## Application Overview

Test the Slow & Failing API page at https://the-internet.herokuapp.com/slow_api (slug: `slow-api`). The page returns HTTP 200, is titled "The Internet", shows heading level 3 "Slow & Failing API" inside `#content .example`, and has no `h4` headings. The explanatory paragraph above the form reads: "Call an API that is slow and fails as often as you choose. With retries on, the page tries again (up to 3 more times, 1 second apart) when the API answers 429, 500 or 503."

The form `#api-options` contains:
- `label[for=delay]` "Delay before each answer (ms, up to 5000)" and `input[type=number]#delay` with `min=0`, `max=5000`, `step=500`, default value `1000`.
- `label[for=fail]` "How many attempts fail (0 to 5)" and `input[type=number]#fail` with `min=0`, `max=5`, no explicit `step` (default step 1), default value `0`.
- `label[for=status]` "Error status" and `select#status` with exactly three options: `500` "500 Internal Server Error" (default), `503` "503 Service Unavailable", `429` "429 Too Many Requests".
- Checkbox `#retry`, checked by default, with label "Retry on errors".
- Submit button `button#call-api.button` with text "Call the API".

Below the form are `p#status-text` with `role="status"` (initially "Not called yet") and an empty `ol#attempts`. There are no links inside `#content`.

Live-verified client behavior (inline script):
- Submitting the form calls `preventDefault()`, clears `#attempts`, disables `#call-api`, sets `#status-text` to `Loading (attempt 1)...` and issues `GET /slow_api/data?delay=<delay>&fail=<fail>&status=<status>&attempt=1` using `fetch`. The `attempt` parameter is 1-based.
- Each response is JSON. Success: HTTP 200 `{"message":"Data loaded on attempt N"}`. Failure: the selected error status with `{"error":"Attempt N failed with status X"}`. For every response the page appends an `li` to `#attempts` with text `<status>: <body.message || body.error>`, e.g. `200: Data loaded on attempt 1` or `500: Attempt 1 failed with 500`.
- On success `#status-text` becomes `Data loaded on attempt N` and the button is re-enabled.
- On failure with `#retry` checked and `attempt <= 3`, `#status-text` becomes `Failed with <status>, retrying in 1 second...` and a new attempt (`attempt + 1`) starts after a 1000 ms `setTimeout`. The button stays disabled during the wait and retries.
- On failure with `#retry` unchecked, or when attempt 4 fails, `#status-text` becomes `Gave up after N attempt(s) (last status S)` (`attempt` singular only when N is 1, e.g. `Gave up after 1 attempt (last status 500)`, `Gave up after 4 attempts (last status 500)`) and the button is re-enabled.
- Maximum of 4 calls per submit (1 initial + 3 retries). Observed live: `fail=1, delay=0, retry on, 500` finished on attempt 2 in ~2.8 s; `fail=3, delay=0, 503` finished on attempt 4 in ~5.0 s; `fail=2, delay=0, 429` finished on attempt 3 in ~4.0 s; `fail=4` or `fail=5, delay=0, 500` gave up after 4 attempts in ~5.4 s; default settings (delay 1000, fail 0) finished in ~2.0 s. Each retry wait adds ~1 s plus the configured delay plus ~0.25–0.35 s of network latency.
- Submitting again after completion clears `#attempts` (back to 0 items), shows `Loading (attempt 1)...`, disables the button, and starts over at attempt 1. Reloading the page restores defaults (`delay=1000`, `fail=0`, `status=500`, `retry` checked, `#status-text` "Not called yet", no attempt items).
- Pressing Enter while focused in `#delay` submits the form the same as clicking "Call the API".
- Native HTML5 constraint validation blocks submission (no request is sent, `#status-text` stays "Not called yet", button remains enabled, no attempt items): `delay=6000` -> `rangeOverflow`, message "Value must be less than or equal to 5000."; `delay=-100` -> `rangeUnderflow`, message "Value must be greater than or equal to 0."; `delay=300` (not a multiple of 500) -> `stepMismatch`, message "Please enter a valid value. The two nearest valid values are 0 and 500."; `fail=6` -> `rangeOverflow`, message "Value must be less than or equal to 5.". Clearing `#delay` (empty value) passes validation and is submitted with an empty `delay` query value; the page then succeeds with `Data loaded on attempt 1`.

Observed API endpoint behavior (live-verified; use as API-only guidance via `page.request.get` where a scenario says so):
- `GET /slow_api/data` without parameters returns 200 `application/json` `{"message":"Data loaded on attempt 1"}` (missing `attempt` defaults to 1).
- `delay` is honored up to a 5000 ms cap: `delay=0` and `delay=100` returned in ~255–360 ms (baseline latency), `delay=6000` took ~5.25 s total. Negative (`-100`), non-numeric (`abc`) or empty delay is treated as 0 ms.
- A call fails when `fail >= attempt` (1-based): `fail=1&attempt=1` -> error, `fail=1&attempt=2` -> success `Data loaded on attempt 2`; `fail=-1` -> success; `fail=9&attempt=1` -> error; `attempt=4`/`attempt=5` with `fail=1` -> success on that attempt.
- Error status must be 503 or 429; any other value (including 200 and 418) is coerced to 500: `status=500` -> 500 `{"error":"Attempt 1 failed with 500"}`, `status=503` -> 503 `{"error":"Attempt 1 failed with 503"}`, `status=429` -> 429 `{"error":"Attempt 1 failed with 429"}` with response header `retry-after: 1`. 500 and 503 responses do not include `retry-after`.

Playwright notes: attach request/response/console listeners and filter by URL containing `/slow_api/data`; the page loads `/js/vendor/298279967.js`, which attempts third-party requests to `298279967.log.optimizely.com` that fail with `net::ERR_NAME_NOT_RESOLVED` in the test environment and can add unrelated console errors, so never assert exact total request or console counts. Because retries involve 1-second timers and the server delay can be up to 5 s, prefer `expect(locator).toHaveText(...)` / `waitForResponse` with generous expect timeouts (10–20 s) over fixed short sleeps, and register `page.waitForResponse(r => r.url().includes('/slow_api/data'))` before clicking when asserting on a specific response. For the intermediate retry message, either use `delay=500` with `fail=1` (the `Failed with 500, retrying in 1 second...` state persists for ~1.5 s) or wait for the first attempt's list item and then assert the retry status before the second response arrives. Each scenario starts from a fresh page load of https://the-internet.herokuapp.com/slow_api.

## Test Scenarios

### 1. Page state and successful calls

**Seed:** `e2e/seed.spec.ts`

#### 1.1. Initial page state

**File:** `e2e/slow-api/initial-state.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/slow_api (baseURL + /slow_api), registering a request listener for URLs containing `/slow_api/data` before navigation.
    - expect: The main response status is 200.
    - expect: Page title is "The Internet".
    - expect: Heading level 3 "Slow & Failing API" is visible.
    - expect: The paragraph mentioning "up to 3 more times, 1 second apart" and statuses 429, 500 and 503 is visible.
  2. Inspect the `#api-options` form controls and their labels.
    - expect: Label "Delay before each answer (ms, up to 5000)" is associated with `#delay`.
    - expect: `#delay` is a number input with value "1000", min "0", max "5000" and step "500".
    - expect: Label "How many attempts fail (0 to 5)" is associated with `#fail`.
    - expect: `#fail` is a number input with value "0", min "0" and max "5".
    - expect: Label "Error status" is associated with `#status`.
    - expect: `#status` has value "500" and exactly three options: 500 "500 Internal Server Error", 503 "503 Service Unavailable", 429 "429 Too Many Requests".
    - expect: Checkbox `#retry` is checked and its label reads "Retry on errors".
    - expect: Button `#call-api` is visible, enabled and reads "Call the API".
  3. Inspect the status and results area.
    - expect: `#status-text` has `role="status"` and text "Not called yet".
    - expect: `#attempts` is an empty ordered list with zero `li` items.
    - expect: No request to `/slow_api/data` has been made.

#### 1.2. Default call succeeds and a second call resets the attempts list

**File:** `e2e/slow-api/default-call-and-repeat.spec.ts`

**Steps:**
  1. Navigate to /slow_api and confirm defaults (`delay` 1000, `fail` 0, `status` 500, `retry` checked, `#status-text` "Not called yet").
    - expect: The "Call the API" button is enabled and `#attempts` has zero items.
  2. Start listening for requests/responses to `/slow_api/data`, then click "Call the API".
    - expect: `#status-text` immediately shows "Loading (attempt 1)..." (the request is still in flight while `delay=1000`).
    - expect: `#call-api` is disabled during the request.
    - expect: `#attempts` has zero items.
  3. Wait for the request to complete.
    - expect: One `GET` request to `/slow_api/data` is observed with query `delay=1000&fail=0&status=500&attempt=1`.
    - expect: The response status is 200 with content-type `application/json`.
    - expect: `#status-text` becomes "Data loaded on attempt 1" (observed ~2.0 s after the click; allow a generous timeout).
    - expect: `#attempts` contains exactly one item: "200: Data loaded on attempt 1".
    - expect: `#call-api` is enabled again.
  4. Click "Call the API" a second time.
    - expect: `#attempts` is cleared to zero items while the new call is in flight.
    - expect: `#status-text` shows "Loading (attempt 1)..." and `#call-api` is disabled.
    - expect: After completion `#status-text` is "Data loaded on attempt 1" and `#attempts` contains exactly one item "200: Data loaded on attempt 1" (not two items).

### 2. Retries on failure

**Seed:** `e2e/seed.spec.ts`

#### 2.1. Fail once then succeed with retry enabled

**File:** `e2e/slow-api/retry-then-succeed.spec.ts`

**Steps:**
  1. Navigate to /slow_api, fill `#delay` with "500", fill `#fail` with "1", keep `#status` at "500" and `#retry` checked.
    - expect: `#delay` value is "500" and is valid.
    - expect: `#fail` value is "1", `#status` value is "500" and `#retry` is checked.
  2. Click "Call the API", then wait for the first `/slow_api/data` response.
    - expect: First request has `attempt=1` with `delay=500&fail=1&status=500`.
    - expect: First response status is 500 with JSON body `{"error":"Attempt 1 failed with 500"}`.
    - expect: `#attempts` contains one item "500: Attempt 1 failed with 500".
    - expect: During the 1-second retry window `#status-text` reads "Failed with 500, retrying in 1 second..." and `#call-api` remains disabled.
  3. Wait for the second `/slow_api/data` response (generous timeout, e.g. 15 s).
    - expect: Second request has `attempt=2` and is issued roughly 1 second after the first failure.
    - expect: Second response status is 200 with JSON body `{"message":"Data loaded on attempt 2"}`.
    - expect: `#status-text` becomes "Data loaded on attempt 2".
    - expect: `#attempts` contains exactly two items in order: "500: Attempt 1 failed with 500", "200: Data loaded on attempt 2".
    - expect: `#call-api` is enabled again.

#### 2.2. Retry disabled gives up after the first attempt

**File:** `e2e/slow-api/retry-disabled-gives-up.spec.ts`

**Steps:**
  1. Navigate to /slow_api, fill `#delay` with "0", fill `#fail` with "2", and uncheck `#retry`.
    - expect: `#retry` is unchecked, `#delay` value is "0", `#fail` value is "2".
  2. Register listeners for `/slow_api/data` requests, click "Call the API" and wait for the call to finish.
    - expect: `#status-text` shows "Loading (attempt 1)..." while in flight and `#call-api` is disabled.
    - expect: Exactly one request to `/slow_api/data` is made, with `attempt=1`.
    - expect: The response status is 500 with body `{"error":"Attempt 1 failed with 500"}`.
    - expect: `#status-text` becomes "Gave up after 1 attempt (last status 500)" (singular "attempt").
    - expect: `#attempts` contains exactly one item "500: Attempt 1 failed with 500".
    - expect: `#call-api` is enabled again.
  3. Wait an additional ~1.5 seconds.
    - expect: No retry request is sent (total requests to `/slow_api/data` remains 1).
    - expect: `#status-text` and `#attempts` are unchanged.

#### 2.3. Retries are capped at three: failing five times gives up after four attempts

**File:** `e2e/slow-api/retry-limit-gives-up.spec.ts`

**Steps:**
  1. Navigate to /slow_api, fill `#delay` with "0", fill `#fail` with "5", keep `#status` "500" and `#retry` checked.
    - expect: `#fail` value is "5" and valid (max is 5).
  2. Click "Call the API" and wait for the first `/slow_api/data` response.
    - expect: First response status is 500 and the first attempt item is "500: Attempt 1 failed with 500".
    - expect: `#status-text` shows "Failed with 500, retrying in 1 second..." while waiting for the retry.
  3. Wait for the run to finish (observed ~5.4 s total; allow a 20 s timeout) and record the elapsed time.
    - expect: Exactly 4 requests to `/slow_api/data` are made, with `attempt` values 1, 2, 3, 4 in order; each response status is 500.
    - expect: `#attempts` contains exactly four items: "500: Attempt 1 failed with 500", "500: Attempt 2 failed with 500", "500: Attempt 3 failed with 500", "500: Attempt 4 failed with 500".
    - expect: `#status-text` becomes "Gave up after 4 attempts (last status 500)".
    - expect: The elapsed time is at least ~3000 ms (three 1-second retry waits).
    - expect: `#call-api` is enabled again.
  4. Wait an additional ~1.5 seconds.
    - expect: No fifth request is made (total remains 4) and the status text is unchanged.

#### 2.4. Service Unavailable (503) recovers on the fourth attempt

**File:** `e2e/slow-api/retry-recovers-503.spec.ts`

**Steps:**
  1. Navigate to /slow_api, fill `#delay` with "0", fill `#fail` with "3" and select "503" in `#status`.
    - expect: `#fail` value is "3" and valid.
    - expect: `#status` value is "503".
  2. Click "Call the API" and wait for the first response.
    - expect: First response status is 503 with body `{"error":"Attempt 1 failed with 503"}`.
    - expect: First attempt item is "503: Attempt 1 failed with 503".
    - expect: `#status-text` shows "Failed with 503, retrying in 1 second...".
  3. Wait for the run to finish (observed ~5.0 s; allow a 20 s timeout).
    - expect: Four requests are made with `attempt=1..4`; the first three responses are 503 and the fourth is 200.
    - expect: `#attempts` contains exactly: "503: Attempt 1 failed with 503", "503: Attempt 2 failed with 503", "503: Attempt 3 failed with 503", "200: Data loaded on attempt 4".
    - expect: `#status-text` becomes "Data loaded on attempt 4".
    - expect: `#call-api` is enabled again.

#### 2.5. Too Many Requests (429) exposes Retry-After and recovers on the third attempt

**File:** `e2e/slow-api/retry-recovers-429.spec.ts`

**Steps:**
  1. Navigate to /slow_api, fill `#delay` with "0", fill `#fail` with "2" and select "429" in `#status`.
    - expect: `#status` value is "429" and the selected option label is "429 Too Many Requests".
  2. Click "Call the API" and wait for the first `/slow_api/data` response.
    - expect: First response status is 429.
    - expect: The 429 response includes header `retry-after` with value "1".
    - expect: Response body is `{"error":"Attempt 1 failed with 429"}`.
    - expect: `#attempts` first item is "429: Attempt 1 failed with 429".
    - expect: `#status-text` shows "Failed with 429, retrying in 1 second..." while retrying.
  3. Wait for the run to finish (observed ~4.0 s; allow a 20 s timeout).
    - expect: Three requests are made with `attempt=1, 2, 3`; responses are 429, 429, 200.
    - expect: `#attempts` contains exactly three items: "429: Attempt 1 failed with 429", "429: Attempt 2 failed with 429", "200: Data loaded on attempt 3".
    - expect: `#status-text` becomes "Data loaded on attempt 3".
    - expect: `#call-api` is enabled again.

### 3. Validation and boundaries

**Seed:** `e2e/seed.spec.ts`

#### 3.1. Out-of-range delay and fail values block submission

**File:** `e2e/slow-api/out-of-range-validation.spec.ts`

**Steps:**
  1. Navigate to /slow_api, register listeners for `/slow_api/data` requests, fill `#delay` with "6000" and click "Call the API".
    - expect: `#delay` value is "6000".
    - expect: `#delay` validity has `valid=false` and `rangeOverflow=true`.
    - expect: `#delay` validationMessage is "Value must be less than or equal to 5000.".
    - expect: No request to `/slow_api/data` is made; `#status-text` stays "Not called yet"; `#attempts` stays empty; `#call-api` remains enabled.
  2. Fill `#delay` with "1000" (valid) and fill `#fail` with "6", then click "Call the API".
    - expect: `#fail` validity has `valid=false` and `rangeOverflow=true`; validationMessage is "Value must be less than or equal to 5.".
    - expect: No request is made; `#status-text` stays "Not called yet"; `#attempts` stays empty.
  3. Fill `#fail` with "0" (valid) and fill `#delay` with "-100", then click "Call the API".
    - expect: `#delay` validity has `valid=false` and `rangeUnderflow=true`; validationMessage is "Value must be greater than or equal to 0.".
    - expect: No request is made; `#status-text` stays "Not called yet"; `#attempts` stays empty.
  4. Restore `#delay` to "1000" (with `#fail` "0"), then click "Call the API".
    - expect: A request is made and `#status-text` transitions through "Loading (attempt 1)..." to "Data loaded on attempt 1" (allow a generous timeout).
    - expect: `#attempts` contains exactly one item "200: Data loaded on attempt 1".

#### 3.2. Step-mismatched delay is blocked; empty delay is submitted as zero

**File:** `e2e/slow-api/delay-step-and-empty.spec.ts`

**Steps:**
  1. Navigate to /slow_api, start tracking `/slow_api/data` requests, fill `#delay` with "300" and click "Call the API".
    - expect: `#delay` validity has `valid=false` and `stepMismatch=true`.
    - expect: `#delay` validationMessage is "Please enter a valid value. The two nearest valid values are 0 and 500.".
    - expect: No request to `/slow_api/data` is made and `#status-text` remains "Not called yet".
    - expect: `#attempts` remains empty and `#call-api` is enabled.
  2. Clear `#delay` (fill with empty string), keep `#fail` "0", and click "Call the API".
    - expect: `#delay` value is empty and its validity is valid.
    - expect: A `GET` request to `/slow_api/data` is made with an empty `delay` parameter (`delay=&fail=0&status=500&attempt=1`).
    - expect: `#status-text` shows "Loading (attempt 1)..." while in flight and `#call-api` is disabled.
    - expect: The call completes with `#status-text` "Data loaded on attempt 1" and `#attempts` exactly ["200: Data loaded on attempt 1"] (allow a generous timeout).
    - expect: `#call-api` is enabled again.

#### 3.3. Maximum delay is honoured and reload restores defaults

**File:** `e2e/slow-api/max-delay-and-reload.spec.ts`

**Steps:**
  1. Navigate to /slow_api, fill `#delay` with "5000", keep `#fail` "0", and confirm `#delay` validity is true (max boundary value accepted).
    - expect: `#delay` value is "5000" and valid.
  2. Click "Call the API" and record the click time.
    - expect: `#status-text` shows "Loading (attempt 1)..." and `#call-api` is disabled.
    - expect: The request URL contains `delay=5000&fail=0&status=500&attempt=1`.
    - expect: After waiting ~1 second the call is still in flight (`#status-text` still "Loading (attempt 1)..." and `#attempts` empty).
  3. Wait for the call to finish (observed ~5.2–5.5 s total; allow a 20 s timeout).
    - expect: Elapsed time from click to completion is at least ~4500 ms.
    - expect: `#status-text` becomes "Data loaded on attempt 1".
    - expect: `#attempts` contains exactly one item "200: Data loaded on attempt 1".
  4. Change the form to non-default values (`#delay` "0", `#fail` "3", `#status` "503", uncheck `#retry`) without submitting, then reload the page.
    - expect: After reload `#delay` value is "1000", `#fail` value is "0", `#status` value is "500" and `#retry` is checked.
    - expect: `#status-text` reads "Not called yet", `#attempts` has zero items, and `#call-api` is enabled.
