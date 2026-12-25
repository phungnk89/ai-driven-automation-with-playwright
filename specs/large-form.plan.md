# Large Form Test Plan

## Application Overview

Test the Large Form page at https://the-internet.herokuapp.com/large_form. The page contains `<h3>Large Form</h3>`, a descriptive paragraph, and `<form id="large-form" action="/large_form" method="post">` with four fieldsets (`Account`, `Details`, `Preferences`, `Terms`), 19 visible controls plus one hidden input, and two buttons: `#submit` (`type="submit"`, text 'Submit') and a reset button (`type="reset"`, text 'Reset'). No control has a `required` attribute and the form has no `novalidate`, so HTML5 constraint validation runs only on inputs with format/range rules (email format, number min/max/step). The page is plain HTML plus a small script that mirrors the range slider value into `#experience-value` on `input`.

Live-verified field inventory and defaults:
- **Account fieldset**: `#first-name` (`name="first_name"`, text, label 'First name' via `for`), `#last-name` (`name="last_name"`, text, label 'Last name'), `input[name="email"]` (type=email, no id; preceding `<label>Email</label>` has no `for`), `input[name="password"]` (type=password, no id; preceding label 'Password' has no `for`), `input[name="nickname"]` (type=text, no id/label, `placeholder="Nickname (optional)"`). All start empty.
- **Details fieldset**: `#birthday` (`name="birthday"`, type=date, label 'Birthday'), `input[name="age"]` (type=number, no id, `min="0"`, `max="120"`, preceded by `<span>Age</span>` inside nested divs), `#country` (`name="country"`, single select, label 'Country') with options value '' text 'Choose a country', `ar` Argentina, `de` Germany, `in` India, `us` United States; default selected value is ''. `select[name="languages[]"]` (multiple, no id; preceding label 'Languages' has no `for`) with options English, German, Hindi, Spanish (values equal their text); default none selected. `#bio` (`name="bio"`, textarea rows=3, label 'About you'); default empty.
- **Preferences fieldset**: radio group `name="contact"` with values `email` (checked by default), `phone`, `none`, labels 'Email', 'Phone', "Don't contact me". Checkbox group `name="interests[]"` class `interest` with values `testing`, `automation`, `devops`, labels 'Testing', 'Automation', 'DevOps'; all unchecked by default. `#experience` (`name="experience"`, type=range, `min="0"`, `max="30"`, value `5`) and label 'Years of experience: <span id="experience-value">5</span>'. `input[name="color"]` (type=color, no id, value `#e2231a`, preceding label 'Favorite color' has no `for`).
- **Terms fieldset**: `#terms` (`name="terms"`, checkbox, `value="accepted"`, label 'I accept the terms' via `for`), unchecked by default.
- **Hidden and buttons**: `input[type="hidden"][name="form_id"][value="large-form"]` before the buttons. The range preview updates on `input` only: setting `#experience` to 0/12/30 changes `#experience-value` to '0'/'12'/'30'; filling 31 is clamped by the browser to 30 and shows '30'.

Live-verified submission behavior:
- Submitting a valid form sends `POST /large_form` (`application/x-www-form-urlencoded`) and returns HTTP 200 at the same URL `/large_form` with `<h3>Form Submitted</h3>`, a `table#submitted-data` with headers 'Field' and 'Value', and a 'Back to the form' link (`href="/large_form"`). The response table lists `first_name`, `last_name`, `email`, `password`, `nickname`, `birthday`, `age`, `country`, `languages`, `bio`, `contact`, `interests`, `experience`, `color`, `terms` (only when checked), and `form_id`. Multi-values are joined with ', ' (e.g. 'English, German'; 'testing, devops'). Password is masked with one `*` per typed character (observed length 1 -> '*', 10 -> '**********', 20 -> 20 asterisks). Values are HTML-escaped by the server as normal. POST body names use `languages[]` and `interests[]` repeated per selected value.
- Empty optional fields are allowed: clicking Submit with untouched defaults succeeds even though all text/date/age/country/bio fields are empty. In the response table, `first_name`, `last_name`, `email`, `password`, `nickname`, `birthday`, `age`, `country`, `bio` rows appear with blank values, `contact` is `email`, `experience` is `5`, `color` is `#e2231a`, `form_id` is `large-form`, while `languages`, `interests` and `terms` rows are omitted because nothing was selected/checked.
- Invalid email (e.g. 'not-an-email') produces `validity.typeMismatch = true` and blocks submission: clicking Submit leaves URL at /large_form, does not navigate, and keeps the invalid value. Edge email 'a@b' is considered valid by the browser. Out-of-range age 121 sets `rangeOverflow = true` (blocked), -1 sets `rangeUnderflow = true` (blocked), decimal 12.5 sets `stepMismatch = true` with default step 1 (blocked); age 0 and 120 are valid (`validity.valid = true`). Typing letters `abc` into the number input via keyboard results in an empty value. Validation messages observed: 'Please include an '@' in the email address...' and 'Value must be less than or equal to 120.' / 'Value must be greater than or equal to 0.' (browser-dependent text).
- Reset button restores control values to HTML defaults: text/date/age/bio empty, selects cleared, contact radio `email` checked, interests unchecked, experience value `5`, color `#e2231a`, terms unchecked. **Observed quirk**: native form reset does not fire the range `input` handler, so `#experience-value` keeps the last manually set number (e.g. '18') even though the slider value is back at '5', until the slider is changed again.

Playwright notes: labels 'Email', 'Password', 'Languages' and 'Favorite color' are not associated with their inputs (`for` missing), so target the relevant controls by `name`/`type` (`input[name="email"]`, `select[name="languages[]"]`). The 'Age' number input has no id or accessible label; use `input[name="age"]`. After Submit, wait for navigation (`page.waitForURL`/`waitForLoadState`) and assert on `#submitted-data`; to verify POST payload use `page.waitForRequest` before clicking. Each scenario starts from a fresh `page.goto('/large_form')`.

## Test Scenarios

### 1. Initial state and form controls

**Seed:** `e2e/seed.spec.ts`

#### 1.1. Fresh form defaults and field inventory

**File:** `e2e/large-form/initial-state.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/large_form.
    - expect: Page title is 'The Internet'.
    - expect: Heading level 3 'Large Form' is visible.
    - expect: Fieldset legends 'Account', 'Details', 'Preferences' and 'Terms' are visible in order.
    - expect: `#large-form` has `action="/large_form"` and `method="post"`, and `novalidate` is false.
  2. Check Account and Details defaults.
    - expect: `#first-name`, `#last-name`, `input[name="email"]`, `input[name="password"]`, `input[name="nickname"]`, `#birthday`, `input[name="age"]`, `#bio` are visible, enabled and empty.
    - expect: `input[name="nickname"]` has placeholder 'Nickname (optional)'.
    - expect: `#country` value is '' with options 'Choose a country', 'Argentina', 'Germany', 'India', 'United States' (values '', 'ar', 'de', 'in', 'us').
    - expect: `select[name="languages[]"]` is a multiple select with options 'English', 'German', 'Hindi', 'Spanish' and none selected.
  3. Check Preferences and Terms defaults.
    - expect: Radio `input[name="contact"][value="email"]` is checked; `phone` and `none` are unchecked.
    - expect: All three `input[name="interests[]"]` checkboxes (`testing`, `automation`, `devops`) are unchecked.
    - expect: `#experience` has min '0', max '30', value '5', and `#experience-value` shows '5'.
    - expect: `input[name="color"]` value is '#e2231a'.
    - expect: `#terms` is unchecked and has value 'accepted'.
    - expect: Hidden input `input[name="form_id"]` has value 'large-form'.
    - expect: Buttons 'Submit' (type submit, id `submit`) and 'Reset' (type reset) are visible and enabled.

#### 1.2. Range slider preview mirrors the input value and clamps to max

**File:** `e2e/large-form/experience-range.spec.ts`

**Steps:**
  1. Navigate to /large_form.
    - expect: `#experience` value is '5' and `#experience-value` text is '5'.
  2. Set `#experience` to '0' using `fill('0')`.
    - expect: `#experience` value is '0'.
    - expect: `#experience-value` text becomes '0'.
  3. Set `#experience` to '12' and then to '30'.
    - expect: After '12', `#experience` value is '12' and `#experience-value` shows '12'.
    - expect: After '30', `#experience` value is '30' and `#experience-value` shows '30'.
  4. Attempt to set `#experience` to '31' (one above max).
    - expect: `#experience` value is clamped to '30'.
    - expect: `#experience-value` shows '30'.

### 2. Successful submissions

**Seed:** `e2e/seed.spec.ts`

#### 2.1. Filling every field and submitting shows all submitted values

**File:** `e2e/large-form/submit-full-form.spec.ts`

**Steps:**
  1. Navigate to /large_form.
  2. Fill Account fields: First name 'Ada', Last name 'Lovelace', `input[name="email"]` 'ada@example.com', `input[name="password"]` 'Secret123!', Nickname 'ada'.
  3. Fill Details fields: Birthday '1815-12-10', Age '36', Country 'us' (United States), Languages 'English' and 'German' in the multiple select, About you 'First programmer'.
  4. Fill Preferences and Terms: select contact radio 'phone'; check interests 'testing' and 'devops'; set experience '20'; set color '#00ff00'; check `#terms`.
    - expect: `#experience-value` shows '20'.
    - expect: Only radio 'phone' is checked; checkboxes 'testing' and 'devops' are checked while 'automation' is unchecked.
  5. Capture the outgoing POST request and click 'Submit', waiting for navigation.
    - expect: A POST request to https://the-internet.herokuapp.com/large_form is made with content-type application/x-www-form-urlencoded.
    - expect: Request body includes `first_name=Ada`, `last_name=Lovelace`, `email=ada%40example.com`, `password=Secret123%21`, `nickname=ada`, `birthday=1815-12-10`, `age=36`, `country=us`, repeated `languages%5B%5D=English` and `languages%5B%5D=German`, `bio=First+programmer`, `contact=phone`, repeated `interests%5B%5D=testing` and `interests%5B%5D=devops`, `experience=20`, `color=%2300ff00`, `terms=accepted`, `form_id=large-form`.
  6. Inspect the response page.
    - expect: Response status is 200 and URL remains https://the-internet.herokuapp.com/large_form.
    - expect: Heading level 3 'Form Submitted' is visible.
    - expect: Table `#submitted-data` has headers 'Field' and 'Value'.
    - expect: Rows include `first_name` -> 'Ada', `last_name` -> 'Lovelace', `email` -> 'ada@example.com', `password` -> '**********', `nickname` -> 'ada', `birthday` -> '1815-12-10', `age` -> '36', `country` -> 'us', `languages` -> 'English, German', `bio` -> 'First programmer', `contact` -> 'phone', `interests` -> 'testing, devops', `experience` -> '20', `color` -> '#00ff00', `terms` -> 'accepted', `form_id` -> 'large-form'.

#### 2.2. Submitting an untouched form succeeds with defaults and blank optional values

**File:** `e2e/large-form/submit-empty-form.spec.ts`

**Steps:**
  1. Navigate to /large_form without changing any field.
  2. Click 'Submit' and wait for the response page.
    - expect: URL remains https://the-internet.herokuapp.com/large_form and response status is 200.
    - expect: No validation error appears; heading 'Form Submitted' is visible.
  3. Read the `#submitted-data` rows.
    - expect: Rows `first_name`, `last_name`, `email`, `password`, `nickname`, `birthday`, `age`, `country` and `bio` are present with empty values.
    - expect: Row `contact` is 'email', `experience` is '5', `color` is '#e2231a', `form_id` is 'large-form'.
    - expect: Rows `languages`, `interests` and `terms` are absent.
  4. Follow the 'Back to the form' link.
    - expect: Link points to `/large_form`; clicking returns to the form page with heading 'Large Form'.
    - expect: All fields are in their default empty state again (no submitted values are retained).

#### 2.3. Password is masked with one asterisk per character and back link returns to form

**File:** `e2e/large-form/password-masking-and-back-link.spec.ts`

**Steps:**
  1. Navigate to /large_form and fill `input[name="password"]` with 'abc' (3 characters).
  2. Click 'Submit' and wait for the response page.
    - expect: Heading 'Form Submitted' is visible.
    - expect: Table row for `password` shows '***' (three asterisks, matching the password length).
  3. Click the 'Back to the form' link.
    - expect: URL is https://the-internet.herokuapp.com/large_form.
    - expect: Heading level 3 'Large Form' is visible and `input[name="password"]` is empty.

#### 2.4. Multiple languages and mutually exclusive contact radios serialize correctly

**File:** `e2e/large-form/multi-select-and-radio-submit.spec.ts`

**Steps:**
  1. Navigate to /large_form.
    - expect: Default checked contact radio is 'email'.
  2. Select 'Hindi' and 'Spanish' in `select[name="languages[]"]`.
  3. Select contact radio 'none', then select radio 'phone'.
    - expect: After selecting 'phone', `input[name="contact"][value="phone"]` is checked and both 'email' and 'none' are unchecked.
  4. Check interests 'automation', then uncheck it and check 'testing'.
    - expect: Only 'testing' remains checked.
  5. Click 'Submit' and wait for the response page.
    - expect: Row `languages` shows 'Hindi, Spanish' (DOM option order, not click order).
    - expect: Row `contact` shows 'phone'.
    - expect: Row `interests` shows 'testing' only.

### 3. Validation and boundaries

**Seed:** `e2e/seed.spec.ts`

#### 3.1. Invalid email blocks submission until corrected

**File:** `e2e/large-form/invalid-email-validation.spec.ts`

**Steps:**
  1. Navigate to /large_form and fill `input[name="email"]` with 'not-an-email'.
    - expect: Input validity is invalid: `validity.valid` is false and `validity.typeMismatch` is true.
    - expect: `validationMessage` is non-empty and mentions '@'.
  2. Click 'Submit' and wait briefly.
    - expect: URL stays https://the-internet.herokuapp.com/large_form.
    - expect: Heading 'Form Submitted' is not visible.
    - expect: Email input still contains 'not-an-email' and `#large-form` is still displayed.
    - expect: The email input is among the form's `:invalid` controls.
  3. Replace email with 'ada@example.com' and click 'Submit'.
    - expect: Email input becomes valid (`validity.valid` is true).
    - expect: Response page shows 'Form Submitted' with row `email` -> 'ada@example.com'.
  4. Navigate fresh to /large_form, fill email with 'a@b' (minimal valid address) and submit.
    - expect: Email validity is true and submission succeeds.
    - expect: Response table row `email` shows 'a@b'.

#### 3.2. Age boundaries 0 and 120 are accepted

**File:** `e2e/large-form/age-boundaries-valid.spec.ts`

**Steps:**
  1. Navigate to /large_form and fill `input[name="age"]` with '0'.
    - expect: Input value is '0' and validity.valid is true (no rangeUnderflow).
  2. Click 'Submit' and wait for the response page.
    - expect: Heading 'Form Submitted' is visible with row `age` -> '0'.
  3. Navigate fresh to /large_form and fill age with '120'.
    - expect: Input value is '120' and validity.valid is true (no rangeOverflow).
  4. Click 'Submit' and wait for the response page.
    - expect: Heading 'Form Submitted' is visible with row `age` -> '120'.

#### 3.3. Out-of-range, decimal and non-numeric ages are rejected

**File:** `e2e/large-form/age-invalid-values.spec.ts`

**Steps:**
  1. Navigate to /large_form and fill `input[name="age"]` with '121'.
    - expect: `validity.valid` is false and `validity.rangeOverflow` is true.
    - expect: `validationMessage` is non-empty (observed: 'Value must be less than or equal to 120.').
  2. Click 'Submit' and wait briefly.
    - expect: URL stays /large_form and 'Form Submitted' is not visible; age is among `#large-form :invalid`.
  3. Fill age with '-1'.
    - expect: `validity.valid` is false and `validity.rangeUnderflow` is true.
    - expect: Clicking 'Submit' does not navigate away from /large_form.
  4. Fill age with '12.5'.
    - expect: `validity.valid` is false and `validity.stepMismatch` is true (default step is 1).
    - expect: Clicking 'Submit' is blocked (URL stays /large_form).
  5. Clear age, click it and type 'abc' with the keyboard.
    - expect: Input value stays empty because the number input rejects non-numeric characters.
  6. Fill age with '30' and click 'Submit'.
    - expect: Validity becomes true and response page shows 'Form Submitted' with row `age` -> '30'.

### 4. Reset behavior

**Seed:** `e2e/seed.spec.ts`

#### 4.1. Reset restores defaults and leaves the range preview stale until moved

**File:** `e2e/large-form/reset-behavior.spec.ts`

**Steps:**
  1. Navigate to /large_form and modify fields: First name 'X', email 'x@y.com', password 'p', nickname 'nick', Birthday '2000-01-02', Age '30', Country 'de', Languages 'Hindi', About you 'hello', contact radio 'none', interest 'automation', experience '18', color '#123456', check `#terms`.
    - expect: `#experience-value` shows '18'.
    - expect: Country value is 'de', contact checked value is 'none', terms is checked.
  2. Click the 'Reset' button.
    - expect: First name, email, password, nickname, Birthday, Age and About you values are empty.
    - expect: Country value is '' ('Choose a country') and Languages has no selected options.
    - expect: Contact radio 'email' is checked again; all interests checkboxes are unchecked.
    - expect: `#experience` value is back to '5'.
    - expect: Color value is back to '#e2231a' and `#terms` is unchecked.
    - expect: Quirk: `#experience-value` text still shows '18' (the native reset does not fire the range input handler).
  3. Set `#experience` to '7'.
    - expect: `#experience` value is '7' and `#experience-value` updates to '7'.
  4. Click 'Submit' with the reset defaults.
    - expect: Submission succeeds with row `contact` -> 'email', `experience` -> '5', `color` -> '#e2231a', `form_id` -> 'large-form', and `terms` row absent.
