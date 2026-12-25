# Forgot Password Test Plan

## Application Overview

Test the Forgot Password page at https://the-internet.herokuapp.com/forgot_password. Page title is 'The Internet'. The main #content area contains an h2 'Forgot Password' (followed by an empty h4.subheader) and a form#forgot_password (name 'forgot_password', action '/forgot_password', method 'post', no novalidate). The form has a single labeled field: label 'E-mail' (for=email) and input#email with type='text' (not type='email'), name='email', no required, maxlength, placeholder, autofocus or autocomplete attributes; initially its value is empty and its constraint validity is valid. The submit control is button#form_submit (type='submit', class 'radius') with visible text 'Retrieve password'. Live behavior: submitting the form with any input - a valid address ('test@example.com'), an empty field, whitespace only ('   '), a malformed string ('not-an-email', validity.valid is true and typeMismatch is false because the input is type=text), or an address with special characters ('a+b@example.co.uk') - always performs a POST to /forgot_password that responds with HTTP 303 and redirects to https://the-internet.herokuapp.com/email_sent. The confirmation page has title 'The Internet', no headings, no form/inputs and #content text exactly "Your e-mail's been sent!"; the entered address is never echoed. The #flash-messages region (role=region, aria-label='Messages', aria-live='polite') is present but empty on both pages (no #flash element). /email_sent is directly addressable and shows the same message without a prior submission. Submitting with the Enter key while focused in #email performs the same redirect. Browser Back from /email_sent returns to /forgot_password; in Chromium the previously entered value is restored in #email (observed with 'enter@example.com'). Header/footer on the form page: 'Skip to content' link to #content, home link to '/' with aria-label 'The Internet: home', GitHub source link, and footer links 'Elemental Selenium' (https://elementalselenium.com/, target=_blank) and 'Sauce Labs' (https://saucelabs.com/, target=_blank). Clicking the home link navigates to '/' where a 'Forgot Password' link (href /forgot_password) is listed. Each scenario starts from a fresh page load. Playwright notes (guidance): use page.goto('/forgot_password') with the configured baseURL, fill()/click()/press('Enter'), expect(page).toHaveURL(/\/email_sent$/) after submission, and goBack() to verify the Back behavior; the 'Your e-mail's been sent!' text can be asserted with getByText or #content toHaveText.

## Test Scenarios

### 1. Forgot Password form

**Seed:** `e2e/seed.spec.ts`

#### 1.1. Initial page state

**File:** `e2e/forgot-password/forgot-password.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/forgot_password.
    - expect: Page title is 'The Internet' and URL ends with /forgot_password.
    - expect: Heading level 2 'Forgot Password' is visible inside #content.
  2. Inspect the form and its field.
    - expect: form#forgot_password has action '/forgot_password', method 'post' and name 'forgot_password'.
    - expect: Label 'E-mail' is visible and associated with #email via for='email'.
    - expect: #email is visible, enabled, has type 'text', name 'email', an empty value and no required attribute.
    - expect: #form_submit is a visible submit button with text 'Retrieve password'.
    - expect: #flash-messages is present with aria-label 'Messages' and contains no flash message (#flash is absent).
  3. Inspect the header and footer links.
    - expect: 'Skip to content' links to '#content' and the home link has href '/' and aria-label 'The Internet: home'.
    - expect: Footer links 'Elemental Selenium' (https://elementalselenium.com/) and 'Sauce Labs' (https://saucelabs.com/) are visible with target '_blank'.

#### 1.2. Valid email redirects to the confirmation page

**File:** `e2e/forgot-password/forgot-password.spec.ts`

**Steps:**
  1. Navigate to /forgot_password.
    - expect: #email is empty and the 'Retrieve password' button is visible.
  2. Fill #email with 'test@example.com'.
    - expect: #email value is 'test@example.com'.
  3. Click the 'Retrieve password' button (#form_submit).
    - expect: URL becomes https://the-internet.herokuapp.com/email_sent.
    - expect: Page title is 'The Internet'.
    - expect: #content shows exactly "Your e-mail's been sent!".
    - expect: The entered address 'test@example.com' is not shown anywhere on the confirmation page.
    - expect: #flash-messages contains no flash message and no form inputs remain on the page.

#### 1.3. Empty email is accepted and shows the confirmation page

**File:** `e2e/forgot-password/forgot-password.spec.ts`

**Steps:**
  1. Navigate to /forgot_password and leave #email empty.
    - expect: #email value is '' and #email validity.valid is true (no required constraint).
  2. Click the 'Retrieve password' button without entering anything.
    - expect: The browser does not block submission and URL becomes https://the-internet.herokuapp.com/email_sent.
    - expect: #content shows exactly "Your e-mail's been sent!".
    - expect: No heading and no input elements are present on the page.

#### 1.4. Malformed, whitespace and special-character values are all accepted

**File:** `e2e/forgot-password/forgot-password.spec.ts`

**Steps:**
  1. Navigate to /forgot_password and fill #email with 'not-an-email'.
    - expect: #email input value is 'not-an-email'.
    - expect: #email validity is valid (validity.typeMismatch is false and validationMessage is empty because the field is type='text').
  2. Click 'Retrieve password'.
    - expect: URL becomes https://the-internet.herokuapp.com/email_sent and #content shows "Your e-mail's been sent!".
  3. Navigate back to /forgot_password, fill #email with three spaces ('   ') and click 'Retrieve password'.
    - expect: URL becomes https://the-internet.herokuapp.com/email_sent and #content shows "Your e-mail's been sent!".
  4. Navigate back to /forgot_password, fill #email with 'a+b@example.co.uk' and click 'Retrieve password'.
    - expect: URL becomes https://the-internet.herokuapp.com/email_sent and #content shows "Your e-mail's been sent!".

#### 1.5. Pressing Enter in the email field submits the form

**File:** `e2e/forgot-password/forgot-password.spec.ts`

**Steps:**
  1. Navigate to /forgot_password and fill #email with 'enter@example.com'.
    - expect: #email value is 'enter@example.com'.
  2. Focus #email and press Enter.
    - expect: URL becomes https://the-internet.herokuapp.com/email_sent.
    - expect: #content shows exactly "Your e-mail's been sent!".

#### 1.6. Confirmation page is directly addressable and Back restores the form

**File:** `e2e/forgot-password/forgot-password.spec.ts`

**Steps:**
  1. Navigate directly to https://the-internet.herokuapp.com/email_sent.
    - expect: URL ends with /email_sent.
    - expect: #content shows exactly "Your e-mail's been sent!" with no heading, form or inputs.
    - expect: #flash-messages is empty.
  2. Navigate to /forgot_password, fill #email with 'enter@example.com' and click 'Retrieve password'.
    - expect: URL becomes https://the-internet.herokuapp.com/email_sent and the confirmation message is visible.
  3. Use browser Back (page.goBack()).
    - expect: URL returns to https://the-internet.herokuapp.com/forgot_password.
    - expect: Heading 'Forgot Password', #email and the 'Retrieve password' button are visible again.
    - expect: In Chromium, #email retains the previously typed value 'enter@example.com' (form value restoration on history navigation).

#### 1.7. Home link navigates to the examples index

**File:** `e2e/forgot-password/forgot-password.spec.ts`

**Steps:**
  1. Navigate to /forgot_password.
    - expect: The home link (a.home-link) has href '/' and aria-label 'The Internet: home'.
  2. Click the home link and wait for navigation.
    - expect: URL becomes https://the-internet.herokuapp.com/.
    - expect: A link named 'Forgot Password' is visible and points to /forgot_password.
  3. Go back to the previous page.
    - expect: URL returns to https://the-internet.herokuapp.com/forgot_password.
    - expect: Heading 'Forgot Password' is visible.
