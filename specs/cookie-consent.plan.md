# Cookie Consent Test Plan

## Application Overview

Test the Cookie Consent page at https://the-internet.herokuapp.com/cookie_consent. The page title is 'The Internet' and #content contains a `.example` block with heading level 3 'Cookie Consent', a paragraph reading 'A cookie banner covers the bottom of the page until you make a choice. The choice is saved in the cookie_consent cookie (all or necessary), and the server leaves the banner out once it's set.' (with inline code for cookie_consent, all, necessary), a status paragraph `<p id="consent-status">` whose server-rendered text depends on the consent state, and a paragraph with link 'Forget my choice' (`#reset-consent`, href '/cookie_consent/reset'). The footer text 'Powered by Elemental Selenium and Sauce Labs' and header links 'Skip to content' (#content) and 'The Internet: home' (/) are also present.

Consent UI and server rendering: when the `cookie_consent` cookie is missing, empty, or anything other than the exact lowercase values `all` or `necessary` (for example 'bogus', 'ALL', 'all '), the server renders #consent-status as 'Analytics cookies: not decided yet' and includes a bottom-fixed cookie banner `<div id="cookie-banner" role="dialog" aria-labelledby="cookie-banner-title" aria-modal="false">` (position fixed, left/right/bottom 1em, z-index 200, dark background). The banner's accessible name is the full title text 'We use cookies. Necessary cookies make the site work. Analytics cookies help us improve it.' (`<p id="cookie-banner-title"><strong>We use cookies.</strong> ...`). Inside are three visible buttons 'Accept all' (`#accept-all`), 'Only necessary' (`#reject-all`), 'Customize' (`#customize`, aria-controls='cookie-settings', aria-expanded='false') and a hidden settings block `<div id="cookie-settings" hidden>` (CSS `[hidden] { display: none }`) containing checkbox #necessary-cookies (checked and disabled, label 'Necessary (always on)'), checkbox #analytics-cookies (unchecked, label 'Analytics'), and button #save-settings 'Save my choice'. With a valid cookie the server omits #cookie-banner from the DOM entirely: `cookie_consent=all` renders #consent-status 'Analytics cookies: allowed' and `cookie_consent=necessary` renders 'Analytics cookies: blocked'. An invalid cookie value is left untouched in the browser but treated as undecided.

Live client behavior: inline JavaScript `save(value)` executes `document.cookie = 'cookie_consent=' + value + '; path=/; max-age=31536000; SameSite=Lax'` and then `location.reload()`. Clicking 'Accept all' calls save('all'); 'Only necessary' calls save('necessary'); 'Customize' only toggles the `hidden` attribute of #cookie-settings and sets its own aria-expanded to 'true'/'false' (it does not set a cookie); 'Save my choice' calls save(#analytics-cookies.checked ? 'all' : 'necessary'). After the saved choice reloads the page, the banner is gone from the DOM (not just hidden), the status text changes, and the document.cookie value is exactly `cookie_consent=all` or `cookie_consent=necessary` with domain the-internet.herokuapp.com, path '/', SameSite=Lax, httpOnly false, secure false, and an expiry about one year out (max-age 31536000). The 'Forget my choice' link requests /cookie_consent/reset, which responds HTTP 302 with Location https://the-internet.herokuapp.com/cookie_consent and `Set-Cookie: cookie_consent=; path=/; max-age=0; expires=Thu, 01 Jan 1970 00:00:00 GMT`, so the browser lands back on /cookie_consent with no consent cookie, the banner restored, and #consent-status 'Analytics cookies: not decided yet'. No flash message is shown. Nothing on this page uses window.alert/confirm (no dialog events), and consent state uses only the cookie_consent cookie (no localStorage/sessionStorage writes; localStorage and sessionStorage stay empty).

Playwright notes: each test gets a fresh browser context with no cookies, so the banner is present by default and every scenario is independent; to seed or clear state use `context.addCookies([{ name: 'cookie_consent', value, url: 'https://the-internet.herokuapp.com' }])`, `context.clearCookies()`, or visit /cookie_consent/reset. Because the server renders the banner, any cookie change made through the context API requires a navigation or reload to take effect. Every button action calls `location.reload()`, so await the reload with `Promise.all([page.waitForNavigation(), locator.click()])` or `waitForLoadState()`. Assert cookie attributes with `context.cookies()`, assert the banner's absence with `expect(page.locator('#cookie-banner')).toHaveCount(0)` (it is not merely hidden), and inspect an APIRequestContext with `maxRedirects: 0` to verify the 302 + Set-Cookie headers of /cookie_consent/reset. Every scenario starts from a fresh page load of /cookie_consent (or the stated cookie setup).

## Test Scenarios

### 1. Initial Banner and Page Content

**Seed:** `e2e/seed.spec.ts`

#### 1.1. Initial page state with undecided consent

**File:** `e2e/cookie-consent/initial-state.spec.ts`

**Steps:**
  1. In a fresh browser context with no cookies, navigate to https://the-internet.herokuapp.com/cookie_consent.
    - expect: The page URL is https://the-internet.herokuapp.com/cookie_consent and the page title is 'The Internet'.
    - expect: Heading level 3 'Cookie Consent' is visible.
    - expect: The intro paragraph reads 'A cookie banner covers the bottom of the page until you make a choice. The choice is saved in the cookie_consent cookie (all or necessary), and the server leaves the banner out once it's set.'.
    - expect: #consent-status has the exact text 'Analytics cookies: not decided yet'.
    - expect: Link 'Forget my choice' is visible with href '/cookie_consent/reset'.
    - expect: No `cookie_consent` cookie exists in context.cookies() and no browser dialog event fires on load.
  2. Inspect the cookie banner at the bottom of the page.
    - expect: The dialog #cookie-banner is visible with the text 'We use cookies. Necessary cookies make the site work. Analytics cookies help us improve it.'.
    - expect: Buttons 'Accept all', 'Only necessary', and 'Customize' are visible inside the banner.
    - expect: Button 'Customize' has aria-expanded='false'.
    - expect: Button 'Save my choice', checkbox 'Necessary (always on)', and checkbox 'Analytics' are not visible (the settings block is hidden).

#### 1.2. Banner exposes dialog semantics, fixed positioning, and hidden settings

**File:** `e2e/cookie-consent/banner-accessibility.spec.ts`

**Steps:**
  1. In a fresh context, navigate to https://the-internet.herokuapp.com/cookie_consent and inspect attributes and computed styles of #cookie-banner.
    - expect: #cookie-banner has role='dialog', aria-labelledby='cookie-banner-title', and aria-modal='false'.
    - expect: Its accessible name is 'We use cookies. Necessary cookies make the site work. Analytics cookies help us improve it.'.
    - expect: Computed position is 'fixed' with the banner pinned to the bottom of the viewport (z-index 200), overlaying the bottom of the page.
    - expect: The #cookie-settings element has the hidden attribute and computed display 'none'.
  2. Locate the buttons and checkboxes by role.
    - expect: getByRole('button', { name: 'Accept all' }), { name: 'Only necessary' }, and { name: 'Customize' } each match exactly one visible button.
    - expect: #customize has aria-controls='cookie-settings'.
    - expect: The checkboxes 'Necessary (always on)' and 'Analytics' exist inside the hidden settings block but are not visible.

#### 1.3. Customize expands and collapses settings without saving a choice

**File:** `e2e/cookie-consent/customize-toggle.spec.ts`

**Steps:**
  1. In a fresh context, navigate to https://the-internet.herokuapp.com/cookie_consent and click the 'Customize' button.
    - expect: #cookie-settings becomes visible (hidden attribute removed).
    - expect: #customize has aria-expanded='true'.
    - expect: Checkbox 'Necessary (always on)' is visible, checked, and disabled.
    - expect: Checkbox 'Analytics' is visible and unchecked.
    - expect: Button 'Save my choice' is visible.
    - expect: No `cookie_consent` cookie has been set and #cookie-banner is still present with #consent-status still 'Analytics cookies: not decided yet'.
  2. Click 'Customize' a second time.
    - expect: #cookie-settings is hidden again and #customize has aria-expanded='false'.
    - expect: No cookie is set, the banner remains visible, and the status text is unchanged.
  3. Click 'Customize' again, check the 'Analytics' checkbox, then click 'Customize' to collapse without saving.
    - expect: The 'Analytics' checkbox is checked after clicking it.
    - expect: After collapsing, #cookie-settings is hidden but the Analytics checkbox remains checked in the DOM.
    - expect: No `cookie_consent` cookie is set by toggling, and the page has not reloaded (status still 'Analytics cookies: not decided yet').

### 2. Saving a Consent Choice

**Seed:** `e2e/seed.spec.ts`

#### 2.1. Accept all saves cookie_consent=all and shows allowed

**File:** `e2e/cookie-consent/accept-all.spec.ts`

**Steps:**
  1. In a fresh context, navigate to https://the-internet.herokuapp.com/cookie_consent and click 'Accept all' while waiting for the resulting page reload to finish.
    - expect: The page reloads and the URL remains https://the-internet.herokuapp.com/cookie_consent with title 'The Internet'.
    - expect: A `cookie_consent` cookie exists with value 'all', domain 'the-internet.herokuapp.com', path '/', sameSite 'Lax', httpOnly false, secure false, and an expiry roughly one year in the future (max-age 31536000).
    - expect: document.cookie contains 'cookie_consent=all'.
    - expect: #cookie-banner is absent from the DOM (page.locator('#cookie-banner').count() is 0).
    - expect: #consent-status has the exact text 'Analytics cookies: allowed'.
    - expect: Heading 'Cookie Consent' and link 'Forget my choice' remain visible.

#### 2.2. Only necessary saves cookie_consent=necessary and shows blocked

**File:** `e2e/cookie-consent/only-necessary.spec.ts`

**Steps:**
  1. In a fresh context, navigate to https://the-internet.herokuapp.com/cookie_consent and click 'Only necessary' while waiting for the reload.
    - expect: The page reloads and the URL remains https://the-internet.herokuapp.com/cookie_consent.
    - expect: The `cookie_consent` cookie has value 'necessary' with path '/' and an expiry about one year ahead.
    - expect: #cookie-banner is absent from the DOM (count 0).
    - expect: #consent-status has the exact text 'Analytics cookies: blocked'.

#### 2.3. Save my choice with Analytics checked saves all

**File:** `e2e/cookie-consent/customize-save-all.spec.ts`

**Steps:**
  1. In a fresh context, navigate to https://the-internet.herokuapp.com/cookie_consent, click 'Customize', tick the 'Analytics' checkbox, then click 'Save my choice' while waiting for the reload.
    - expect: The 'Analytics' checkbox is checked before saving and the 'Necessary (always on)' checkbox was checked and disabled.
    - expect: The page reloads at https://the-internet.herokuapp.com/cookie_consent.
    - expect: The `cookie_consent` cookie value is 'all'.
    - expect: #cookie-banner is absent from the DOM.
    - expect: #consent-status reads 'Analytics cookies: allowed'.

#### 2.4. Save my choice with Analytics unchecked saves necessary

**File:** `e2e/cookie-consent/customize-save-necessary.spec.ts`

**Steps:**
  1. In a fresh context, navigate to https://the-internet.herokuapp.com/cookie_consent, click 'Customize', leave the 'Analytics' checkbox unchecked, and click 'Save my choice' while waiting for the reload.
    - expect: The 'Analytics' checkbox is unchecked before saving.
    - expect: The page reloads at https://the-internet.herokuapp.com/cookie_consent.
    - expect: The `cookie_consent` cookie value is 'necessary'.
    - expect: #cookie-banner is absent from the DOM.
    - expect: #consent-status reads 'Analytics cookies: blocked'.

#### 2.5. Saved consent persists across reloads and navigation

**File:** `e2e/cookie-consent/consent-persistence.spec.ts`

**Steps:**
  1. In a fresh context, navigate to https://the-internet.herokuapp.com/cookie_consent, click 'Accept all', and wait for the reload.
    - expect: The `cookie_consent` cookie equals 'all' and #consent-status reads 'Analytics cookies: allowed'.
    - expect: #cookie-banner count is 0.
  2. Reload the page twice and capture each response.
    - expect: Each reload returns status 200 with the URL https://the-internet.herokuapp.com/cookie_consent.
    - expect: The banner remains absent after every reload and #consent-status stays 'Analytics cookies: allowed'.
    - expect: The `cookie_consent` cookie is still 'all' and no dialog events occur.
  3. Navigate to https://the-internet.herokuapp.com/ and then back to https://the-internet.herokuapp.com/cookie_consent.
    - expect: The home page heading 'Welcome to the-internet' is visible.
    - expect: Back on /cookie_consent, #cookie-banner is still absent and #consent-status reads 'Analytics cookies: allowed'.
    - expect: No localStorage or sessionStorage keys are created by the consent feature.

### 3. Reset and Edge Cases

**Seed:** `e2e/seed.spec.ts`

#### 3.1. Forget my choice and /cookie_consent/reset clear the cookie and restore the banner

**File:** `e2e/cookie-consent/reset-consent.spec.ts`

**Steps:**
  1. In a fresh context, navigate to https://the-internet.herokuapp.com/cookie_consent, click 'Accept all' and wait for the reload; then click the 'Forget my choice' link and wait for navigation to finish.
    - expect: The final URL is https://the-internet.herokuapp.com/cookie_consent (not /cookie_consent/reset).
    - expect: The `cookie_consent` cookie has been removed (no cookie with that name remains in context.cookies()).
    - expect: The banner is rendered again (#cookie-banner count 1 and visible) with buttons 'Accept all', 'Only necessary', and 'Customize'.
    - expect: #consent-status reads 'Analytics cookies: not decided yet' and no flash message appears.
  2. Using a Playwright API request context with maxRedirects: 0, send a GET request to https://the-internet.herokuapp.com/cookie_consent/reset.
    - expect: Response status is 302.
    - expect: The location header is 'https://the-internet.herokuapp.com/cookie_consent'.
    - expect: The set-cookie header includes 'cookie_consent=;', 'path=/', and 'max-age=0'.
  3. Back in the browser, click 'Only necessary' and wait for the reload (status becomes 'Analytics cookies: blocked'), then navigate directly to https://the-internet.herokuapp.com/cookie_consent/reset.
    - expect: After the redirect, the page URL is https://the-internet.herokuapp.com/cookie_consent.
    - expect: The `cookie_consent` cookie is removed again, the banner is visible, and #consent-status reads 'Analytics cookies: not decided yet'.

#### 3.2. Invalid and case-mismatched cookie_consent values are treated as undecided

**File:** `e2e/cookie-consent/invalid-cookie-values.spec.ts`

**Steps:**
  1. In a fresh context, add a cookie { name: 'cookie_consent', value: 'bogus', url: 'https://the-internet.herokuapp.com' } via context.addCookies, then navigate to https://the-internet.herokuapp.com/cookie_consent.
    - expect: #cookie-banner is present and visible with buttons 'Accept all', 'Only necessary', and 'Customize'.
    - expect: #consent-status reads 'Analytics cookies: not decided yet'.
    - expect: The invalid cookie is not deleted by the server: context.cookies() still lists `cookie_consent` with value 'bogus'.
  2. Clear cookies, add cookie_consent with value 'ALL' (uppercase), navigate to /cookie_consent; then repeat with an empty value ''.
    - expect: For 'ALL', the banner is present and #consent-status reads 'Analytics cookies: not decided yet'.
    - expect: For the empty value, the banner is present and #consent-status reads 'Analytics cookies: not decided yet'.
    - expect: Matching is case-sensitive and exact; only lowercase 'all' and 'necessary' are recognized.
  3. Clear cookies, add cookie_consent with value 'necessary', navigate to /cookie_consent; then clear cookies, add value 'all', reload, and finally remove the cookie with context.clearCookies() and reload again.
    - expect: With 'necessary' the banner is absent (count 0) and #consent-status reads 'Analytics cookies: blocked'.
    - expect: With 'all' the banner is absent (count 0) and #consent-status reads 'Analytics cookies: allowed'.
    - expect: After clearCookies() and reload, the banner is present again and #consent-status returns to 'Analytics cookies: not decided yet'.
