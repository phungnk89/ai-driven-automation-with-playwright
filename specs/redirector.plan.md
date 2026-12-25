# Redirect Link Test Plan

## Application Overview

Test the Redirect Link page at https://the-internet.herokuapp.com/redirector. The document title is 'The Internet' and the page heading is h3 'Redirection'. The page explains that this is separate from directly returning a redirection status code and contains one content link: `<a id="redirect" href="redirect">here</a>`. Because the link is relative on `/redirector`, it resolves to https://the-internet.herokuapp.com/redirect. Activating the link performs a full browser navigation: a request to `/redirect` returns HTTP 302 with an empty body and `Location: https://the-internet.herokuapp.com/status_codes`; the browser follows that to `/status_codes`, which returns HTTP 200 and renders the 'Status Codes' page (heading 'Status Codes'). Direct browser navigation to `/redirect` follows the same 302→200 chain and ends at `/status_codes`. A raw request with redirects disabled (API-only guidance using Playwright's `request` fixture with `maxRedirects: 0`) observes status 302, an absolute Location header ending in `/status_codes`, and an empty body; a follow-up request with redirects followed ends at 200 on `/status_codes`. The redirect adds exactly one browser history entry: clicking from `/redirector` changes `history.length` from N to N+1, `goBack()` returns to `/redirector` (heading 'Redirection'), and `goForward()` returns to `/status_codes` (heading 'Status Codes'); there is no intermediate history entry for `/redirect`. The destination `/status_codes` page has heading 'Status Codes', explanatory text about HTTP status codes, a link 'here' to the external IANA status-code list (`http://www.iana.org/assignments/http-status-codes/http-status-codes.xhtml`), and five content links total: the IANA link plus '200', '301', '404', and '500' with relative hrefs `status_codes/200`, `status_codes/301`, `status_codes/404`, `status_codes/500`. Directly loading `/status_codes/200` returns HTTP 200, `/status_codes/301` returns HTTP 301, `/status_codes/404` returns HTTP 404, and `/status_codes/500` returns HTTP 500; each still renders a page with heading 'Status Codes' and the message 'This page returned a <code> status code.' Reloading `/status_codes` after arriving via the redirect stays on `/status_codes` and does not re-request `/redirect`. Trailing-slash paths `/redirector/` and `/redirect/` return HTTP 404. Playwright notes: capture the navigation chain with a `response` listener filtering navigation requests (`response.request().isNavigationRequest()`) or with `page.waitForResponse`; the raw 302 check belongs in an APIRequestContext test and should be labeled API-only guidance. After clicking `#redirect`, wait for the final load state/URL because the navigation crosses an HTTP redirect. Each scenario starts from a fresh page load.

## Test Scenarios

### 1. Redirect Link

**Seed:** `e2e/seed.spec.ts`

#### 1.1. Initial redirect page content and link target

**File:** `e2e/redirector/redirector-initial-state.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/redirector.
    - expect: Page title is 'The Internet'.
    - expect: Heading 'Redirection' is visible.
    - expect: The paragraph explains the redirect and states to click "here" to trigger a redirect to the status codes page.
  2. Inspect the content link.
    - expect: Exactly one content link exists: `#redirect`.
    - expect: Link text is 'here' and its `href` attribute is 'redirect'.
    - expect: The resolved link URL is https://the-internet.herokuapp.com/redirect.
  3. Verify the page loaded successfully.
    - expect: Navigation response status for `/redirector` is 200.
    - expect: URL remains https://the-internet.herokuapp.com/redirector.

#### 1.2. Clicking "here" follows HTTP 302 to the Status Codes page

**File:** `e2e/redirector/redirector-click-follows-302.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/redirector and begin recording navigation responses.
    - expect: URL is https://the-internet.herokuapp.com/redirector and `#redirect` is visible.
  2. Click `#redirect` ('here') and wait for the final page to load.
    - expect: A navigation response for https://the-internet.herokuapp.com/redirect is observed with status 302 and Location header https://the-internet.herokuapp.com/status_codes.
    - expect: A navigation response for https://the-internet.herokuapp.com/status_codes is observed with status 200.
    - expect: Final URL is https://the-internet.herokuapp.com/status_codes.
    - expect: Heading 'Status Codes' is visible on the destination page.

#### 1.3. Raw redirect response contract (API-only guidance)

**File:** `e2e/redirector/redirector-raw-302-api.spec.ts`

**Steps:**
  1. API-only guidance: using Playwright's `request` fixture, issue GET https://the-internet.herokuapp.com/redirect with `maxRedirects: 0` (no browser UI involved).
    - expect: Response status is 302.
    - expect: Header `location` is https://the-internet.herokuapp.com/status_codes.
    - expect: Response body is empty and `content-length` is 0.
  2. API-only guidance: issue a second GET to the same URL with redirects followed.
    - expect: Final response status is 200.
    - expect: Final response URL is https://the-internet.herokuapp.com/status_codes.
    - expect: Response body contains the Status Codes page content.

#### 1.4. Direct browser navigation to /redirect lands on /status_codes

**File:** `e2e/redirector/redirector-direct-visit.spec.ts`

**Steps:**
  1. Navigate directly to https://the-internet.herokuapp.com/redirect in the browser and record navigation responses.
    - expect: A response for `/redirect` with status 302 and Location https://the-internet.herokuapp.com/status_codes is observed.
    - expect: A response for `/status_codes` with status 200 is observed.
    - expect: Final URL is https://the-internet.herokuapp.com/status_codes.
  2. Inspect the rendered page.
    - expect: Heading 'Status Codes' is visible.
    - expect: The page text describes HTTP status codes and lists 200, 301, 404, and 500.

#### 1.5. Browser Back and Forward after the redirect

**File:** `e2e/redirector/redirector-back-forward-history.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/redirector.
    - expect: Heading 'Redirection' is visible.
    - expect: Record `history.length` as N.
  2. Click `#redirect` and wait for the destination page.
    - expect: Final URL is https://the-internet.herokuapp.com/status_codes.
    - expect: Heading 'Status Codes' is visible.
    - expect: `history.length` is N+1 (the 302 does not add an extra history entry).
  3. Call `page.goBack()` and wait for load.
    - expect: URL returns to https://the-internet.herokuapp.com/redirector.
    - expect: Heading 'Redirection' is visible.
  4. Call `page.goForward()` and wait for load.
    - expect: URL returns to https://the-internet.herokuapp.com/status_codes.
    - expect: Heading 'Status Codes' is visible.

#### 1.6. Destination Status Codes page content and links

**File:** `e2e/redirector/redirector-status-codes-content.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/status_codes (fresh load).
    - expect: Navigation response status is 200.
    - expect: Page title is 'The Internet'.
    - expect: Heading 'Status Codes' is visible.
    - expect: Paragraph text explains HTTP status codes and includes the standard codes 200, 301, 404, and 500.
  2. Inspect the links inside `#content`.
    - expect: Exactly five links are present inside `#content`.
    - expect: The link 'here' has href `http://www.iana.org/assignments/http-status-codes/http-status-codes.xhtml`.
    - expect: Links '200', '301', '404', and '500' have hrefs 'status_codes/200', 'status_codes/301', 'status_codes/404', and 'status_codes/500' respectively.

#### 1.7. Status-code detail pages return their named HTTP status

**File:** `e2e/redirector/redirector-status-code-pages.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/status_codes/200.
    - expect: Response status is 200.
    - expect: Heading 'Status Codes' is visible and body contains 'This page returned a 200 status code.'
  2. Navigate to https://the-internet.herokuapp.com/status_codes/301.
    - expect: Response status is 301.
    - expect: Heading 'Status Codes' is visible and body contains 'This page returned a 301 status code.'
  3. Navigate to https://the-internet.herokuapp.com/status_codes/404.
    - expect: Response status is 404.
    - expect: The 404 page body renders with heading 'Status Codes' and 'This page returned a 404 status code.'
  4. Navigate to https://the-internet.herokuapp.com/status_codes/500.
    - expect: Response status is 500.
    - expect: The 500 page body renders with heading 'Status Codes' and 'This page returned a 500 status code.'
  5. On each detail page, verify the 'here' link back to the Status Codes page.
    - expect: Each detail page contains one content link, text 'here' with href '/status_codes' (resolving to https://the-internet.herokuapp.com/status_codes).
    - expect: The detail page text includes 'For a definition and common list of HTTP status codes, go here'.

#### 1.8. Reloading the destination does not re-trigger the redirect

**File:** `e2e/redirector/redirector-destination-reload.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/redirector and click `#redirect`.
    - expect: Final URL is https://the-internet.herokuapp.com/status_codes with heading 'Status Codes'.
  2. Start recording navigation requests, then reload the page.
    - expect: URL remains https://the-internet.herokuapp.com/status_codes.
    - expect: Heading 'Status Codes' is visible and the status code list (200, 301, 404, 500) still renders.
    - expect: No navigation request to `/redirect` occurs during reload.

#### 1.9. Unknown and trailing-slash redirect paths return 404

**File:** `e2e/redirector/redirector-invalid-paths.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/redirector/ (trailing slash).
    - expect: Response status is 404.
    - expect: URL stays https://the-internet.herokuapp.com/redirector/.
  2. Navigate to https://the-internet.herokuapp.com/redirect/ (trailing slash).
    - expect: Response status is 404.
    - expect: URL stays https://the-internet.herokuapp.com/redirect/.
  3. Navigate back to https://the-internet.herokuapp.com/redirector (exact path).
    - expect: Response status is 200 and heading 'Redirection' is visible, confirming only exact paths work.
