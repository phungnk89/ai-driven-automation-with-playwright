# Form Authentication Test Plan

## Application Overview

Test the Form Authentication feature at https://the-internet.herokuapp.com/login (and its protected /secure page). Page title is 'The Internet'. /login shows an h2 'Login Page' and an h4.subheader instructing users to enter username 'tomsmith' and password 'SuperSecretPassword!'. The form#login (name 'login', action '/authenticate', method 'post') contains label 'Username' + input#username (type='text') and label 'Password' + input#password (type='password'), both initially empty and without required/pattern attributes; its submit button is button[type=submit] (no id) whose accessible name is 'Login'. Live behavior: valid credentials (username 'tomsmith', password 'SuperSecretPassword!') POST to /authenticate, respond with HTTP 303 to /secure and show a success flash. /secure shows h2 containing a lock icon with innerText 'Secure Area', h4.subheader 'Welcome to the Secure Area. When you are done click logout below.', a paragraph 'Logged in as tomsmith' with span#username text 'tomsmith', and a logout link a[href="/logout"] (class 'button secondary radius', text 'Logout'). The session is carried by a 'rack.session' cookie (host-only for the-internet.herokuapp.com, path '/', HttpOnly, SameSite Lax, no expiry). Invalid credentials redirect back to /login with an error flash: wrong password for tomsmith gives 'Your password is invalid!'; an unknown username, an empty form, an uppercase username 'TOMSMITH', or a whitespace-padded username ' tomsmith ' all give 'Your username is invalid!'. After a failed login both fields are emptied. Flash messages render as div#flash inside #flash-messages (role=region, aria-label='Messages', aria-live='polite') with class 'flash success' or 'flash error', and include a close link a.close (href '#', aria-label 'Close', text '×'); the visible text includes a leading space and the '×' character, so assertions should use toContainText. Flash messages are single-use: reloading /login after an invalid attempt leaves no #flash element, and reloading /secure keeps the session but shows no flash. Clicking the close link (a.close) fades out #flash and removes it from the DOM (observed still present about 100 ms after the click with reduced opacity, and gone by about 350 ms). Direct navigation to /secure while logged out responds with HTTP 302 to /login and displays the error flash 'You must login to view the secure area!'. After login, reloading /secure keeps the user logged in, visiting /login still renders the Login Page form without redirecting, and /secure remains accessible. Clicking Logout sends the user to /login with success flash 'You logged out of the secure area!'; /secure is then protected again and shows 'You must login to view the secure area!'. Browser Back after logout lands on /login (not /secure) with no Logout link and the must-login flash. Even GET /logout while logged out redirects to /login with the success flash 'You logged out of the secure area!'. Pressing Enter in the password field with valid credentials submits the form and reaches /secure. Each scenario starts from a fresh browser context (no session cookie) and performs its own login/logout setup. Playwright notes (guidance): navigate with page.goto('/login') or '/secure' using baseURL, submit via click() or press('Enter'), await expect(page).toHaveURL(/\/secure$/) after valid login and /\/login$/ after redirects, and assert flash text with expect(page.locator('#flash')).toContainText(...). Playwright follows the HTTP redirects transparently; any test of cookie persistence should stay within a single test/context because each new context has empty cookies.

## Test Scenarios

### 1. Login form behavior

**Seed:** `e2e/seed.spec.ts`

#### 1.1. Initial login page state

**File:** `e2e/login/initial-state.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/login.
    - expect: Page title is 'The Internet' and URL ends with /login.
    - expect: Heading level 2 'Login Page' is visible.
    - expect: Heading level 4 explains entering 'tomsmith' as username and 'SuperSecretPassword!' as password and mentions error messages for wrong information.
  2. Inspect the form fields and button.
    - expect: form#login has name 'login', action '/authenticate' and method 'post'.
    - expect: Label 'Username' is associated with #username, which is visible, enabled, type 'text' and empty.
    - expect: Label 'Password' is associated with #password, which is visible, enabled, type 'password' and empty.
    - expect: A visible submit button with accessible name 'Login' exists inside the form.
    - expect: #flash-messages contains no flash message (#flash is absent) and no Logout link is present.

#### 1.2. Successful login redirects to the Secure Area

**File:** `e2e/login/valid-login.spec.ts`

**Steps:**
  1. Navigate to /login.
    - expect: #username and #password are empty.
  2. Fill #username with 'tomsmith' and #password with 'SuperSecretPassword!'.
    - expect: #username value is 'tomsmith' and #password value is 'SuperSecretPassword!'.
  3. Click the 'Login' button.
    - expect: URL becomes https://the-internet.herokuapp.com/secure.
    - expect: #flash is visible, has class 'flash success' and contains 'You logged into a secure area!'.
    - expect: Heading level 2 contains 'Secure Area' and the subheader reads 'Welcome to the Secure Area. When you are done click logout below.'.
    - expect: A paragraph 'Logged in as tomsmith' is visible and span#username has text 'tomsmith'.
    - expect: A link 'Logout' with href '/logout' and class 'button secondary radius' is visible.

#### 1.3. Invalid password returns an error and clears the fields

**File:** `e2e/login/invalid-password.spec.ts`

**Steps:**
  1. Navigate to /login, fill #username with 'tomsmith' and #password with 'wrongpass', then click 'Login'.
    - expect: URL remains https://the-internet.herokuapp.com/login.
    - expect: #flash has class 'flash error' and contains 'Your password is invalid!'.
    - expect: The Login Page heading and form are still visible.
  2. Inspect the fields after the failed attempt.
    - expect: #username value is empty and #password value is empty.
    - expect: No Logout link and no Secure Area heading are present.
  3. Reload the page.
    - expect: #flash is no longer present (the flash message is single-use).
    - expect: The Login Page form is shown with empty fields.

#### 1.4. Invalid or empty username returns a username error

**File:** `e2e/login/invalid-username.spec.ts`

**Steps:**
  1. Navigate to /login, fill #username with 'wronguser' and #password with 'SuperSecretPassword!', then click 'Login'.
    - expect: URL remains https://the-internet.herokuapp.com/login.
    - expect: #flash has class 'flash error' and contains 'Your username is invalid!'.
  2. Navigate to /login again and click 'Login' with both fields empty.
    - expect: URL remains https://the-internet.herokuapp.com/login.
    - expect: #flash contains 'Your username is invalid!'.
    - expect: The form is still displayed and both fields are empty.
  3. Navigate to /login again, fill #username with 'tomsmith' and leave #password empty, then click 'Login'.
    - expect: URL remains https://the-internet.herokuapp.com/login.
    - expect: #flash contains 'Your password is invalid!'.

#### 1.5. Username matching is case-sensitive and whitespace-sensitive

**File:** `e2e/login/username-sensitive.spec.ts`

**Steps:**
  1. Navigate to /login, fill #username with 'TOMSMITH' and #password with 'SuperSecretPassword!', then click 'Login'.
    - expect: URL remains https://the-internet.herokuapp.com/login.
    - expect: #flash has class 'flash error' and contains 'Your username is invalid!'.
    - expect: No Secure Area heading is shown.
  2. Navigate to /login, fill #username with ' tomsmith ' (leading and trailing spaces) and #password with 'SuperSecretPassword!', then click 'Login'.
    - expect: URL remains https://the-internet.herokuapp.com/login.
    - expect: #flash contains 'Your username is invalid!'.
  3. Navigate to /login, fill #username with 'tomsmith' and #password with 'supersecretpassword!' (wrong case), then click 'Login'.
    - expect: URL remains https://the-internet.herokuapp.com/login.
    - expect: #flash contains 'Your password is invalid!'.

#### 1.6. Enter key submits the form and flash messages are single-use

**File:** `e2e/login/keyboard-submit-flash.spec.ts`

**Steps:**
  1. Navigate to /login and fill #username with 'tomsmith' and #password with 'SuperSecretPassword!'.
    - expect: #password is of type 'password' and has value 'SuperSecretPassword!'.
  2. Focus #password and press Enter.
    - expect: URL becomes https://the-internet.herokuapp.com/secure.
    - expect: #flash contains 'You logged into a secure area!' and has class 'flash success'.
  3. Reload the /secure page.
    - expect: URL remains https://the-internet.herokuapp.com/secure.
    - expect: span#username still has text 'tomsmith' and heading 'Secure Area' is visible.
    - expect: #flash is no longer present.

### 2. Secure area and session handling

**Seed:** `e2e/seed.spec.ts`

#### 2.1. Direct navigation to /secure while logged out redirects with an error

**File:** `e2e/login/secure-while-logged-out.spec.ts`

**Steps:**
  1. Without logging in, navigate to https://the-internet.herokuapp.com/secure.
    - expect: URL becomes https://the-internet.herokuapp.com/login.
    - expect: The Login Page heading and form are visible.
  2. Inspect the flash message on the redirected login page.
    - expect: #flash has class 'flash error' and contains 'You must login to view the secure area!'.
    - expect: No 'Secure Area' heading, no span#username and no Logout link are present.

#### 2.2. Logged-in session persists across reloads and visiting /login

**File:** `e2e/login/session-persistence.spec.ts`

**Steps:**
  1. Navigate to /login, log in with 'tomsmith' / 'SuperSecretPassword!' and wait for /secure.
    - expect: URL ends with /secure and span#username shows 'tomsmith'.
    - expect: The browser context has a 'rack.session' cookie with path '/' and httpOnly true.
  2. Reload the /secure page.
    - expect: URL remains https://the-internet.herokuapp.com/secure.
    - expect: Heading 'Secure Area' and span#username 'tomsmith' remain visible.
    - expect: #flash is absent.
  3. Navigate to /login while still logged in.
    - expect: URL is https://the-internet.herokuapp.com/login and heading 'Login Page' is visible with the login form.
    - expect: #flash is absent.
  4. Navigate to /secure again.
    - expect: URL remains https://the-internet.herokuapp.com/secure and span#username still shows 'tomsmith' (the session was not ended by visiting /login).

#### 2.3. Logout ends the session and shows a success message

**File:** `e2e/login/logout.spec.ts`

**Steps:**
  1. Navigate to /login and log in with 'tomsmith' / 'SuperSecretPassword!'.
    - expect: URL ends with /secure and the Logout link (a[href="/logout"]) is visible.
  2. Click the 'Logout' link.
    - expect: URL becomes https://the-internet.herokuapp.com/login.
    - expect: #flash has class 'flash success' and contains 'You logged out of the secure area!'.
    - expect: The Login Page heading is visible and #username/#password are empty.
  3. Navigate to https://the-internet.herokuapp.com/secure.
    - expect: URL becomes https://the-internet.herokuapp.com/login.
    - expect: #flash has class 'flash error' and contains 'You must login to view the secure area!'.
  4. Navigate to https://the-internet.herokuapp.com/logout while logged out.
    - expect: URL becomes https://the-internet.herokuapp.com/login.
    - expect: #flash has class 'flash success' and contains 'You logged out of the secure area!'.

#### 2.4. Browser Back after logout does not restore the Secure Area

**File:** `e2e/login/back-after-logout.spec.ts`

**Steps:**
  1. Log in from /login with 'tomsmith' / 'SuperSecretPassword!' and confirm the Secure Area is shown.
    - expect: URL ends with /secure and span#username shows 'tomsmith'.
  2. Click the 'Logout' link and wait for the login page.
    - expect: URL ends with /login and #flash contains 'You logged out of the secure area!'.
  3. Use the browser Back button (page.goBack()).
    - expect: URL is https://the-internet.herokuapp.com/login (not /secure).
    - expect: Heading 'Login Page' is visible, no Logout link is present and no 'Secure Area' heading is shown.
    - expect: #flash contains 'You must login to view the secure area!' (the protected page redirects back to /login).
