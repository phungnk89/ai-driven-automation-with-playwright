# Inputs Test Plan

## Application Overview

Test the Inputs page at https://the-internet.herokuapp.com/inputs. Page title is 'The Internet' and heading level 3 is 'Inputs'. Inside `.example` there is a paragraph with text 'Number' and a single `<input type="number">` (no id, name, placeholder, aria-label, min, max, step, required, disabled or readonly attribute). The paragraph is not associated with the input: `getByLabel('Number')` matches 0 elements, so locate the field with `page.locator('input[type="number"]')` or `page.getByRole('spinbutton')` (exactly one match; accessibility snapshot is `- spinbutton`). At 1280x720 the input is about 469x32 px. It starts empty, `valueAsNumber` is NaN, `validity.valid` is true and it does not match `:invalid`. There is no `<form>` and no submit button; pressing Enter does not navigate and the URL stays /inputs. Values are not persisted: reload clears the input. Header/footer links are present ('Skip to content' #content, home link '/', footer 'Elemental Selenium' and 'Sauce Labs').

Live Chromium validation and typing behavior (default step is 1 because no `step` attribute is present): valid integers such as '42', '-10', '0', '007' (valueAsNumber 7), '+5' (normalized to value '5'), '-0' (valueAsNumber 0), '1e3', '1E3' (valueAsNumber 1000) and '1e2' (valueAsNumber 100) are accepted with `validity.valid === true`, `badInput === false`, `stepMismatch === false`. Leading/trailing spaces are stripped by fill (' 42 ' → '42', ' 7 ' → '7'), full-width digits '４２' and '4 2' typed with keyboard both yield '42'. Decimal or fractional values are accepted into the value but fail step validation because step is 1: filling '3.14' leaves value '3.14', valueAsNumber 3.14, `validity.valid === false`, `stepMismatch === true`, and `validationMessage` 'Please enter a valid value. The two nearest valid values are 3 and 4.'; '0.5' gives 'Please enter a valid value. The two nearest valid values are 0 and 1.'; '1e-2' and '1.5' similarly have stepMismatch true (1.5 message names 1 and 2); '1.0' has valueAsNumber 1 and is valid. `matches(':invalid')` is false initially and true after editing to '3.5'. Typing letters is filtered out: typing 'abc' into an empty field leaves value '' with valid true and badInput false; typing '12abc' yields '12'; typing 'abc12' yields '12'; typing 'abc' after '5' leaves '5'; `keyboard.insertText('abc')` after select-all yields ''. Playwright's `fill()` rejects non-numeric text — `fill('abc')`, `fill('.')`, `fill('-')`, `fill('e')`, `fill('1e')` and `fill('1,234')` throw `Cannot type text into input[type=number]` and leave the prior value unchanged. Incomplete/intermediate typing is represented by the browser as an empty value with `validity.badInput === true`, `validity.valid === false` and `validationMessage` 'Please enter a number.': typing '-' gives value '' badInput true (then typing '5' yields '-5' valid); '5' then 'e' gives '' badInput true (then '2' yields '5e2' with valueAsNumber 500 valid); '5' then '.' gives '' badInput true (then '5' yields '5.5' with stepMismatch true); typing '3.14' character by character passes through value '' (badInput true) after '.', then '3.1' after '1', then '3.14'. `fill('3.')` also produces value '' with badInput true. Typing a comma as decimal separator types '1,5' and yields value '1.5' (valueAsNumber 1.5, stepMismatch true); typing '1.2.3' yields '1.23' (stepMismatch true). Overflow/non-finite input: `fill('1e309')` and `fill('-1e309')` produce value '' with badInput true, valid false and message 'Please enter a number.'; '1e308' is valid with valueAsNumber 1e308; typing 'Infinity' or 'NaN' leaves value ''. Large integers are kept as text but converted to IEEE-754 doubles: '9007199254740993' keeps the value string but valueAsNumber is 9007199254740992 (valid), and '-9007199254740993' gives -9007199254740992. Arrow keys step by 1 from the default step: ArrowUp on empty gives '1', again '2', ArrowDown then '1'; on '2.5' ArrowUp gives '3' and ArrowDown gives '2'; on '1e2' ArrowUp gives '101'; on '0' ArrowDown gives '-1'; on '0.5' ArrowUp gives '1'; on '-1' ArrowDown gives '-2'. While the input is focused, `page.mouse.wheel(0, 100)` over it changes '5' to '4'. A lone '-' followed by Tab leaves value '' with badInput true and moves focus away; clicking back into the field and typing '5' then produces '-5' (the browser editor buffer keeps the pending sign). Playwright notes: use `fill()` for complete valid/invalid values and `pressSequentially()`/`keyboard.type()` for character-by-character intermediate states; expect `fill()` to throw for non-numeric text (catch/assert the error or use `pressSequentially`); read `input.inputValue()`, `valueAsNumber`, `validity.badInput`, `validity.stepMismatch`, `validity.valid` and `validationMessage` via `locator.evaluate(el => ...)`; no dialog or native popup is involved. Each scenario starts from a fresh navigation to /inputs and is independent.

## Test Scenarios

### 1. Initial state and accepted numeric formats

**Seed:** `e2e/seed.spec.ts`

#### 1.1. Initial page state and input attributes

**File:** `e2e/inputs/initial-state.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/inputs (baseURL + /inputs).
    - expect: Page title is 'The Internet'.
    - expect: Heading level 3 'Inputs' is visible.
    - expect: Paragraph text 'Number' is visible.
    - expect: Header/footer links 'Skip to content', home link, 'Elemental Selenium' and 'Sauce Labs' are present.
  2. Inspect the single input.
    - expect: Exactly one `input[type="number"]` / `getByRole('spinbutton')` exists and is visible and enabled.
    - expect: Its value is '' and `valueAsNumber` is NaN.
    - expect: `id`, `name`, `placeholder`, `aria-label`, `min`, `max` and `step` attributes are absent/empty; it is not required, disabled or readonly.
    - expect: `getByLabel('Number')` matches 0 elements (the paragraph is not a label).
    - expect: There is no form element on the page.
    - expect: `validity.valid` is true, `badInput` is false and the input does not match `:invalid` initially.

#### 1.2. Valid integers and sign normalization are accepted

**File:** `e2e/inputs/valid-integers.spec.ts`

**Steps:**
  1. Navigate to /inputs and fill the number input with '42'.
    - expect: Value is '42' and valueAsNumber is 42.
    - expect: validity.valid is true, badInput false, stepMismatch false and validationMessage ''.
  2. Fill '-10' and then '0'.
    - expect: '-10' is accepted with valueAsNumber -10 and validity.valid true.
    - expect: '0' is accepted with valueAsNumber 0 and validity.valid true.
  3. Fill '007', then '+5', then '-0'.
    - expect: '007' keeps value '007' with valueAsNumber 7 and validity.valid true.
    - expect: '+5' is normalized to value '5' with valueAsNumber 5 and validity.valid true.
    - expect: '-0' keeps value '-0' with valueAsNumber 0 (not -0) and validity.valid true.
  4. Fill ' 7 ' (surrounding spaces), then clear and type ' 42 ' with the keyboard.
    - expect: Fill normalizes ' 7 ' to '7' (valid); typing ' 42 ' yields value '42' (spaces ignored), also valid.
  5. Clear the field with fill('').
    - expect: Value is '' and valueAsNumber is NaN; validity.valid is true and badInput false.

#### 1.3. Scientific notation is accepted, including intermediate typing state

**File:** `e2e/inputs/scientific-notation.spec.ts`

**Steps:**
  1. Navigate to /inputs, fill the input with '1e3', then with '1E3', then with '1e2'.
    - expect: '1e3' keeps value '1e3' with valueAsNumber 1000 and validity.valid true.
    - expect: '1E3' keeps value '1E3' with valueAsNumber 1000 and validity.valid true.
    - expect: '1e2' keeps value '1e2' with valueAsNumber 100 and validity.valid true.
  2. Clear the input, focus it and type '1', 'e', '3' one character at a time with `page.keyboard.type`.
    - expect: After '1': value '1', valid true.
    - expect: After 'e': value '' with badInput true and validity.valid false (incomplete exponent is temporarily invalid).
    - expect: After '3': value '1e3', valueAsNumber 1000, badInput false and validity.valid true.
  3. Clear the input, focus it and type '5', 'e', '2' one character at a time.
    - expect: After 'e': value '' with badInput true.
    - expect: After '2': value '5e2' with valueAsNumber 500 and validity.valid true.

### 2. Validation and edge cases

**Seed:** `e2e/seed.spec.ts`

#### 2.1. Decimal values are retained but fail default step validation

**File:** `e2e/inputs/decimal-step-validation.spec.ts`

**Steps:**
  1. Navigate to /inputs and fill '3.14'.
    - expect: Value is '3.14' and valueAsNumber is 3.14.
    - expect: validity.valid is false, badInput is false and stepMismatch is true.
    - expect: validationMessage is 'Please enter a valid value. The two nearest valid values are 3 and 4.'.
    - expect: The input matches `:invalid` and not `:valid`.
  2. Fill '0.5'.
    - expect: Value '0.5' is retained with valueAsNumber 0.5, validity.valid false and stepMismatch true.
    - expect: validationMessage is 'Please enter a valid value. The two nearest valid values are 0 and 1.'.
  3. Fill '1.5' and then '1e-2'.
    - expect: '1.5' keeps value '1.5', stepMismatch true and validationMessage 'Please enter a valid value. The two nearest valid values are 1 and 2.'.
    - expect: '1e-2' keeps value '1e-2' with valueAsNumber 0.01, validity.valid false and stepMismatch true.
  4. Fill '1.0'.
    - expect: Value is retained as '1.0' with valueAsNumber 1, validity.valid true and stepMismatch false (value is an integer multiple of step 1).
  5. Reload, focus the empty input and type '1,5' (comma decimal separator).
    - expect: Value becomes '1.5' (comma converted to a dot) with valueAsNumber 1.5.
    - expect: validity.valid is false, badInput false and stepMismatch true.
  6. Reload, focus the empty input and type '1.2.3'.
    - expect: Value becomes '1.23' (second dot ignored) with valueAsNumber 1.23.
    - expect: validity.valid is false, stepMismatch true and validationMessage 'Please enter a valid value. The two nearest valid values are 1 and 2.'.
  7. Reload and call `fill('1,234')`.
    - expect: As with other non-numeric fill text, it rejects with 'Cannot type text into input[type=number]' and leaves the value empty.

#### 2.2. Letters and mixed alphanumeric input are filtered out

**File:** `e2e/inputs/letters-filtered.spec.ts`

**Steps:**
  1. Navigate to /inputs, focus the empty input and type 'abc'.
    - expect: Value remains '' (letters ignored).
    - expect: BadInput is false and validity.valid is true.
  2. Fill '5', press End and type 'abc'.
    - expect: Value remains '5' and validity.valid is true.
  3. Reload, focus the empty input and type '12abc'.
    - expect: Value becomes '12' with valueAsNumber 12 and validity.valid true (letters ignored).
  4. Reload, focus the empty input and type 'abc12'.
    - expect: Value becomes '12' with valueAsNumber 12 and validity.valid true.
  5. Reload, focus and call `keyboard.insertText('123')`, then select all (`ControlOrMeta+a`) and call `keyboard.insertText('abc')`.
    - expect: After inserting '123' the value is '123'.
    - expect: After replacing the selection with 'abc' the value is '' (inserted letters are rejected/ignored).

#### 2.3. Playwright fill rejects non-numeric text and keeps the previous value

**File:** `e2e/inputs/fill-rejects-nonnumeric.spec.ts`

**Steps:**
  1. Navigate to /inputs and fill the input with '42'.
    - expect: Value is '42' and validity.valid is true.
  2. Attempt `locator.fill('abc')`, then `fill('.')`, `fill('-')`, `fill('e')`, `fill('1e')` and `fill('1,234')` one at a time (catching errors).
    - expect: Each fill call rejects with an error message containing 'Cannot type text into input[type=number]'.
    - expect: After every failed fill, the input value is still '42' and validity.valid remains true.
  3. Call `fill('3.')` (catch/observe the result).
    - expect: Fill does not throw; the value becomes '' with badInput true, validity.valid false and validationMessage 'Please enter a number.'.
  4. Call `fill('1e309')`.
    - expect: Fill does not throw; value becomes '' with badInput true and validity.valid false.
  5. Call `fill('+5')` and then `fill(' 7 ')`.
    - expect: Value normalizes to '5' then '7', both valid.

#### 2.4. Incomplete numeric entry shows the badInput state

**File:** `e2e/inputs/incomplete-entry-badinput.spec.ts`

**Steps:**
  1. Navigate to /inputs, focus the empty input and type '-'.
    - expect: Value is '' (empty), badInput is true, validity.valid is false.
    - expect: validationMessage is 'Please enter a number.'.
  2. Type '5' next.
    - expect: Value becomes '-5' with valueAsNumber -5, badInput false and validity.valid true.
  3. Reload, focus the empty input, type '5' then '.'.
    - expect: After '.': value is '' with badInput true and validity.valid false.
    - expect: Type '5': value becomes '5.5' with valueAsNumber 5.5, badInput false, validity.valid false and stepMismatch true.
  4. Reload, focus the empty input and type '3', '.', '1', '4' one character at a time.
    - expect: After '3': value '3' and valid true.
    - expect: After '.': value '' with badInput true.
    - expect: After '1': value '3.1' with badInput false and validity.valid false (stepMismatch).
    - expect: After '4': value '3.14' with stepMismatch true and validationMessage naming 3 and 4.

#### 2.5. Overflow, non-finite and precision boundary values

**File:** `e2e/inputs/overflow-precision-boundaries.spec.ts`

**Steps:**
  1. Navigate to /inputs and fill '1e309', then '-1e309'.
    - expect: Each results in value '' with badInput true, validity.valid false and validationMessage 'Please enter a number.'.
  2. Fill '1e308'.
    - expect: Value is '1e308' with valueAsNumber 1e308, valid true and badInput false.
  3. Reload, focus the empty input and type 'Infinity', then reload and type 'NaN'.
    - expect: Both leave value '' with valid true and badInput false (letters are ignored).
  4. Fill '9007199254740993' and then '-9007199254740993'.
    - expect: The value string is preserved as '9007199254740993' and '-9007199254740993'.
    - expect: valueAsNumber is 9007199254740992 and -9007199254740992 respectively (precision limited to IEEE-754 double).
    - expect: Both are considered valid with stepMismatch false.

#### 2.6. Arrow key stepping and mouse wheel changes

**File:** `e2e/inputs/arrow-keys-wheel.spec.ts`

**Steps:**
  1. Navigate to /inputs, focus the empty input and press ArrowUp, ArrowUp, ArrowDown.
    - expect: First ArrowUp sets value '1'; second ArrowUp sets value '2'; ArrowDown sets value '1'.
  2. Fill '2.5' and press ArrowUp; then fill '2.5' and press ArrowDown.
    - expect: ArrowUp yields '3' (rounded up to the next step).
    - expect: ArrowDown yields '2' (rounded down to the step).
  3. Fill '1e2' and press ArrowUp.
    - expect: Value becomes '101'.
  4. Fill '0' and press ArrowDown; fill '0.5' and press ArrowUp; fill '-1' and press ArrowDown.
    - expect: Values become '-1', '1' and '-2' respectively.
  5. Fill '5' (input remains focused), move the mouse over the input and call `page.mouse.wheel(0, 100)`.
    - expect: The value changes to '4' (wheel over the focused number input steps the value).

### 3. Blur, Enter and reload behavior

**Seed:** `e2e/seed.spec.ts`

#### 3.1. Blur keeps value, Enter does not submit and reload resets the field

**File:** `e2e/inputs/blur-enter-reload.spec.ts`

**Steps:**
  1. Navigate to /inputs and fill the input with '42'.
    - expect: Value is '42'.
  2. Press Tab to move focus away, then inspect the input.
    - expect: Focus is no longer on the input and its value is still '42' (blur keeps the value).
  3. Focus the input, press Enter and wait briefly.
    - expect: Value is still '42', page URL is still https://the-internet.herokuapp.com/inputs and no navigation/submission occurs.
  4. Fill with '-', press Tab (blur), then click back into the input and type '5'.
    - expect: After Tab the value is '' with badInput true and validationMessage 'Please enter a number.' (the incomplete sign is not cleared to a number).
    - expect: After clicking back and typing '5', the value becomes '-5' with valueAsNumber -5 and validity.valid true (the pending sign is retained in the editor buffer).
  5. Reload the page (`page.reload()`).
    - expect: The input value is '' and valueAsNumber is NaN.
    - expect: validity.valid is true, badInput false and the input does not match `:invalid`.
