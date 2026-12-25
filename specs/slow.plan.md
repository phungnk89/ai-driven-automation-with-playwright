# Slow Resources Test Plan

## Application Overview

Test the Slow Resources page at https://the-internet.herokuapp.com/slow (slug: `slow`). The main document returns HTTP 200 with title "The Internet" and `#content .example` containing heading level 3 "Slow Resources" and a single paragraph: "At times it can take a while for third-party site resources to load (e.g., tracking code javascript, social networking widgets, etc.). This example has a rogue GET request that takes 30 seconds to complete." There are no `h4` headings and no links inside `#content`; the only links on the page are the skip link (`a.skip-link[href="#content"]`, text "Skip to content"), the header home link (`a.home-link[href="/"]`, no text, `aria-label="The Internet: home"`), a footer GitHub link, and footer links "Elemental Selenium" (https://elementalselenium.com/) and "Sauce Labs" (https://saucelabs.com/), both with `target="_blank"`. The only image is the site ribbon `/img/forkme_right_sauce.svg`.

Immediately before the `.example` block the page contains an inline script `$.get('/slow_external')` (jQuery is loaded from `/js/vendor/jquery-3.7.1.min.js`). Every full page load (navigation or reload) issues exactly one `GET /slow_external` request of resource type `xhr`.

Live-verified behavior:
- `DOMContentLoaded` and the `load` event both fire quickly (~0.28–0.31 s); the `/slow_external` XHR is still pending at that point. `page.goto('/slow')` with the default `waitUntil: 'load'` therefore resolves immediately while the slow request continues in the background.
- `page.goto('/slow', { waitUntil: 'networkidle' })` resolves only after the slow request completes, taking ~30.7 s total. The server-side wait is documented on the page as 30 seconds.
- The `/slow_external` response arrives ~30.3–30.8 s after navigation (three live runs: 30.26 s, 30.53 s, 30.76 s) with HTTP status 503, content-type `text/html; charset=utf-8`, and an HTML body titled "Application Error" (Heroku platform error page). Chromium logs the console error `Failed to load resource: the server responded with a status of 503 ()`. Note: the 503 is the observed live response; the page ignores the outcome entirely.
- After the slow request finishes nothing in the page changes: the heading, paragraph and URL are identical, no result or error element is added, and no `pageerror` is emitted. jQuery's `$.get` fails silently.
- Clicking the header home link (`a.home-link`, accessible name "The Internet: home") while the slow request is pending navigates in ~0.3 s; the pending `/slow_external` request is aborted (`requestfailed` with `net::ERR_ABORTED`). Navigation away is not blocked by the pending request.
- `page.route('**/slow_external', ...)` intercepts the XHR: aborting it makes `networkidle` settle in ~3.4 s (request fails with `net::ERR_FAILED`), and fulfilling it with a 200 response makes `networkidle` settle in ~2.8 s; in both cases the page renders the same heading and paragraph with no page errors.

Playwright notes: register `page.on('request')`, `page.on('response')`, `page.on('requestfailed')`, `page.on('console')` and `page.on('pageerror')` listeners before navigating and filter URLs by `/slow_external` (the page also loads `/js/vendor/298279967.js`, which triggers third-party requests to `298279967.log.optimizely.com` that fail with `net::ERR_NAME_NOT_RESOLVED` and add unrelated console errors). When waiting for the slow response use `page.waitForResponse(r => r.url().includes('/slow_external'), { timeout: 60000 })` created before `page.goto` (or before reload), and give `expect` assertions generous timeouts. Timing assertions should use wide tolerances (e.g. elapsed >= 25000 ms for the ~30 s request) rather than exact durations. Do not use `networkidle` unless the scenario specifically tests that behavior, and never rely on the default 30 s test timeout for the slow response. Each scenario starts from a fresh page load.

## Test Scenarios

### 1. Page rendering and navigation

**Seed:** `e2e/seed.spec.ts`

#### 1.1. Initial page state and content while the slow request is in flight

**File:** `e2e/slow/initial-page-state.spec.ts`

**Steps:**
  1. Before navigating, register listeners for `request`/`response` events on URLs containing `/slow_external`; then navigate to https://the-internet.herokuapp.com/slow (baseURL + /slow) with `waitUntil: 'domcontentloaded'`.
    - expect: The main response status is 200.
    - expect: Page title is "The Internet".
    - expect: Heading level 3 "Slow Resources" is visible.
    - expect: The paragraph containing "rogue GET request that takes 30 seconds to complete" is visible and reads exactly: "At times it can take a while for third-party site resources to load (e.g., tracking code javascript, social networking widgets, etc.). This example has a rogue GET request that takes 30 seconds to complete."
    - expect: `#content` contains no links (`#content a` count is 0) and page has no `h4` headings.
  2. Inspect the captured network activity immediately after the page has loaded.
    - expect: Exactly one `GET` request to https://the-internet.herokuapp.com/slow_external has been issued with resource type `xhr`.
    - expect: No response for `/slow_external` has been received yet (the request is still pending).
  3. Inspect footer and header links.
    - expect: Footer links "Elemental Selenium" and "Sauce Labs" are visible and have `target="_blank"`.
    - expect: Header home link `a.home-link` exists with `href="/"` and accessible name "The Internet: home".

#### 1.2. Every page load starts exactly one slow request

**File:** `e2e/slow/request-per-page-load.spec.ts`

**Steps:**
  1. Register a request listener for URLs containing `/slow_external`, then navigate to /slow with `waitUntil: 'domcontentloaded'`.
    - expect: Heading level 3 "Slow Resources" is visible.
    - expect: Exactly one `GET /slow_external` request has been recorded.
  2. Reload the page with `waitUntil: 'domcontentloaded'`.
    - expect: Heading level 3 "Slow Resources" and the explanatory paragraph are still visible.
    - expect: A second `GET /slow_external` request has been recorded (total 2), both to the same URL.
    - expect: No response for the second request has been received yet.

#### 1.3. Navigating away via the header home link cancels the pending slow request

**File:** `e2e/slow/navigate-home-while-pending.spec.ts`

**Steps:**
  1. Navigate to /slow with `waitUntil: 'domcontentloaded'`, registering a `requestfailed` listener for `/slow_external` before navigation.
    - expect: Heading level 3 "Slow Resources" is visible and the `/slow_external` request is pending (no response recorded).
  2. Record the current time and click the header home link `a.home-link` (accessible name "The Internet: home"), then wait for the home page to load.
    - expect: Navigation completes promptly (observed ~0.3 s; assert well under the slow request's 30 s, e.g. under 10 s).
    - expect: URL becomes https://the-internet.herokuapp.com/.
    - expect: The home page shows the available examples list (heading level 2 "Available Examples").
    - expect: The `/slow_external` request is reported as failed/aborted (`requestfailed` with `net::ERR_ABORTED`).

### 2. Slow resource request lifecycle

**Seed:** `e2e/seed.spec.ts`

#### 2.1. Slow request completes after ~30 seconds with a 503 and leaves the page unchanged

**File:** `e2e/slow/slow-request-completes-503.spec.ts`

**Steps:**
  1. Register a `waitForResponse` promise for URLs containing `/slow_external` with a 60 s timeout, plus console-error and `pageerror` listeners; record the start time and navigate to /slow with `waitUntil: 'domcontentloaded'`.
    - expect: The page renders immediately with heading level 3 "Slow Resources" and the explanatory paragraph, while the slow request is still pending.
  2. Await the `/slow_external` response.
    - expect: The response arrives after at least ~25 s (live-verified ~30.3–30.8 s).
    - expect: The response status is 503 (live-verified platform response; the body is a Heroku "Application Error" HTML page).
    - expect: The response content-type contains `text/html`.
  3. After the response has completed, inspect the console and the page.
    - expect: A Chromium console error message containing "Failed to load resource: the server responded with a status of 503" was recorded.
    - expect: No `pageerror` was emitted.
    - expect: URL is still https://the-internet.herokuapp.com/slow.
    - expect: Heading level 3 "Slow Resources" is still visible and the explanatory paragraph text is unchanged.
    - expect: `#content` still contains only the single `.example` block: no error text, result element, or list item was added after the response.

#### 2.2. load event fires early while networkidle waits for the slow request

**File:** `e2e/slow/load-vs-networkidle.spec.ts`

**Steps:**
  1. Navigate to /slow with `waitUntil: 'domcontentloaded'`, register a response listener for `/slow_external`, then measure how long `page.waitForLoadState('load')` takes.
    - expect: The `load` state is reached promptly (observed ~0.3 s; assert under 10 s).
    - expect: At that moment no response for `/slow_external` has been received (the slow request is still pending).
    - expect: Heading level 3 "Slow Resources" is visible.
  2. In a fresh page (or after navigating again), record the time and navigate to /slow with `waitUntil: 'networkidle'` and a 60 s timeout.
    - expect: The navigation resolves only after the slow request completes, taking at least ~25 s (live-verified ~30.7 s).
    - expect: By the time `networkidle` resolves, the `/slow_external` response has been received (status 503, content-type `text/html`).
    - expect: Heading level 3 "Slow Resources" and the explanatory paragraph are visible.

#### 2.3. Route abort prevents the 30-second wait and the page still renders

**File:** `e2e/slow/route-abort-slow-resource.spec.ts`

**Steps:**
  1. Register a `requestfailed` listener for URLs containing `/slow_external` and `pageerror` listener; intercept with `page.route('**/slow_external', route => route.abort())`.
    - expect: The route is installed before navigation.
  2. Record the time and navigate to /slow with `waitUntil: 'networkidle'` and a 15 s timeout.
    - expect: Navigation settles quickly compared with the real 30 s request (live-verified ~3.4 s; assert under 10 s).
    - expect: The `/slow_external` request was made and failed (e.g. `net::ERR_FAILED`).
    - expect: No `pageerror` was emitted.
    - expect: Heading level 3 "Slow Resources" and the full explanatory paragraph are visible.
  3. Replace the route handler with `route.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}' })`, reload with `waitUntil: 'networkidle'` and a 15 s timeout, and measure the time.
    - expect: Reload settles quickly (live-verified ~2.8 s; assert under 10 s).
    - expect: Heading level 3 "Slow Resources" and the explanatory paragraph are still visible and unchanged.
    - expect: No additional UI element or response text is rendered from the fulfilled slow request.

#### 2.4. API-only: direct request to /slow_external takes ~30 seconds and returns the platform error

**File:** `e2e/slow/api-only-slow-external-request.spec.ts`

**Steps:**
  1. Using the request context (API-only guidance: `page.request.get('/slow_external', { timeout: 60000 })`, no browser navigation), record the start time and send `GET https://the-internet.herokuapp.com/slow_external`.
    - expect: The response arrives after at least ~25 s (live-verified ~30.2–30.5 s).
    - expect: The response status is 503.
    - expect: The content-type contains `text/html`.
  2. Read the response body.
    - expect: The body contains the text "Application Error".
    - expect: The body is a platform error page rather than the app's "Slow Resources" example page (does not contain heading "Slow Resources").
  3. Confirm the page document itself is independent of this endpoint by navigating to /slow with a route that fulfills `/slow_external` immediately (e.g. status 200, empty body) and `waitUntil: 'networkidle'`.
    - expect: The page loads in under 10 s and shows heading level 3 "Slow Resources" and the explanatory paragraph.
