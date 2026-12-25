# Status Codes Test Plan

## Application Overview

Test the Status Codes page at https://the-internet.herokuapp.com/status_codes (slug: `status-codes`). The index page returns HTTP 200, is titled "The Internet", and shows heading level 3 "Status Codes" (the only `h3`; there are no `h4` headings). `#content` contains two paragraphs:
- "HTTP status codes are a standard set of numbers used to communicate from a web server to your browser to indicate the outcome of the request being made (e.g. Success, Redirection, Client Error, Server Error). For a complete list of HTTP status codes, go here." where "here" is a link to the external IANA list `http://www.iana.org/assignments/http-status-codes/http-status-codes.xhtml` (text "here", no `target` or `rel` attributes).
- "Some standard status codes you will run into include but are not limited to:"

After the paragraphs is an unordered list `#content ul` with exactly 4 items, each a link labelled with a code:
- text "200", `href="status_codes/200"` -> resolves to https://the-internet.herokuapp.com/status_codes/200
- text "301", `href="status_codes/301"` -> resolves to https://the-internet.herokuapp.com/status_codes/301
- text "404", `href="status_codes/404"` -> resolves to https://the-internet.herokuapp.com/status_codes/404
- text "500", `href="status_codes/500"` -> resolves to https://the-internet.herokuapp.com/status_codes/500

The `href` attributes are relative without a leading slash; clicking from `/status_codes` navigates to `/status_codes/<code>`. Footer links "Elemental Selenium" and "Sauce Labs" (`target="_blank"`) are present on every app page.

Live-verified status code pages (each `/status_codes/<code>` URL is served with the corresponding HTTP response status, content-type `text/html;charset=utf-8`):
- `/status_codes/200` -> HTTP 200, page shows heading level 3 "Status Codes" and text "This page returned a 200 status code. For a definition and common list of HTTP status codes, go here".
- `/status_codes/301` -> HTTP 301 with **no `Location` response header**, so the browser stays on `/status_codes/301` (no redirect happens); page shows heading level 3 "Status Codes" and text "This page returned a 301 status code. For a definition and common list of HTTP status codes, go here".
- `/status_codes/404` -> HTTP 404; heading level 3 "Status Codes" and text "This page returned a 404 status code. For a definition and common list of HTTP status codes, go here".
- `/status_codes/500` -> HTTP 500; heading level 3 "Status Codes" and text "This page returned a 500 status code. For a definition and common list of HTTP status codes, go here".
- On each code page the only link inside `#content` is the word "here" with `href="/status_codes"`, which returns to the index page. The document title is "The Internet" on all four pages; reloading `/status_codes/500` returns HTTP 500 again with the same message.
- Unlisted numeric codes are echoed in both response status and page text (live-verified): `/status_codes/418` -> HTTP 418 with text "This page returned a 418 status code."; `/status_codes/999` -> HTTP 999 with text "This page returned a 999 status code.".
- A non-numeric path (live-verified `/status_codes/abc`) is not handled by the app: the platform responds with HTTP 503 and a Heroku "Application Error" HTML body (no "Status Codes" heading and no "This page returned a" message).

Playwright notes: `page.goto('/status_codes/404')` and `page.goto('/status_codes/500')` (and `/301`) resolve normally with a `Response` whose `status()` is 404/500/301 — they do not throw; assert the status via `const response = await page.goto(url); expect(response.status()).toBe(code)`. When clicking a status link, capture the navigation response with `page.waitForResponse(r => r.url().endsWith('/status_codes/<code>'))` created before the click (or a `Promise.all` of `waitForURL`/`waitForNavigation` and click), because the document is a non-2xx response. Chromium logs a console error `Failed to load resource: the server responded with a status of 500 ()` on `/status_codes/500` (and similar messages for other error statuses); the page also loads `/js/vendor/298279967.js`, which triggers failing third-party requests to `298279967.log.optimizely.com` (`net::ERR_NAME_NOT_RESOLVED`), so filter console/network listeners by expected text/URL and never assert exact total console counts. To inspect headers without a browser (e.g. confirming the 301 has no `location` header), use `page.request.get('/status_codes/301', { maxRedirects: 0 })` (API-only guidance). Each scenario starts from a fresh navigation.

## Test Scenarios

### 1. Index page

**Seed:** `e2e/seed.spec.ts`

#### 1.1. Initial page state and status code links

**File:** `e2e/status-codes/initial-state.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/status_codes (baseURL + /status_codes) and keep the main response.
    - expect: The response status is 200.
    - expect: Page title is "The Internet".
    - expect: Heading level 3 "Status Codes" is visible and is the only `h3` on the page.
    - expect: The page has no `h4` headings.
  2. Inspect the explanatory paragraphs and external link.
    - expect: The paragraph mentioning "HTTP status codes are a standard set of numbers used to communicate from a web server to your browser" is visible.
    - expect: The paragraph "Some standard status codes you will run into include but are not limited to:" is visible.
    - expect: The "here" link in the first paragraph has text "here" and `href="http://www.iana.org/assignments/http-status-codes/http-status-codes.xhtml"`.
    - expect: The external "here" link has no `target` attribute.
  3. Inspect the status code list.
    - expect: `#content ul li` count is 4.
    - expect: List item texts are exactly ["200", "301", "404", "500"] in order.
    - expect: Link `href` attributes are exactly ["status_codes/200", "status_codes/301", "status_codes/404", "status_codes/500"].
    - expect: Resolved link URLs are https://the-internet.herokuapp.com/status_codes/200, .../status_codes/301, .../status_codes/404 and .../status_codes/500.
  4. Check the footer.
    - expect: Links "Elemental Selenium" and "Sauce Labs" are visible.

### 2. Following status code links

**Seed:** `e2e/seed.spec.ts`

#### 2.1. The 200 link returns HTTP 200 and shows the success message

**File:** `e2e/status-codes/follow-200-link.spec.ts`

**Steps:**
  1. Navigate to /status_codes.
    - expect: Heading level 3 "Status Codes" and the 4-item status list are visible.
  2. Click the "200" link in `#content ul` while waiting for the navigation response for `/status_codes/200`.
    - expect: URL becomes https://the-internet.herokuapp.com/status_codes/200.
    - expect: The navigation response status is 200.
  3. Inspect the resulting page.
    - expect: Page title is "The Internet".
    - expect: Heading level 3 "Status Codes" is visible.
    - expect: `#content` text (normalized whitespace) is "Status Codes This page returned a 200 status code. For a definition and common list of HTTP status codes, go here".
    - expect: `#content` has exactly one link: text "here" with `href="/status_codes"`.
  4. Click the "here" link.
    - expect: URL returns to https://the-internet.herokuapp.com/status_codes.
    - expect: Heading level 3 "Status Codes" is visible and the 4 status links ["200", "301", "404", "500"] are visible again.

#### 2.2. The 301 link returns HTTP 301 without redirecting

**File:** `e2e/status-codes/follow-301-link.spec.ts`

**Steps:**
  1. Navigate to /status_codes.
    - expect: The "301" link is visible with `href="status_codes/301"`.
  2. Click the "301" link while waiting for the navigation response.
    - expect: The navigation response status is 301.
    - expect: URL remains https://the-internet.herokuapp.com/status_codes/301 (the browser is not redirected elsewhere).
    - expect: Heading level 3 "Status Codes" is visible.
    - expect: `#content` text is "Status Codes This page returned a 301 status code. For a definition and common list of HTTP status codes, go here".
    - expect: `#content` has exactly one link: "here" with `href="/status_codes"`.
  3. API-only header check: request `GET https://the-internet.herokuapp.com/status_codes/301` with `{ maxRedirects: 0 }` via `page.request.get`.
    - expect: The raw response status is 301.
    - expect: The response headers do not contain a `location` header.
  4. Click the "here" link.
    - expect: URL returns to https://the-internet.herokuapp.com/status_codes and heading level 3 "Status Codes" is visible.

#### 2.3. The 404 link returns HTTP 404 and shows the not-found message

**File:** `e2e/status-codes/follow-404-link.spec.ts`

**Steps:**
  1. Navigate to /status_codes.
    - expect: The "404" link is visible with `href="status_codes/404"`.
  2. Click the "404" link while waiting for the navigation response.
    - expect: The navigation response status is 404.
    - expect: URL becomes https://the-internet.herokuapp.com/status_codes/404.
  3. Inspect the resulting page.
    - expect: Page title is "The Internet".
    - expect: Heading level 3 "Status Codes" is visible.
    - expect: `#content` text is "Status Codes This page returned a 404 status code. For a definition and common list of HTTP status codes, go here".
    - expect: `#content` has exactly one link: "here" with `href="/status_codes"`.
  4. Click the "here" link.
    - expect: URL returns to https://the-internet.herokuapp.com/status_codes.
    - expect: Heading level 3 "Status Codes" and the 4 status links are visible.

#### 2.4. The 500 link returns HTTP 500 and shows the server-error message

**File:** `e2e/status-codes/follow-500-link.spec.ts`

**Steps:**
  1. Navigate to /status_codes, registering a console listener before clicking.
    - expect: The "500" link is visible with `href="status_codes/500"`.
  2. Click the "500" link while waiting for the navigation response.
    - expect: The navigation response status is 500.
    - expect: URL becomes https://the-internet.herokuapp.com/status_codes/500.
  3. Inspect the resulting page and console.
    - expect: Page title is "The Internet".
    - expect: Heading level 3 "Status Codes" is visible.
    - expect: `#content` text is "Status Codes This page returned a 500 status code. For a definition and common list of HTTP status codes, go here".
    - expect: `#content` has exactly one link: "here" with `href="/status_codes"`.
    - expect: A Chromium console error containing "Failed to load resource: the server responded with a status of 500" was recorded (ignore unrelated `net::ERR_NAME_NOT_RESOLVED` messages).
  4. Click the "here" link.
    - expect: URL returns to https://the-internet.herokuapp.com/status_codes.
    - expect: Heading level 3 "Status Codes" and the 4 status links are visible.

#### 2.5. Direct navigation and reload keep the matching HTTP status response

**File:** `e2e/status-codes/direct-navigation-and-reload.spec.ts`

**Steps:**
  1. For each code in [200, 301, 404, 500], navigate directly to `https://the-internet.herokuapp.com/status_codes/<code>` with `page.goto` (no clicking).
    - expect: `response.status()` equals the code in the URL (200, 301, 404, 500 respectively).
    - expect: URL stays at `/status_codes/<code>` (no redirect, including for 301).
    - expect: The page shows heading level 3 "Status Codes" and text "This page returned a <code> status code." for that code.
    - expect: The "here" link `href` is "/status_codes".
  2. On `/status_codes/500`, call `page.reload()` and keep the response.
    - expect: The reload response status is 500.
    - expect: URL is still `/status_codes/500` and the text "This page returned a 500 status code." is visible.
  3. Navigate to `/status_codes/301`, then call `page.reload()` and keep the response.
    - expect: The reload response status is 301.
    - expect: URL is still `/status_codes/301` and the text "This page returned a 301 status code." is visible.
  4. On `/status_codes/301`, click the "here" link.
    - expect: URL becomes `/status_codes` and the 4 status links are visible.

### 3. Unlisted and invalid codes

**Seed:** `e2e/seed.spec.ts`

#### 3.1. Unlisted numeric codes are echoed in both response status and page text

**File:** `e2e/status-codes/unlisted-numeric-codes.spec.ts`

**Steps:**
  1. Navigate directly to https://the-internet.herokuapp.com/status_codes/418.
    - expect: The response status is 418.
    - expect: Heading level 3 "Status Codes" is visible.
    - expect: `#content` text contains "This page returned a 418 status code." and "For a definition and common list of HTTP status codes, go here".
    - expect: The "here" link has `href="/status_codes"`.
  2. Navigate directly to https://the-internet.herokuapp.com/status_codes/999.
    - expect: The response status is 999.
    - expect: Heading level 3 "Status Codes" is visible.
    - expect: `#content` text contains "This page returned a 999 status code.".
    - expect: The "here" link has `href="/status_codes"` and clicking it returns to `/status_codes`.

#### 3.2. A non-numeric code path returns the platform error page

**File:** `e2e/status-codes/non-numeric-code-path.spec.ts`

**Steps:**
  1. Navigate directly to https://the-internet.herokuapp.com/status_codes/abc and keep the response.
    - expect: The response status is 503 (live-verified platform-level Heroku "Application Error", not the app's Status Codes page).
  2. Inspect the response body/page.
    - expect: The page/body text contains "Application Error".
    - expect: Heading level 3 "Status Codes" is not visible (count 0).
    - expect: The body does not contain "This page returned a".
    - expect: No app navigation links (e.g. "here" to `/status_codes`) are present.
