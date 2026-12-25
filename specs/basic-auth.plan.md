# Basic Auth Test Plan

## Application Overview

Test the Basic Auth page at https://the-internet.herokuapp.com/basic_auth, which is protected by HTTP Basic Authentication. The server challenges unauthenticated requests with HTTP 401, `WWW-Authenticate: Basic realm="Restricted Area"`, `content-type: text/html;charset=utf-8`, `content-length: 15`, and the plain-text body `Not authorized` (with a trailing newline). The valid credentials are username `admin` and password `admin`; matching is exact (case- and whitespace-sensitive). With valid credentials the page returns HTTP 200 (`content-type: text/html;charset=utf-8`) titled 'The Internet' with heading level 3 'Basic Auth', the paragraph 'Congratulations! You must have the proper credentials.', header links 'Skip to content' (href '#content') and 'The Internet: home' (href '/', aria-label 'The Internet: home'), and footer links 'Elemental Selenium' (https://elementalselenium.com/) and 'Sauce Labs' (https://saucelabs.com/), both with target='_blank'. Authentication is stateless per request and no authentication cookie is set. The URLs /basic_auth?foo=bar and /basic_auth/ require the same authentication and render the same page. Wrong, empty, case-mismatched, and trailing-space credentials return 401 with the body 'Not authorized'; a non-Basic Authorization scheme (e.g. Bearer) or a malformed Basic header also returns 401. Credentials embedded in the URL (https://admin:admin@the-internet.herokuapp.com/basic_auth) authenticate in Chromium and page.url() retains the userinfo. This is HTTP Basic auth (WWW-Authenticate: Basic) and is separate from the Digest Auth feature at /digest_auth.

Playwright notes: browser contexts perform the Basic handshake automatically when configured with `httpCredentials` (`browser.newContext({ httpCredentials: { username, password } })` or `test.use({ httpCredentials })`). The native browser authentication prompt cannot be scripted; without credentials or with wrong credentials `page.goto` resolves with a 401 response whose body is 'Not authorized' (some browser tooling surfaces `net::ERR_INVALID_AUTH_CREDENTIALS` while the prompt is cancelled). The Authorization header is handled by the browser network stack and is not exposed on page request events. A Playwright APIRequestContext sends no Basic handshake on its own, but an explicit `Authorization: Basic <base64>` header works and returns 200, which makes API requests suitable for raw challenge checks. `context.setHTTPCredentials()` can add or correct credentials after a 401; after a successful authentication Chromium caches credentials per origin in the context, so later navigating with wrong or cleared credentials still returns 200 (documented Playwright behavior). Each browser context is isolated, so a fresh context without credentials is unauthenticated. Responses also set an unrelated `rack.session` cookie and third-party optimizely requests may fail; neither is related to authentication. Every scenario starts in a fresh browser context with the credentials stated in that scenario.

## Test Scenarios

### 1. Unauthenticated Access and Challenge Handling

**Seed:** `e2e/seed.spec.ts`

#### 1.1. Direct navigation without credentials returns 401 and shows no protected content

**File:** `e2e/basic-auth/unauthenticated-401.spec.ts`

**Steps:**
  1. In a fresh browser context with no httpCredentials, navigate to https://the-internet.herokuapp.com/basic_auth and capture the navigation response.
    - expect: The navigation response status is 401.
    - expect: The page URL remains https://the-internet.herokuapp.com/basic_auth and the page title is empty.
    - expect: The page body text is 'Not authorized'.
    - expect: Heading 'Basic Auth' and the text 'Congratulations! You must have the proper credentials.' are not present.
  2. Reload the page and capture the reload response.
    - expect: The reload response status is 401.
    - expect: The page body text is still 'Not authorized' and no protected content is rendered.

#### 1.2. Unauthenticated request receives a Basic authentication challenge

**File:** `e2e/basic-auth/challenge-header.spec.ts`

**Steps:**
  1. Using a Playwright API request context with no credentials, send a GET request to https://the-internet.herokuapp.com/basic_auth.
    - expect: Response status is 401.
    - expect: The www-authenticate response header is exactly 'Basic realm="Restricted Area"'.
    - expect: The content-type header is 'text/html;charset=utf-8' and content-length is '15'.
    - expect: The response body text is 'Not authorized' (a trailing newline may be present).
  2. Send a second unauthenticated GET request to the same URL and inspect the response.
    - expect: Response status is 401.
    - expect: The www-authenticate header again equals 'Basic realm="Restricted Area"', showing no authentication state is carried between requests.

#### 1.3. Wrong, empty, and case-mismatched credentials are rejected

**File:** `e2e/basic-auth/invalid-credentials.spec.ts`

**Steps:**
  1. In a fresh browser context with httpCredentials username 'admin' and password 'wrong', navigate to https://the-internet.herokuapp.com/basic_auth and capture the navigation response.
    - expect: The navigation response status is 401.
    - expect: The page body text is 'Not authorized' and the page title is empty.
    - expect: Heading 'Basic Auth' and the congratulations text are not present.
  2. In separate fresh browser contexts, navigate to https://the-internet.herokuapp.com/basic_auth with credentials 'wrong'/'admin', ''/'', 'admin'/'' (empty password), 'Admin'/'admin', 'admin'/'Admin', 'admin '/'admin' (trailing space), and 'admin'/'admin ' (trailing space).
    - expect: Every configuration returns a navigation response with status 401.
    - expect: In every case the page body text is 'Not authorized' and heading 'Basic Auth' is never rendered.
  3. In a fresh browser context with credentials 'admin'/'wrong', navigate to https://the-internet.herokuapp.com/basic_auth/ (trailing slash) and capture the navigation response.
    - expect: The navigation response status is 401, showing the trailing-slash path is equally protected.
    - expect: Heading 'Basic Auth' is not present.

#### 1.4. Non-Basic and malformed Authorization headers are rejected

**File:** `e2e/basic-auth/authorization-header-variants.spec.ts`

**Steps:**
  1. Using a Playwright API request context, send a GET request to https://the-internet.herokuapp.com/basic_auth with header Authorization: Bearer YWRtaW46YWRtaW4=.
    - expect: Response status is 401.
    - expect: The www-authenticate header equals 'Basic realm="Restricted Area"'.
    - expect: The response body text is 'Not authorized'.
  2. Send a GET request to the same URL with header Authorization: Basic !!!notbase64 (a malformed Basic header).
    - expect: Response status is 401.
    - expect: The response body text is 'Not authorized'.
  3. Send a GET request to the same URL with header Authorization: Basic YWRtaW46YWRtaW4= (base64 of 'admin:admin') and another with Authorization: Basic YWRtaW46d3Jvbmc= (base64 of 'admin:wrong').
    - expect: The request with 'admin:admin' returns status 200 and the response body contains the 'Basic Auth' heading and the congratulations text.
    - expect: The request with 'admin:wrong' returns status 401 with the body 'Not authorized'.

### 2. Authenticated Access and Page Content

**Seed:** `e2e/seed.spec.ts`

#### 2.1. Valid Basic credentials open the success page

**File:** `e2e/basic-auth/authenticated-success.spec.ts`

**Steps:**
  1. In a fresh browser context with httpCredentials username 'admin' and password 'admin', navigate to https://the-internet.herokuapp.com/basic_auth and capture the navigation response.
    - expect: The navigation response status is 200 and its content-type header is 'text/html;charset=utf-8'.
    - expect: The page URL is https://the-internet.herokuapp.com/basic_auth and the page title is 'The Internet'.
    - expect: Heading level 3 'Basic Auth' is visible.
    - expect: The paragraph 'Congratulations! You must have the proper credentials.' is visible inside #content.
    - expect: The footer text 'Powered by Elemental Selenium and Sauce Labs' is visible.

#### 2.2. Success page content and links

**File:** `e2e/basic-auth/success-page-content.spec.ts`

**Steps:**
  1. In a fresh browser context with valid httpCredentials (admin/admin), navigate to https://the-internet.herokuapp.com/basic_auth.
    - expect: The navigation response status is 200 and heading level 3 'Basic Auth' is visible.
  2. Inspect the header links and the #content region.
    - expect: Link 'Skip to content' is present with href '#content'.
    - expect: Link 'The Internet: home' has href '/' and aria-label 'The Internet: home'.
    - expect: Heading 'Basic Auth' is the only heading inside #content and the only paragraph inside #content has the exact text 'Congratulations! You must have the proper credentials.'.
  3. Inspect the footer (#page-footer).
    - expect: Link 'Elemental Selenium' has href 'https://elementalselenium.com/' and opens in a new tab (target='_blank').
    - expect: Link 'Sauce Labs' has href 'https://saucelabs.com/' and opens in a new tab (target='_blank').
    - expect: The footer text contains 'Powered by Elemental Selenium and Sauce Labs'.

#### 2.3. Reload and navigation preserve authenticated access

**File:** `e2e/basic-auth/reload-and-navigation.spec.ts`

**Steps:**
  1. In a fresh browser context with valid httpCredentials (admin/admin), navigate to https://the-internet.herokuapp.com/basic_auth and then reload the page, capturing the reload response.
    - expect: The reload response status is 200.
    - expect: The page URL remains https://the-internet.herokuapp.com/basic_auth and the page title is 'The Internet'.
    - expect: Heading 'Basic Auth' and the congratulations text remain visible.
  2. Click the 'The Internet: home' link.
    - expect: The page URL is https://the-internet.herokuapp.com/.
    - expect: Heading level 1 'Welcome to the-internet' is visible and the page title is 'The Internet'.
  3. Go back in browser history (page.goBack()) and capture the response.
    - expect: The response status is 200 and the page URL is https://the-internet.herokuapp.com/basic_auth.
    - expect: Heading 'Basic Auth' and the congratulations text are visible.
  4. Go forward in browser history (page.goForward()).
    - expect: The page URL is https://the-internet.herokuapp.com/ and heading 'Welcome to the-internet' is visible.
  5. Navigate directly to https://the-internet.herokuapp.com/basic_auth again and capture the response.
    - expect: The navigation response status is 200.
    - expect: Heading 'Basic Auth' and the congratulations text are visible.

#### 2.4. Path variants and URL-embedded credentials render the protected page

**File:** `e2e/basic-auth/url-variants.spec.ts`

**Steps:**
  1. In a fresh browser context with valid httpCredentials (admin/admin), navigate to https://the-internet.herokuapp.com/basic_auth?foo=bar and capture the navigation response.
    - expect: The navigation response status is 200 and the page title is 'The Internet'.
    - expect: Heading 'Basic Auth' and the congratulations text are visible.
  2. Navigate to https://the-internet.herokuapp.com/basic_auth/ (trailing slash) and capture the navigation response.
    - expect: The navigation response status is 200 and the page URL ends with '/basic_auth/'.
    - expect: Heading 'Basic Auth' and the congratulations text are visible.
  3. In a new fresh browser context with no httpCredentials, navigate to https://admin:admin@the-internet.herokuapp.com/basic_auth and capture the navigation response.
    - expect: The navigation response status is 200.
    - expect: page.url() still contains the 'admin:admin@' userinfo and the path '/basic_auth'.
    - expect: Heading 'Basic Auth' and the congratulations text are visible.

### 3. Credential Lifecycle, Caching, and Context Isolation

**Seed:** `e2e/seed.spec.ts`

#### 3.1. Supplying or correcting credentials after a failed attempt unlocks the page

**File:** `e2e/basic-auth/credentials-after-failure.spec.ts`

**Steps:**
  1. In a fresh browser context with no httpCredentials, navigate to https://the-internet.herokuapp.com/basic_auth and capture the navigation response.
    - expect: The navigation response status is 401 and the page body text is 'Not authorized'.
    - expect: Heading 'Basic Auth' is not present.
  2. Call context.setHTTPCredentials({ username: 'admin', password: 'admin' }), navigate to https://the-internet.herokuapp.com/basic_auth again, and capture the navigation response.
    - expect: The navigation response status is 200.
    - expect: The page URL is https://the-internet.herokuapp.com/basic_auth and heading 'Basic Auth' with the congratulations text are visible.
  3. In a new fresh browser context with httpCredentials 'admin'/'wrong', navigate to https://the-internet.herokuapp.com/basic_auth (expect status 401). Then call context.setHTTPCredentials({ username: 'admin', password: 'admin' }), navigate again, and reload the page.
    - expect: The navigation after correcting credentials returns status 200 with heading 'Basic Auth' and the congratulations text visible.
    - expect: The reload also returns status 200 with the same content.

#### 3.2. Successful credentials are cached per origin and isolated per context

**File:** `e2e/basic-auth/credential-caching-and-isolation.spec.ts`

**Steps:**
  1. In a fresh browser context with valid httpCredentials (admin/admin), navigate to https://the-internet.herokuapp.com/basic_auth.
    - expect: The navigation response status is 200 and heading 'Basic Auth' is visible.
  2. Call context.setHTTPCredentials({ username: 'admin', password: 'wrong' }), navigate to https://the-internet.herokuapp.com/basic_auth and capture the response; then call context.setHTTPCredentials(null), navigate again and capture the response.
    - expect: Both navigations still return status 200 with heading 'Basic Auth' and the congratulations text visible (Chromium has cached the successful Basic credentials for this origin in the context).
  3. Open a second page in the same browser context and navigate to https://the-internet.herokuapp.com/basic_auth.
    - expect: The navigation response status is 200.
    - expect: Heading 'Basic Auth' and the congratulations text are visible on the second page.
  4. In a new fresh browser context with no httpCredentials, navigate to https://the-internet.herokuapp.com/basic_auth and capture the navigation response.
    - expect: The navigation response status is 401 and the page body text is 'Not authorized'.
    - expect: Heading 'Basic Auth' is not present (authentication does not leak to a new context).
