# Two-Factor Login Test Plan

## Application Overview

Test the Two-Factor Login page at https://the-internet.herokuapp.com/two_factor. The flow is server-rendered with session state stored in the `rack.session` cookie (there is no client-side script for this feature). Step 1 (`GET /two_factor`) shows heading level 2 "Two-Factor Login", a subheader containing the demo credentials `tomsmith` / `SuperSecretPassword!`, and form `#two-factor-login` (action `/two_factor/authenticate`, method `post`) with `#username` (type text, autocomplete username), `#password` (type password, autocomplete current-password) and a "Next" submit button. Invalid credentials (wrong password, unknown username, wrong case, or empty fields) re-render `/two_factor` with an error flash `#flash.flash.error` reading "Your username or password is invalid!" and a close link `#flash a.close[aria-label="Close"]`; the login form is still present. Note the flash close link fades out and is removed from the DOM after roughly 500ms, so assert its disappearance with a timeout rather than synchronously. Valid credentials (clicking Next or pressing Enter in the password field) redirect to `/two_factor/code`, heading level 2 "Enter Your Code", with a subheader "We sent a 6-digit code to your phone. For this example it is shown here: <strong id="otp-code">NNNNNN</strong>. It expires in 3 minutes." The code is a zero-padded 6-digit string and is displayed on the page for testing. The code form `#two-factor-code` (action `/two_factor/verify`, method `post`) has `#code` (type password, inputmode numeric, maxlength 6, autocomplete one-time-code) and a "Verify" submit button. The code is stable for the session: reloading `/two_factor/code`, navigating to it again, or opening it in a second tab of the same browser context shows the same `#otp-code` value. A wrong, empty, short (e.g. "123") or non-numeric (e.g. "abcdef") code re-renders `/two_factor/code` with error flash `#flash.flash.error` reading "Your code is invalid!"; the same code remains on the page and there is no lockout after repeated wrong attempts, so the correct code still works. Submitting the displayed code redirects to `/two_factor/secure`, heading level 2 "Secure Area", subheader "Welcome! You logged in with a password and a one-time code.", a "Logout" link (`/two_factor/logout`) and success flash `#flash.flash.success` reading "You logged in with two-factor authentication!". Reloading `/two_factor/secure` keeps the session (no flash after reload). Logout redirects to `/two_factor` with success flash "You logged out of the secure area!". Route protection without a session: `GET /two_factor/secure` redirects to `/two_factor` with error flash "You must log in to view the secure area!"; `GET /two_factor/code` redirects to `/two_factor` with the plain login form and no flash; `GET /two_factor/logout` redirects to `/two_factor` with success flash "You logged out of the secure area!"; `GET /two_factor/verify` and `GET /two_factor/authenticate` return HTTP 404 with body "Not Found". Re-submitting valid credentials generates a fresh code, and a code from a previous login is rejected. The code expiry (3 minutes) was not exercised and is outside these scenarios. Every page has the standard "Skip to content" link, home link "/" and footer links. Each scenario must start from a fresh browser context/page with no session.

## Test Scenarios

### 1. Credential step

**Seed:** `e2e/seed.spec.ts`

#### 1.1. Initial login page state

**File:** `e2e/two-factor/initial-login-page.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/two_factor in a fresh context.
    - expect: Page title is "The Internet".
    - expect: Heading level 2 "Two-Factor Login" is visible.
    - expect: The subheader shows the demo credentials `tomsmith` and `SuperSecretPassword!`.
  2. Inspect the login form.
    - expect: Form `#two-factor-login` has action "/two_factor/authenticate" and method "post".
    - expect: Label "Username" is associated with `#username`, which is visible, enabled, type "text", empty, and has autocomplete "username".
    - expect: Label "Password" is associated with `#password`, which is visible, enabled, type "password", empty, and has autocomplete "current-password".
    - expect: The "Next" submit button is visible.
  3. Inspect page messages and content.
    - expect: `#flash` is not present.
    - expect: No `#otp-code` element exists on this page.

#### 1.2. Valid credentials advance to the one-time code page

**File:** `e2e/two-factor/valid-credentials-to-code-step.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/two_factor.
    - expect: The login form `#two-factor-login` is visible with empty fields.
  2. Fill `#username` with "tomsmith" and `#password` with "SuperSecretPassword!", then click "Next".
    - expect: URL becomes https://the-internet.herokuapp.com/two_factor/code.
    - expect: Heading level 2 "Enter Your Code" is visible.
    - expect: The subheader contains "We sent a 6-digit code to your phone. For this example it is shown here:" and "It expires in 3 minutes.".
    - expect: `#otp-code` text matches /^\d{6}$/ (six digits, zero-padded).
  3. Inspect the code form.
    - expect: Form `#two-factor-code` has action "/two_factor/verify" and method "post".
    - expect: Label "One-time code" is associated with `#code`, which has type "password", inputmode "numeric", maxlength "6", autocomplete "one-time-code" and an empty value.
    - expect: The "Verify" submit button is visible.
    - expect: `#flash` is not present.

#### 1.3. Invalid credentials are rejected on the login page

**File:** `e2e/two-factor/invalid-credentials.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/two_factor and submit username "tomsmith" with password "wrong".
    - expect: URL remains https://the-internet.herokuapp.com/two_factor.
    - expect: `#flash.flash.error` is visible with text "Your username or password is invalid!".
    - expect: `#flash` contains a close link `a.close` with aria-label "Close".
    - expect: The login form `#two-factor-login` is still visible and no `#otp-code` is present.
  2. Click the flash close link (`#flash a.close`).
    - expect: `#flash` is hidden and removed from the DOM (use an expect timeout of ~2000ms; observed gone by 500ms).
  3. Submit username "wronguser" with password "SuperSecretPassword!".
    - expect: URL remains /two_factor and `#flash.flash.error` shows "Your username or password is invalid!".
  4. Submit username "tomsmith" with password "supersecretpassword!" (wrong case).
    - expect: URL remains /two_factor and `#flash.flash.error` shows "Your username or password is invalid!".
  5. Submit with both fields empty.
    - expect: URL remains /two_factor and `#flash.flash.error` shows "Your username or password is invalid!".
    - expect: `#otp-code` is never shown and the login form remains available.

### 2. One-time code step

**Seed:** `e2e/seed.spec.ts`

#### 2.1. Valid code completes login to the Secure Area

**File:** `e2e/two-factor/valid-code-secure-area.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/two_factor and submit "tomsmith" / "SuperSecretPassword!".
    - expect: URL is https://the-internet.herokuapp.com/two_factor/code with heading "Enter Your Code".
  2. Read the displayed code from `#otp-code` and fill `#code` with that exact value, then click "Verify".
    - expect: URL becomes https://the-internet.herokuapp.com/two_factor/secure.
    - expect: Heading level 2 "Secure Area" is visible.
    - expect: Subheader text reads "Welcome! You logged in with a password and a one-time code.".
    - expect: `#flash.flash.success` is visible with text "You logged in with two-factor authentication!".
    - expect: A "Logout" link with href "/two_factor/logout" is visible.
    - expect: The code form `#two-factor-code` is no longer present.

#### 2.2. Wrong code is rejected and the correct code still works

**File:** `e2e/two-factor/wrong-code-retry.spec.ts`

**Steps:**
  1. Navigate to /two_factor and log in with "tomsmith" / "SuperSecretPassword!".
    - expect: URL is /two_factor/code and `#otp-code` shows a 6-digit code.
  2. Choose a wrong 6-digit code that differs from the displayed code (e.g. "000000" unless the displayed code is "000000", in which case use "111111"), fill `#code` with it and click "Verify".
    - expect: URL remains https://the-internet.herokuapp.com/two_factor/code.
    - expect: `#flash.flash.error` is visible with text "Your code is invalid!".
    - expect: `#otp-code` still shows the same displayed code and the `#two-factor-code` form is visible with an empty `#code` field.
  3. Submit the same wrong code two more times.
    - expect: Each attempt stays on `/two_factor/code` with "Your code is invalid!" and the same displayed code (no lockout observed after three wrong attempts).
  4. Fill `#code` with the currently displayed `#otp-code` value and click "Verify".
    - expect: URL becomes https://the-internet.herokuapp.com/two_factor/secure with heading "Secure Area".
    - expect: `#flash.flash.success` contains "You logged in with two-factor authentication!".

#### 2.3. Code input is masked, capped at six characters, and rejects malformed input

**File:** `e2e/two-factor/code-input-validation.spec.ts`

**Steps:**
  1. Navigate to /two_factor, log in with "tomsmith" / "SuperSecretPassword!" and record the displayed `#otp-code` value.
    - expect: URL is /two_factor/code and the code is 6 digits.
  2. Verify the `#code` input attributes and masking.
    - expect: `#code` has type "password" (characters are masked), inputmode "numeric", maxlength "6" and autocomplete "one-time-code".
    - expect: Filling `#code` with "1234567" results in input value "123456" (seventh character is truncated by maxlength).
  3. Submit an empty code (fill `#code` with "" and click "Verify").
    - expect: URL remains /two_factor/code and `#flash.flash.error` shows "Your code is invalid!".
    - expect: `#code` is empty after the re-render.
  4. Submit "123" (too short) and then "abcdef" (non-numeric).
    - expect: Each submission stays on /two_factor/code with `#flash.flash.error` "Your code is invalid!".
    - expect: `#otp-code` still shows the same code after each rejection.
  5. Fill `#code` with " 123456 " (leading/trailing spaces).
    - expect: Because of maxlength, the input value is truncated to " 12345".
    - expect: Submitting it stays on /two_factor/code with "Your code is invalid!".

#### 2.4. Code persists across reload and a second tab; verifying completes the shared session

**File:** `e2e/two-factor/code-session-persistence.spec.ts`

**Steps:**
  1. Navigate to /two_factor, log in with "tomsmith" / "SuperSecretPassword!" and capture the code from `#otp-code`.
    - expect: URL is /two_factor/code with a 6-digit displayed code.
  2. Reload the page.
    - expect: URL remains /two_factor/code with heading "Enter Your Code".
    - expect: `#otp-code` shows the exact same code as before the reload.
  3. Open a second page/tab in the same browser context and navigate it to https://the-internet.herokuapp.com/two_factor/code.
    - expect: The second tab shows the code page (not the login form).
    - expect: Its `#otp-code` shows the same code as the first tab.
  4. In the second tab, fill `#code` with the displayed code and click "Verify".
    - expect: The second tab reaches https://the-internet.herokuapp.com/two_factor/secure with heading "Secure Area".
  5. Reload the first tab.
    - expect: The first tab is redirected to https://the-internet.herokuapp.com/two_factor and shows the login form `#two-factor-login` (no `#otp-code`, no flash).

### 3. Session and route protection

**Seed:** `e2e/seed.spec.ts`

#### 3.1. Direct access to protected routes without a session

**File:** `e2e/two-factor/direct-access-protected.spec.ts`

**Steps:**
  1. In a fresh browser context (no session), navigate to https://the-internet.herokuapp.com/two_factor/secure.
    - expect: The browser lands on https://the-internet.herokuapp.com/two_factor.
    - expect: `#flash.flash.error` is visible with text "You must log in to view the secure area!".
    - expect: The login form `#two-factor-login` is visible.
  2. Navigate to https://the-internet.herokuapp.com/two_factor/code.
    - expect: The browser lands on https://the-internet.herokuapp.com/two_factor with the login form `#two-factor-login` visible and no `#otp-code`.
  3. Navigate to https://the-internet.herokuapp.com/two_factor/verify (GET).
    - expect: Response status is 404 and the page body shows "Not Found".
    - expect: No code form or login form is shown.
  4. Navigate to https://the-internet.herokuapp.com/two_factor/authenticate (GET).
    - expect: Response status is 404 and the page body shows "Not Found".
  5. Navigate to https://the-internet.herokuapp.com/two_factor/logout without being logged in.
    - expect: The browser lands on https://the-internet.herokuapp.com/two_factor with the login form.
    - expect: `#flash.flash.success` is visible with text "You logged out of the secure area!".

#### 3.2. Secure area survives reload and logout ends the session

**File:** `e2e/two-factor/reload-and-logout.spec.ts`

**Steps:**
  1. Log in via /two_factor with "tomsmith" / "SuperSecretPassword!", submit the displayed `#otp-code` in `#code` and click "Verify".
    - expect: URL is https://the-internet.herokuapp.com/two_factor/secure with heading "Secure Area".
    - expect: `#flash.flash.success` shows "You logged in with two-factor authentication!".
  2. Reload the Secure Area page.
    - expect: URL remains https://the-internet.herokuapp.com/two_factor/secure.
    - expect: Heading "Secure Area" and subheader "Welcome! You logged in with a password and a one-time code." are visible.
    - expect: No `#flash` is present after reload.
  3. Click the "Logout" link.
    - expect: URL becomes https://the-internet.herokuapp.com/two_factor.
    - expect: The login form `#two-factor-login` is visible.
    - expect: `#flash.flash.success` is visible with text "You logged out of the secure area!".
  4. Navigate to https://the-internet.herokuapp.com/two_factor/secure again.
    - expect: The browser is redirected to /two_factor.
    - expect: `#flash.flash.error` shows "You must log in to view the secure area!".
  5. Click the flash close link (`#flash a.close`).
    - expect: `#flash` is removed from the DOM within ~2000ms.

#### 3.3. Re-authenticating issues a new code and invalidates the previous one

**File:** `e2e/two-factor/reauth-new-code.spec.ts`

**Steps:**
  1. Navigate to /two_factor and log in with "tomsmith" / "SuperSecretPassword!"; record the first displayed code from `#otp-code`.
    - expect: URL is /two_factor/code with a 6-digit code.
  2. Navigate to https://the-internet.herokuapp.com/two_factor and submit "tomsmith" / "SuperSecretPassword!" again (repeat at most twice if the new code happens to equal the old one).
    - expect: URL is /two_factor/code.
    - expect: The new `#otp-code` is a 6-digit code different from the first code.
  3. Fill `#code` with the first (old) code and click "Verify".
    - expect: URL remains /two_factor/code.
    - expect: `#flash.flash.error` shows "Your code is invalid!".
    - expect: `#otp-code` still displays the new code.
  4. Fill `#code` with the new displayed code and click "Verify".
    - expect: URL becomes https://the-internet.herokuapp.com/two_factor/secure with heading "Secure Area".
    - expect: `#flash.flash.success` contains "You logged in with two-factor authentication!".
