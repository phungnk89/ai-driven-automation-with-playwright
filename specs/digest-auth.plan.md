# Digest Auth Test Plan

## Application Overview

Test the Digest Auth page at https://the-internet.herokuapp.com/digest_auth, which is protected by HTTP Digest Authentication. The server challenges unauthenticated requests with HTTP 401, `WWW-Authenticate: Digest realm="Protected Area", nonce="...", opaque="...", qop="auth"`, `content-type: text/plain`, and an empty body. The valid credentials are username `admin` and password `admin`; matching is exact (case- and whitespace-sensitive), authentication is stateless per request, and neither the 401 nor the 200 response sets an authentication cookie. With valid credentials the page returns HTTP 200 (`content-type: text/html;charset=utf-8`) titled "The Internet" with heading level 3 "Digest Auth", paragraph "Congratulations! You must have the proper credentials.", header links "Skip to content" (href "#content") and "The Internet: home" (href "/"), and footer links "Elemental Selenium" (https://elementalselenium.com/) and "Sauce Labs" (https://saucelabs.com/). The URLs /digest_auth?foo=bar and /digest_auth/ require the same authentication and render the same page. Wrong or empty credentials return 401 with an empty body; a non-Digest (Basic/Bearer) or malformed Authorization header returns 400 with an empty body.

Playwright notes: browser contexts perform the Digest handshake automatically when configured with `httpCredentials` (`browser.newContext({ httpCredentials: { username, password } })` or `test.use({ httpCredentials })`). The native browser authentication prompt cannot be scripted; without credentials `page.goto` resolves with a 401 response (some browser tooling surfaces `net::ERR_INVALID_AUTH_CREDENTIALS`) and an empty body. The Authorization header is handled by the browser network stack and is not exposed on page request events. A Playwright APIRequestContext does not perform the Digest handshake, so use it only for raw unauthenticated/challenge-header checks. `context.setHTTPCredentials()` can add or correct credentials after a 401; after a successful authentication Chromium caches credentials per origin, so later changing or clearing them in the same context does not revoke access (documented Playwright behavior). Each browser context is isolated, so a fresh context without credentials is unauthenticated. Third-party analytics requests (optimizely) may fail and are unrelated to this feature. Every scenario starts in a fresh browser context with the credentials stated in that scenario.

## Test Scenarios

### 1. Unauthenticated Access and Challenge Handling

**Seed:** `e2e/seed.spec.ts`

#### 1.1. Direct navigation without credentials returns 401 and shows no protected content

**File:** `e2e/digest-auth/unauthenticated-401.spec.ts`

**Steps:**
  1. In a fresh browser context with no httpCredentials configured, navigate to https://the-internet.herokuapp.com/digest_auth and capture the navigation response.
    - expect: The navigation response status is 401.
    - expect: The page URL remains https://the-internet.herokuapp.com/digest_auth.
    - expect: The page title is empty and the page body is empty.
    - expect: Heading 'Digest Auth' is not present and the text 'Congratulations! You must have the proper credentials.' is not present.

#### 1.2. Unauthenticated request receives a Digest authentication challenge

**File:** `e2e/digest-auth/challenge-header.spec.ts`

**Steps:**
  1. Send an unauthenticated GET request to https://the-internet.herokuapp.com/digest_auth using a Playwright API request context with no credentials.
    - expect: Response status is 401.
    - expect: The www-authenticate response header starts with 'Digest' and includes realm="Protected Area", qop="auth", a non-empty nonce attribute, and an opaque attribute.
    - expect: The content-type response header is text/plain and the response body is empty (0 bytes).
  2. Send a second unauthenticated GET request to the same URL and inspect its response.
    - expect: Response status is 401.
    - expect: The www-authenticate header again contains a Digest challenge for realm="Protected Area" with a non-empty nonce.

#### 1.3. Wrong password is rejected

**File:** `e2e/digest-auth/wrong-password.spec.ts`

**Steps:**
  1. In a fresh browser context with httpCredentials username 'admin' and password 'wrong', navigate to https://the-internet.herokuapp.com/digest_auth and capture the navigation response.
    - expect: The navigation response status is 401.
    - expect: The page URL remains https://the-internet.herokuapp.com/digest_auth.
    - expect: The page title is empty and the page body is empty.
    - expect: Heading 'Digest Auth' is not present and the congratulations text is not present.

#### 1.4. Wrong username is rejected

**File:** `e2e/digest-auth/wrong-username.spec.ts`

**Steps:**
  1. In a fresh browser context with httpCredentials username 'wrong' and password 'admin', navigate to https://the-internet.herokuapp.com/digest_auth and capture the navigation response.
    - expect: The navigation response status is 401.
    - expect: The page URL remains https://the-internet.herokuapp.com/digest_auth.
    - expect: The page title is empty and the page body is empty.
    - expect: Heading 'Digest Auth' is not present and the congratulations text is not present.

#### 1.5. Empty credentials are rejected

**File:** `e2e/digest-auth/empty-credentials.spec.ts`

**Steps:**
  1. In a fresh browser context with httpCredentials username '' and password '', navigate to https://the-internet.herokuapp.com/digest_auth and capture the navigation response.
    - expect: The navigation response status is 401.
    - expect: Heading 'Digest Auth' is not present, the congratulations text is not present, and the page body is empty.
  2. In a new fresh browser context with httpCredentials username 'admin' and password '', navigate to https://the-internet.herokuapp.com/digest_auth and capture the navigation response.
    - expect: The navigation response status is 401.
    - expect: Heading 'Digest Auth' is not present, the congratulations text is not present, and the page body is empty.

#### 1.6. Credentials must match exactly (case-sensitive and whitespace-sensitive)

**File:** `e2e/digest-auth/credential-exact-match.spec.ts`

**Steps:**
  1. In a fresh browser context with httpCredentials username 'Admin' and password 'admin', navigate to https://the-internet.herokuapp.com/digest_auth and capture the navigation response.
    - expect: The navigation response status is 401.
    - expect: Heading 'Digest Auth' and the congratulations text are not present; the page body is empty.
  2. In a new fresh browser context with httpCredentials username 'admin' and password 'Admin', navigate to https://the-internet.herokuapp.com/digest_auth and capture the navigation response.
    - expect: The navigation response status is 401.
    - expect: Heading 'Digest Auth' and the congratulations text are not present; the page body is empty.
  3. In a new fresh browser context with httpCredentials username 'admin ' (trailing space) and password 'admin', navigate to https://the-internet.herokuapp.com/digest_auth and capture the navigation response.
    - expect: The navigation response status is 401.
    - expect: Heading 'Digest Auth' and the congratulations text are not present; the page body is empty.
  4. In a new fresh browser context with httpCredentials username 'admin' and password 'admin ' (trailing space), navigate to https://the-internet.herokuapp.com/digest_auth and capture the navigation response.
    - expect: The navigation response status is 401.
    - expect: Heading 'Digest Auth' and the congratulations text are not present; the page body is empty.

#### 1.7. Credentials scoped to another origin are not sent

**File:** `e2e/digest-auth/origin-scoped-credentials.spec.ts`

**Steps:**
  1. In a fresh browser context with httpCredentials array [{ username: 'admin', password: 'admin', origin: 'https://example.com' }], navigate to https://the-internet.herokuapp.com/digest_auth and capture the navigation response.
    - expect: The navigation response status is 401.
    - expect: Heading 'Digest Auth' and the congratulations text are not present; the page body is empty.
  2. In a new fresh browser context with httpCredentials array [{ username: 'admin', password: 'admin', origin: 'https://the-internet.herokuapp.com' }], navigate to https://the-internet.herokuapp.com/digest_auth and capture the navigation response.
    - expect: The navigation response status is 200.
    - expect: The page URL is https://the-internet.herokuapp.com/digest_auth.
    - expect: Heading 'Digest Auth' and the congratulations text are visible.

#### 1.8. Non-Digest and malformed Authorization headers are rejected

**File:** `e2e/digest-auth/non-digest-authorization-header.spec.ts`

**Steps:**
  1. Using a Playwright API request context, send a GET request to https://the-internet.herokuapp.com/digest_auth with header Authorization: Basic <base64 of 'admin:admin'>.
    - expect: Response status is 400.
    - expect: The content-type header is text/plain and the response body is empty (0 bytes).
    - expect: No www-authenticate Digest challenge is returned.
  2. Send a GET request to the same URL with header Authorization: Bearer admin.
    - expect: Response status is 400.
    - expect: The content-type header is text/plain and the response body is empty (0 bytes).
  3. Send a GET request to the same URL with header Authorization: Digest username="admin", realm="Protected Area", nonce="abc", uri="/digest_auth", response="0000".
    - expect: Response status is 400.
    - expect: The content-type header is text/plain and the response body is empty (0 bytes).

### 2. Authenticated Access and Page Content

**Seed:** `e2e/seed.spec.ts`

#### 2.1. Valid digest credentials open the success page

**File:** `e2e/digest-auth/authenticated-success.spec.ts`

**Steps:**
  1. In a fresh browser context with httpCredentials username 'admin' and password 'admin', navigate to https://the-internet.herokuapp.com/digest_auth and capture the navigation response.
    - expect: The navigation response status is 200 and its content-type header is text/html;charset=utf-8.
    - expect: The page URL is https://the-internet.herokuapp.com/digest_auth and the page title is 'The Internet'.
    - expect: Heading level 3 'Digest Auth' is visible.
    - expect: The paragraph 'Congratulations! You must have the proper credentials.' is visible inside #content.
    - expect: The footer text 'Powered by Elemental Selenium and Sauce Labs' is visible.

#### 2.2. Success page content and links

**File:** `e2e/digest-auth/success-page-content.spec.ts`

**Steps:**
  1. In a fresh browser context with valid httpCredentials (admin/admin), navigate to https://the-internet.herokuapp.com/digest_auth.
    - expect: The navigation response status is 200.
    - expect: Heading level 3 'Digest Auth' is visible.
  2. Inspect the header and main content area (#content).
    - expect: Link 'Skip to content' is present with href '#content'.
    - expect: Link 'The Internet: home' is visible with href '/'.
    - expect: Heading 'Digest Auth' is the only heading inside #content, and the only paragraph inside #content has the exact text 'Congratulations! You must have the proper credentials.'
  3. Inspect the footer (#page-footer).
    - expect: Link 'Elemental Selenium' is visible with href 'https://elementalselenium.com/'.
    - expect: Link 'Sauce Labs' is visible with href 'https://saucelabs.com/'.

#### 2.3. Reload keeps authenticated access

**File:** `e2e/digest-auth/reload-authenticated.spec.ts`

**Steps:**
  1. In a fresh browser context with valid httpCredentials (admin/admin), navigate to https://the-internet.herokuapp.com/digest_auth.
    - expect: The navigation response status is 200.
    - expect: Heading 'Digest Auth' and the congratulations text are visible.
  2. Reload the page and capture the reload response.
    - expect: The reload response status is 200.
    - expect: The page URL remains https://the-internet.herokuapp.com/digest_auth.
    - expect: The page title is 'The Internet'; heading 'Digest Auth' and the congratulations text remain visible.

#### 2.4. Navigate away to the home page and return with credentials

**File:** `e2e/digest-auth/navigate-away-and-return.spec.ts`

**Steps:**
  1. In a fresh browser context with valid httpCredentials (admin/admin), navigate to https://the-internet.herokuapp.com/digest_auth.
    - expect: The navigation response status is 200.
    - expect: Heading 'Digest Auth' is visible.
  2. Navigate to https://the-internet.herokuapp.com/ and capture the navigation response.
    - expect: The navigation response status is 200.
    - expect: The page URL is https://the-internet.herokuapp.com/.
    - expect: Heading 'Welcome to the-internet' is visible and the page title is 'The Internet'.
  3. Navigate back to https://the-internet.herokuapp.com/digest_auth and capture the navigation response.
    - expect: The navigation response status is 200.
    - expect: The page URL is https://the-internet.herokuapp.com/digest_auth.
    - expect: Heading 'Digest Auth' and the congratulations text are visible.

#### 2.5. Browser history back and forward preserve authentication

**File:** `e2e/digest-auth/history-navigation.spec.ts`

**Steps:**
  1. In a fresh browser context with valid httpCredentials (admin/admin), navigate to https://the-internet.herokuapp.com/digest_auth.
    - expect: The navigation response status is 200.
    - expect: Heading 'Digest Auth' is visible.
  2. Click the 'The Internet: home' link.
    - expect: The page URL is https://the-internet.herokuapp.com/.
    - expect: Heading 'Welcome to the-internet' is visible.
  3. Go back in browser history (page.goBack()) and capture the response.
    - expect: The response status is 200.
    - expect: The page URL is https://the-internet.herokuapp.com/digest_auth.
    - expect: Heading 'Digest Auth' and the congratulations text are visible.
  4. Go forward in browser history (page.goForward()) and capture the response.
    - expect: The response status is 200.
    - expect: The page URL is https://the-internet.herokuapp.com/.
    - expect: Heading 'Welcome to the-internet' is visible.

#### 2.6. Second page in the same authenticated context is authenticated

**File:** `e2e/digest-auth/second-page-same-context.spec.ts`

**Steps:**
  1. In a fresh browser context with valid httpCredentials (admin/admin), open a first page and navigate to https://the-internet.herokuapp.com/digest_auth.
    - expect: The navigation response status is 200.
    - expect: Heading 'Digest Auth' is visible.
  2. Open a second page in the same browser context and navigate to https://the-internet.herokuapp.com/digest_auth.
    - expect: The navigation response status is 200.
    - expect: The page URL is https://the-internet.herokuapp.com/digest_auth and the page title is 'The Internet'.
    - expect: Heading 'Digest Auth' and the congratulations text are visible.
  3. Reload the second page and capture the reload response.
    - expect: The reload response status is 200.
    - expect: Heading 'Digest Auth' and the congratulations text remain visible.

#### 2.7. Query string and trailing slash variants render the same protected page

**File:** `e2e/digest-auth/url-variants.spec.ts`

**Steps:**
  1. In a fresh browser context with valid httpCredentials (admin/admin), navigate to https://the-internet.herokuapp.com/digest_auth?foo=bar and capture the navigation response.
    - expect: The navigation response status is 200.
    - expect: The page title is 'The Internet'.
    - expect: Heading 'Digest Auth' and the congratulations text are visible.
  2. Navigate to https://the-internet.herokuapp.com/digest_auth/ (trailing slash) and capture the navigation response.
    - expect: The navigation response status is 200.
    - expect: The page URL ends with '/digest_auth/'.
    - expect: Heading 'Digest Auth' and the congratulations text are visible.
  3. Navigate to https://the-internet.herokuapp.com/digest_auth and capture the navigation response.
    - expect: The navigation response status is 200.
    - expect: The page URL is https://the-internet.herokuapp.com/digest_auth.
    - expect: Heading 'Digest Auth' and the congratulations text are visible.

### 3. Credential Lifecycle, Caching, and Isolation

**Seed:** `e2e/seed.spec.ts`

#### 3.1. Supplying valid credentials after an unauthenticated attempt unlocks the page

**File:** `e2e/digest-auth/credentials-after-unauth.spec.ts`

**Steps:**
  1. In a fresh browser context with no httpCredentials, navigate to https://the-internet.herokuapp.com/digest_auth and capture the navigation response.
    - expect: The navigation response status is 401.
    - expect: Heading 'Digest Auth' is not present and the page body is empty.
  2. Call context.setHTTPCredentials({ username: 'admin', password: 'admin' }), navigate to https://the-internet.herokuapp.com/digest_auth again, and capture the navigation response.
    - expect: The navigation response status is 200.
    - expect: The page URL is https://the-internet.herokuapp.com/digest_auth.
    - expect: Heading 'Digest Auth' and the congratulations text are visible.

#### 3.2. Correcting wrong credentials in the same context unlocks the page

**File:** `e2e/digest-auth/credentials-after-wrong.spec.ts`

**Steps:**
  1. In a fresh browser context with httpCredentials username 'admin' and password 'wrong', navigate to https://the-internet.herokuapp.com/digest_auth and capture the navigation response.
    - expect: The navigation response status is 401.
    - expect: Heading 'Digest Auth' is not present.
  2. Call context.setHTTPCredentials({ username: 'admin', password: 'admin' }), navigate to https://the-internet.herokuapp.com/digest_auth again, and capture the navigation response.
    - expect: The navigation response status is 200.
    - expect: Heading 'Digest Auth' and the congratulations text are visible.
  3. Reload the page and capture the reload response.
    - expect: The reload response status is 200.
    - expect: Heading 'Digest Auth' and the congratulations text remain visible.

#### 3.3. Successful digest credentials are cached per origin in the browser context

**File:** `e2e/digest-auth/credential-caching.spec.ts`

**Steps:**
  1. In a fresh browser context with valid httpCredentials (admin/admin), navigate to https://the-internet.herokuapp.com/digest_auth.
    - expect: The navigation response status is 200.
    - expect: Heading 'Digest Auth' and the congratulations text are visible.
  2. Call context.setHTTPCredentials(null), then navigate to https://the-internet.herokuapp.com/digest_auth again and capture the response.
    - expect: The navigation response status is 200.
    - expect: Heading 'Digest Auth' and the congratulations text remain visible (the browser context has cached the successful credentials for this origin).
  3. In a new fresh browser context with valid httpCredentials (admin/admin), navigate to https://the-internet.herokuapp.com/digest_auth; then call context.setHTTPCredentials({ username: 'admin', password: 'wrong' }) and navigate to https://the-internet.herokuapp.com/digest_auth again.
    - expect: The first navigation returns 200 with heading 'Digest Auth' and the congratulations text visible.
    - expect: The navigation after changing credentials still returns 200 with heading 'Digest Auth' and the congratulations text visible (changing credentials after a successful authentication has no effect for the already authenticated origin in this context).

#### 3.4. Authentication does not leak to a new browser context

**File:** `e2e/digest-auth/context-isolation.spec.ts`

**Steps:**
  1. In a fresh browser context A with valid httpCredentials (admin/admin), navigate to https://the-internet.herokuapp.com/digest_auth.
    - expect: The navigation response status is 200.
    - expect: Heading 'Digest Auth' is visible.
  2. Create a new fresh browser context B with no httpCredentials and navigate to https://the-internet.herokuapp.com/digest_auth; capture the navigation response.
    - expect: The navigation response status is 401.
    - expect: The page URL is https://the-internet.herokuapp.com/digest_auth; the page title is empty and the page body is empty.
    - expect: Heading 'Digest Auth' and the congratulations text are not present.
  3. In context B, call context.setHTTPCredentials({ username: 'admin', password: 'admin' }) and navigate to https://the-internet.herokuapp.com/digest_auth.
    - expect: The navigation response status is 200.
    - expect: Heading 'Digest Auth' and the congratulations text are visible.

#### 3.5. Repeated reloads remain authenticated

**File:** `e2e/digest-auth/repeated-reloads.spec.ts`

**Steps:**
  1. In a fresh browser context with valid httpCredentials (admin/admin), navigate to https://the-internet.herokuapp.com/digest_auth and record the body text.
    - expect: The navigation response status is 200.
    - expect: Heading 'Digest Auth' and the congratulations text are visible.
  2. Reload the page three times in sequence, capturing each reload response.
    - expect: Each of the three reload responses has status 200.
    - expect: After each reload, heading 'Digest Auth' and the congratulations text are visible.
    - expect: After each reload, the page URL is https://the-internet.herokuapp.com/digest_auth and the page title is 'The Internet'.
    - expect: The recorded body text is identical on every load.

#### 3.6. Two authenticated contexts load the page concurrently

**File:** `e2e/digest-auth/concurrent-contexts.spec.ts`

**Steps:**
  1. Create two fresh browser contexts, each with valid httpCredentials (admin/admin), and open one page in each context.
    - expect: Both contexts and pages are created without errors.
  2. Navigate both pages to https://the-internet.herokuapp.com/digest_auth concurrently and capture both responses.
    - expect: Both navigation responses have status 200.
    - expect: Both pages show heading 'Digest Auth' and the congratulations text.
    - expect: Both page URLs are https://the-internet.herokuapp.com/digest_auth and both page titles are 'The Internet'.
  3. Reload both pages concurrently and capture both responses.
    - expect: Both reload responses have status 200.
    - expect: Both pages keep heading 'Digest Auth' and the congratulations text visible.
