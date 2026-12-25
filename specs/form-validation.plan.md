# Form Validation Test Plan

## Application Overview

Test the Form Validation page at https://the-internet.herokuapp.com/form_validation. Page title is 'The Internet'. The #content area contains h3 'Form Validation', an explanatory paragraph (the browser checks fields first - required, length, pattern, email, number range - and the server can still reject the usernames 'tomsmith' and 'admin', which are taken), and form#signup (action '/form_validation', method 'post', no novalidate). Fields and native constraints: #username type=text required minlength=3 maxlength=20 pattern='[a-z0-9]+', label 'Username (lowercase letters and digits, 3 to 20)'; #email type=email required, label 'Email'; #age type=number min=18 max=120 optional, label 'Age (18 to 120)'; #website type=url optional placeholder 'https://', label 'Website (optional)'; #password type=password required minlength=8, label 'Password (at least 8 characters)'; #terms type=checkbox required, label 'I accept the terms' (label for=terms has inline display and clicking it toggles the checkbox). The submit button is button[type=submit].button with text 'Create account'; the result paragraph p#result has role='status' and is initially empty. Each field is followed by an empty span.field-error with ids username-error, email-error, age-error, website-error, password-error and terms-error; CSS hides empty spans (display none) and shows non-empty ones as display block with color rgb(150, 16, 1) and font-weight 700. Native HTML5 validation runs before the form's submit event, so when any constraint fails no fetch is sent, #result and all .field-error spans stay empty, no input gets aria-invalid, the button stays enabled, and focus moves to the first invalid field in DOM order (username, email, age, website, password, terms). Observed native validity behavior: empty submit marks username, email, password and terms invalid (messages 'Please fill out this field.' for the three text/password fields and 'Please check this box if you want to proceed.' for terms) and focuses #username; username 'AB' has tooShort=true with validationMessage 'Please match the requested format.'; 'Abc' and 'abc_def' have patternMismatch=true with the same message; entering 25 characters in #username (via fill or typing) is truncated to 20 characters and validity stays valid (tooLong=false); email 'not-an-email' has typeMismatch=true with a message saying it is missing an '@'; website 'notaurl' has typeMismatch=true with message 'Please enter a URL.'; age 17 has rangeUnderflow=true with message 'Value must be greater than or equal to 18.'; age 121 has rangeOverflow=true with message 'Value must be less than or equal to 120.'; age 18.5 has stepMismatch=true with message 'Please enter a valid value. The two nearest valid values are 18 and 19.'; typing letters into #age leaves its value empty and valid; ages 18, 120 and empty are accepted; password '1234567' has tooShort=true with message 'Please lengthen this text to 8 characters or more (you are currently using 7 characters).'; unchecked terms has valueMissing=true. When native validation passes, the submit listener calls preventDefault, clears all .field-error text and aria-invalid attributes, sets #result to 'Checking...' and disables the submit button while it sends fetch POST /form_validation with URL-encoded FormData. Responses are JSON: HTTP 200 {"message":"Account created for <username>"} on success, or HTTP 422 {"errors":{...}} on server errors. On success the button is re-enabled and #result shows the message (e.g. 'Account created for alice123'); all field values remain in the form and the URL stays /form_validation. On a 422 the button is re-enabled, #result shows 'Please fix the errors below', each returned field's error span is set and the field gets aria-invalid='true' (its border color changes, observed rgb(177, 114, 101) versus rgb(200, 200, 190) for a normal field). Observed server rules via the UI and direct POSTs: usernames 'tomsmith' and 'admin' return 422 with {"errors":{"username":"Username is already taken"}}; missing/blank username returns 'Username is required'; missing email returns 'Email is required'; missing or shorter-than-8 password returns 'Password must be at least 8 characters'; unchecked/absent terms returns 'You must accept the terms'. The server does NOT repeat the browser's format checks: direct requests with username 'a', 'Abc', 'abc_def' or 21 characters, email 'not-an-email', age 17/121/non-numeric, or website 'notaurl' still returned HTTP 200 with a success message, while a whitespace-only username was treated as missing. Fixing a taken username (e.g. 'freshuser') and submitting again clears the previous error (error spans empty, no aria-invalid) and succeeds. Pressing Enter in a populated valid field submits the form the same way. Reloading resets all inputs, errors and #result. Each scenario starts from a fresh page load (page.goto('/form_validation')); scenarios that need a different set of field values navigate fresh or overwrite the fields before submitting. Playwright notes (guidance): use fill() for text/email/url/password/number inputs (fill('abc') on a type=number input is rejected by Playwright; use pressSequentially('abc') to observe that letters are ignored), check()/uncheck() for #terms, and expect(locator).toBeDisabled()/toBeEnabled() for the button; for the in-flight state, delaying POST /form_validation with page.route is a reliable way to observe 'Checking...' and the disabled button; native validation bubbles themselves are browser chrome outside the DOM, so assert validity state, validationMessage, document.activeElement.id and :invalid fields instead of the popup.

## Test Scenarios

### 1. Client-side validation

**Seed:** `e2e/seed.spec.ts`

#### 1.1. Initial form state and field attributes

**File:** `e2e/form-validation/initial-state.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/form_validation.
    - expect: Page title is 'The Internet' and heading level 3 'Form Validation' is visible.
    - expect: An explanatory paragraph mentions browser checks and that usernames 'tomsmith' and 'admin' are taken.
  2. Inspect form#signup and its inputs.
    - expect: form#signup has action '/form_validation' and method 'post'.
    - expect: #username is type 'text' with required=true, minlength '3', maxlength '20', pattern '[a-z0-9]+' and is empty.
    - expect: #email is type 'email' with required=true and is empty.
    - expect: #age is type 'number' with min '18', max '120', not required and empty.
    - expect: #website is type 'url', not required, empty, with placeholder 'https://'.
    - expect: #password is type 'password' with required=true, minlength '8' and is empty.
    - expect: #terms is type 'checkbox', required=true and unchecked.
    - expect: The labels 'Username (lowercase letters and digits, 3 to 20)', 'Email', 'Age (18 to 120)', 'Website (optional)', 'Password (at least 8 characters)' and 'I accept the terms' are visible.
  3. Inspect the error and result elements.
    - expect: All six spans .field-error (#username-error, #email-error, #age-error, #website-error, #password-error, #terms-error) exist with empty text and computed display 'none'.
    - expect: #result has role 'status' and is empty.
    - expect: No input has an aria-invalid attribute.
    - expect: A visible submit button 'Create account' exists and is enabled.
    - expect: Native validity is invalid (valueMissing) for #username, #email, #password and #terms, and valid for #age and #website.

#### 1.2. Empty submit is blocked by native validation at the first required field

**File:** `e2e/form-validation/empty-submit.spec.ts`

**Steps:**
  1. Navigate to /form_validation and click 'Create account' with every field empty.
    - expect: URL remains https://the-internet.herokuapp.com/form_validation.
    - expect: document.activeElement is #username.
    - expect: #signup :invalid matches exactly username, email, password and terms.
    - expect: #username, #email and #password validationMessage is 'Please fill out this field.' and #terms validationMessage is 'Please check this box if you want to proceed.'.
    - expect: #age and #website are valid (optional).
  2. Inspect the result and error areas.
    - expect: #result remains empty (the submit handler never ran).
    - expect: All .field-error spans remain empty with display 'none'.
    - expect: No input has aria-invalid and the 'Create account' button remains enabled.

#### 1.3. Username format rules and maximum length

**File:** `e2e/form-validation/username-rules.spec.ts`

**Steps:**
  1. Navigate to /form_validation, fill all other fields with valid values (#email 'a@b.com', #password 'password1', check #terms), fill #username with 'AB' and click 'Create account'.
    - expect: #username validity.valid is false and validity.tooShort is true.
    - expect: #username validationMessage is 'Please match the requested format.' and focus moves to #username.
    - expect: #username is the only invalid field, #result remains empty and no .field-error text appears.
  2. Navigate to /form_validation again, fill #username with 'Abc' and click 'Create account'.
    - expect: #username validity.patternMismatch is true and validity.valid is false.
    - expect: #username validationMessage is 'Please match the requested format.' and focus is on #username.
    - expect: #result remains empty.
  3. Navigate to /form_validation again, fill #username with 'abc_def' and click 'Create account'.
    - expect: #username validity.patternMismatch is true and validationMessage is 'Please match the requested format.'.
    - expect: #result remains empty.
  4. Navigate to /form_validation again and fill #username with 25 'a' characters.
    - expect: #username value is truncated to 20 characters ('a' repeated 20 times).
    - expect: #username validity.valid is true and validity.tooLong is false.
  5. Clear #username and type 25 'b' characters with pressSequentially.
    - expect: #username value length is 20 characters and validity.valid is true.

#### 1.4. Email and optional website format validation

**File:** `e2e/form-validation/email-website-format.spec.ts`

**Steps:**
  1. Navigate to /form_validation, fill #username 'abc', #email 'not-an-email', #password 'password1', check #terms and click 'Create account'.
    - expect: #email validity.typeMismatch is true and validity.valid is false.
    - expect: #email validationMessage mentions that an '@' is missing.
    - expect: document.activeElement is #email and #email is the only invalid field.
    - expect: #result remains empty and all .field-error spans remain empty.
  2. Navigate to /form_validation again, fill #username 'abc', #email 'a@b.com', #website 'notaurl', #password 'password1', check #terms and click 'Create account'.
    - expect: #website validity.typeMismatch is true and validity.valid is false.
    - expect: #website validationMessage is 'Please enter a URL.'.
    - expect: document.activeElement is #website, #result remains empty and no .field-error text appears.
  3. Navigate to /form_validation again, fill #username 'abc', #email 'a@b.com', leave optional #website and #age empty, fill #password 'password1', check #terms and click 'Create account'.
    - expect: The form submits and #result becomes 'Account created for abc'.
    - expect: No field is invalid and no .field-error text appears.

#### 1.5. Age range, boundary values and step validation

**File:** `e2e/form-validation/age-boundaries.spec.ts`

**Steps:**
  1. Navigate to /form_validation, fill valid username 'abc', email 'a@b.com', password 'password1', check #terms, fill #age with '17' and click 'Create account'.
    - expect: #age validity.rangeUnderflow is true and validity.valid is false.
    - expect: #age validationMessage is 'Value must be greater than or equal to 18.' and document.activeElement is #age.
    - expect: #result remains empty and no .field-error text appears.
  2. Navigate to /form_validation again with the same valid fields, fill #age with '121' and click 'Create account'.
    - expect: #age validity.rangeOverflow is true and validity.valid is false.
    - expect: #age validationMessage is 'Value must be less than or equal to 120.' and document.activeElement is #age.
    - expect: #result remains empty.
  3. Navigate to /form_validation again, fill the same valid fields plus #age '18.5'.
    - expect: #age value is '18.5', validity.stepMismatch is true and validity.valid is false.
    - expect: #age validationMessage is 'Please enter a valid value. The two nearest valid values are 18 and 19.'.
  4. Navigate to /form_validation again and type 'abc' into #age with pressSequentially.
    - expect: #age value remains empty (non-numeric characters are ignored) and validity.valid is true.
  5. Navigate to /form_validation with the valid fields and #age '18', then submit.
    - expect: #age is valid and #result becomes 'Account created for abc'.
  6. Repeat with a fresh page and #age '120', then submit; then repeat with a fresh page and #age empty, then submit.
    - expect: #age '120' is valid and submission shows 'Account created for abc'.
    - expect: Empty optional #age is valid and submission shows 'Account created for abc'.
    - expect: No .field-error text and no aria-invalid attributes appear in either case.

#### 1.6. Password, terms and required-field combinations

**File:** `e2e/form-validation/required-combinations.spec.ts`

**Steps:**
  1. Navigate to /form_validation, fill valid username 'abc', email 'a@b.com', age '30', website 'https://example.com', fill #password with '1234567', check #terms and click 'Create account'.
    - expect: #password validity.tooShort is true and validity.valid is false.
    - expect: #password validationMessage is 'Please lengthen this text to 8 characters or more (you are currently using 7 characters).'.
    - expect: document.activeElement is #password, #result remains empty and no .field-error text appears.
  2. Navigate to /form_validation again, fill the same valid fields with #password 'password1' but leave #terms unchecked, then click 'Create account'.
    - expect: #terms validity.valueMissing is true and validationMessage is 'Please check this box if you want to proceed.'.
    - expect: document.activeElement is #terms, #result remains empty and no .field-error text appears.
  3. Navigate to /form_validation again, fill only #username 'abc' and click 'Create account'.
    - expect: #signup :invalid matches exactly email, password and terms.
    - expect: document.activeElement is #email and #result remains empty.
  4. Fill #password 'password1' (leaving email and terms empty) and click 'Create account'.
    - expect: #signup :invalid matches exactly email and terms.
    - expect: document.activeElement is #email and #result remains empty.
  5. Fill #email 'a@b.com' (leaving terms unchecked) and click 'Create account'.
    - expect: #signup :invalid matches exactly terms.
    - expect: document.activeElement is #terms and #result remains empty.
  6. Click the label 'I accept the terms' and then click 'Create account'.
    - expect: Clicking the label checks #terms (checked=true).
    - expect: The form submits and #result becomes 'Account created for abc'.
    - expect: No .field-error text and no aria-invalid attributes remain.

### 2. Server-side validation and submission

**Seed:** `e2e/seed.spec.ts`

#### 2.1. Taken usernames are rejected by the server and fixing the username succeeds

**File:** `e2e/form-validation/taken-username.spec.ts`

**Steps:**
  1. Navigate to /form_validation, fill valid values with #username 'tomsmith' (email 'a@b.com', age '30', website 'https://example.com', password 'password1'), check #terms and click 'Create account'.
    - expect: URL remains https://the-internet.herokuapp.com/form_validation.
    - expect: #result shows 'Please fix the errors below'.
    - expect: #username-error is visible (display 'block') with text 'Username is already taken'; all other .field-error spans remain empty and hidden.
    - expect: #username has aria-invalid='true' and no other input has aria-invalid.
    - expect: The entered values remain in the form and the submit button is enabled.
  2. Change #username to 'freshuser' and click 'Create account'.
    - expect: #result becomes 'Account created for freshuser'.
    - expect: #username-error is empty and hidden again, and no input has aria-invalid.
  3. Navigate to /form_validation in a fresh state, fill valid values with #username 'admin' and click 'Create account'.
    - expect: #result shows 'Please fix the errors below'.
    - expect: #username-error is visible with text 'Username is already taken' and #username has aria-invalid='true'.
    - expect: #username value remains 'admin' and no navigation occurs.

#### 2.2. Successful submission, repeated submission and reload reset

**File:** `e2e/form-validation/success-and-reload.spec.ts`

**Steps:**
  1. Navigate to /form_validation, fill #username 'alice123', #email 'alice@example.com', #age '30', #website 'https://example.com', #password 'password1' and check #terms.
    - expect: All fields have their entered values and #terms is checked.
  2. Click 'Create account'.
    - expect: #result shows 'Account created for alice123' (the status region is updated without navigation).
    - expect: URL remains https://the-internet.herokuapp.com/form_validation.
    - expect: No .field-error span has text and no input has aria-invalid.
    - expect: All entered values are retained in the form and the submit button is enabled.
  3. Change #username to 'bob123' and click 'Create account' again.
    - expect: #result updates to 'Account created for bob123'.
    - expect: No error text appears and the other field values are unchanged.
  4. Reload the page (page.reload()).
    - expect: All inputs are empty (#terms unchecked).
    - expect: #result is empty.
    - expect: All .field-error spans are empty and hidden, and no input has aria-invalid.

#### 2.3. In-flight request state and Enter-key submission

**File:** `e2e/form-validation/in-flight-and-enter.spec.ts`

**Steps:**
  1. Navigate to /form_validation, fill valid values (#username 'abc', #email 'a@b.com', #password 'password1', check #terms) and delay POST /form_validation (e.g. page.route with a short hold).
    - expect: The form is ready with valid values and the submit button enabled.
  2. Click 'Create account' and inspect the page while the request is pending.
    - expect: #result shows 'Checking...'.
    - expect: The submit button is disabled.
    - expect: All .field-error spans are still empty.
  3. Let the delayed request complete.
    - expect: #result becomes 'Account created for abc'.
    - expect: The submit button is enabled again.
  4. Reload the page, fill valid values again, focus #password and press Enter.
    - expect: The form submits without clicking the button and #result becomes 'Account created for abc'.
    - expect: URL remains https://the-internet.herokuapp.com/form_validation.

#### 2.4. Server-side API rules when browser validation is bypassed

**File:** `e2e/form-validation/server-api-rules.spec.ts`

**Steps:**
  1. Send a direct URL-encoded POST to /form_validation with valid fields (username 'alice123', email 'alice@example.com', age '30', website 'https://example.com', password 'password1', terms 'on').
    - expect: Response status is 200.
    - expect: Response JSON is {"message":"Account created for alice123"}.
  2. Send direct POSTs for server-rejected cases: username 'tomsmith'; missing username; missing email; password '1234567'; and no terms field.
    - expect: Each response status is 422.
    - expect: Taken username returns {"errors":{"username":"Username is already taken"}}.
    - expect: Missing username returns {"errors":{"username":"Username is required"}} and missing email returns {"errors":{"email":"Email is required"}}.
    - expect: Short password returns {"errors":{"password":"Password must be at least 8 characters"}}.
    - expect: Missing terms returns {"errors":{"terms":"You must accept the terms"}}.
  3. Send a direct POST with values the browser would reject: username 'a' (too short), email 'not-an-email', age '17', website 'nope', password 'password1', terms 'on'.
    - expect: Response status is 200 and JSON message is {"message":"Account created for a"} (the server does not repeat the browser format/range checks).
  4. Send a direct POST with a whitespace-only username '   ', valid email 'a@b.com', password 'password1' and terms 'on'.
    - expect: Response status is 422 with {"errors":{"username":"Username is required"}} (whitespace-only username is treated as missing).
