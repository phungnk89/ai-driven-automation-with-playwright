# Dynamic Controls Test Plan

## Application Overview

Test the Dynamic Controls page at https://the-internet.herokuapp.com/dynamic_controls. The page title is 'The Internet', the main heading is an h4 'Dynamic Controls', and the intro paragraph reads 'This example demonstrates when elements (e.g., checkbox, input field, etc.) are changed asynchronously.' Two h4 subheaders 'Remove/add' and 'Enable/disable' separate two independent forms divided by an hr: form#checkbox-example and form#input-example. Checkbox form initial state: <div id='checkbox'><input type='checkbox' label='blah'> A checkbox</div> plus a button 'Remove'. The checkbox has no real accessible label (the label attribute is non-standard), so tests should target #checkbox-example input[type=checkbox] or getByRole('checkbox') and not rely on label association. Input form initial state: an unlabelled <input type='text' disabled style='width: 30%'> and a button 'Enable'. All changes are client-side and asynchronous with a fixed 3000 ms setTimeout, no network request occurs. On clicking either button the handler immediately: disables the button, removes any existing #message, and inserts a visible <div id='loading'>Wait for it... <img src='/img/ajax-loader.gif'></div> plus a <br> after the button. After ~3 seconds the controls toggle, the loading div remains in the DOM but is hidden (display:none), a <p id='message'> is inserted after the button, and the button is re-enabled with new text. Checkbox behavior: clicking 'Remove' leaves the checkbox visible during the wait, then removes #checkbox entirely, sets button text to 'Add' and message 'It's gone!'. Clicking 'Add' re-inserts <div><input type='checkbox' id='checkbox'> A checkbox</div> unchecked (any previously checked state is lost), sets button text to 'Remove' and message 'It's back!'. Because re-added markup moves id='checkbox' onto the input and leaves a wrapper div, each subsequent removal removes only the input and leaves an orphan empty-looking ' A checkbox' text div; tests should assert checkbox input count, not absence of the text. Input behavior: clicking 'Enable' leaves input disabled during the wait, then enables it (disabled removed), sets button text to 'Disable' and message 'It's enabled!'. Clicking 'Disable' leaves input enabled during the wait, then disables it, sets button text to 'Enable' and message 'It's disabled!'; the typed value is never cleared and persists across enable/disable cycles. During the 3 second wait the clicked button is disabled so a second immediate click cannot be dispatched. Reloading the page resets both forms to their initial states and clears messages/values/checkbox presence. Header/footer include 'Skip to content' (#content), home link '/', and footer links 'Elemental Selenium' and 'Sauce Labs'. Tests should use Playwright web-first assertions with a timeout comfortably above 3 seconds (e.g. expect(locator).toHaveText(..., { timeout: 6000 })) instead of fixed sleeps, scope every locator to #checkbox-example or #input-example, and start each scenario from a fresh page load. Scenarios are independent and can run in any order.

## Test Scenarios

### 1. Dynamic controls behavior

**Seed:** `e2e/seed.spec.ts`

#### 1.1. Initial state of both asynchronous forms

**File:** `e2e/dynamic-controls/initial-state.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/dynamic_controls.
    - expect: Page title is 'The Internet'.
    - expect: Heading level 4 'Dynamic Controls' is visible with the intro paragraph about elements changed asynchronously.
    - expect: Subheaders 'Remove/add' and 'Enable/disable' are visible.
    - expect: Header home link and footer links 'Elemental Selenium' and 'Sauce Labs' are visible.
  2. Inspect #checkbox-example.
    - expect: Exactly one checkbox input is present and unchecked.
    - expect: Text 'A checkbox' is visible next to the checkbox.
    - expect: Button reads 'Remove' and is enabled.
    - expect: No #message and no visible #loading element are present.
  3. Inspect #input-example.
    - expect: The text input is present, empty, and disabled.
    - expect: Button reads 'Enable' and is enabled.
    - expect: No #message and no visible #loading element are present.

#### 1.2. Remove checkbox shows loading then removes it

**File:** `e2e/dynamic-controls/remove-checkbox.spec.ts`

**Steps:**
  1. Navigate to /dynamic_controls and click the 'Remove' button in #checkbox-example.
    - expect: Immediately the button becomes disabled and still reads 'Remove'.
    - expect: A visible #loading element appears after the button containing text 'Wait for it...' and an img[src='/img/ajax-loader.gif'].
    - expect: The checkbox is still present during the wait.
    - expect: No #message is shown.
  2. Wait for the asynchronous change to complete (within ~3 seconds).
    - expect: The checkbox input is removed from the form (zero checkbox inputs in #checkbox-example).
    - expect: The button is re-enabled and now reads 'Add'.
    - expect: A #message element appears with text 'It's gone!'.
    - expect: #loading is hidden (not visible).

#### 1.3. Add checkbox when removed shows loading then restores it unchecked

**File:** `e2e/dynamic-controls/add-checkbox.spec.ts`

**Steps:**
  1. Navigate to /dynamic_controls and click 'Remove' in #checkbox-example.
    - expect: The loading indicator is shown and the button is disabled during the wait.
  2. Wait until the button reads 'Add' and the message 'It's gone!' is visible, then click 'Add'.
    - expect: Immediately the 'Add' button becomes disabled.
    - expect: The old 'It's gone!' message is removed.
    - expect: A visible #loading element with 'Wait for it...' appears again.
  3. Wait for the add operation to complete.
    - expect: Exactly one checkbox input is present in #checkbox-example and it is unchecked.
    - expect: Text 'A checkbox' is visible.
    - expect: The button is re-enabled and reads 'Remove'.
    - expect: #message shows 'It's back!' and #loading is hidden.

#### 1.4. Checkbox state is not preserved and repeated cycles keep working

**File:** `e2e/dynamic-controls/checkbox-repeated-cycles.spec.ts`

**Steps:**
  1. Navigate to /dynamic_controls, check the checkbox, then click 'Remove' and wait for completion.
    - expect: No checkbox input remains and button reads 'Add' with message 'It's gone!'.
  2. Click 'Add' and wait for completion.
    - expect: Exactly one checkbox input is present and it is unchecked (the previously checked state was lost).
    - expect: Button reads 'Remove' with message 'It's back!'.
  3. Repeat the Remove then Add cycle once more, waiting for each operation to complete.
    - expect: After Remove: zero checkbox inputs in #checkbox-example, button reads 'Add', message 'It's gone!' (orphan 'A checkbox' text may remain; do not assert its absence).
    - expect: After Add: exactly one unchecked checkbox input, button reads 'Remove', message 'It's back!'.

#### 1.5. Enable input shows loading then enables the text field

**File:** `e2e/dynamic-controls/enable-input.spec.ts`

**Steps:**
  1. Navigate to /dynamic_controls and click 'Enable' in #input-example.
    - expect: Immediately the button becomes disabled and still reads 'Enable'.
    - expect: A visible #loading element with text 'Wait for it...' and the ajax loader image appears after the button.
    - expect: The text input remains disabled during the wait.
    - expect: No #message is shown.
  2. Wait for the enable operation to complete.
    - expect: The text input becomes enabled.
    - expect: The button is re-enabled and reads 'Disable'.
    - expect: #message appears with text 'It's enabled!' and #loading is hidden.
  3. Type 'hello world' into the enabled input.
    - expect: The input accepts and displays 'hello world'.

#### 1.6. Disable input shows loading then disables it while preserving its value

**File:** `e2e/dynamic-controls/disable-input.spec.ts`

**Steps:**
  1. Navigate to /dynamic_controls, click 'Enable' and wait until the input is enabled and the button reads 'Disable'.
    - expect: Input is enabled and message 'It's enabled!' is visible.
  2. Type 'saved text' into the input, then click 'Disable'.
    - expect: Immediately the button becomes disabled and still reads 'Disable'.
    - expect: The previous message is removed.
    - expect: A visible #loading element appears and the input remains enabled during the wait.
  3. Wait for the disable operation to complete.
    - expect: The text input becomes disabled again.
    - expect: The input value is still 'saved text'.
    - expect: The button is re-enabled and reads 'Enable'.
    - expect: #message shows 'It's disabled!' and #loading is hidden.

#### 1.7. Repeated enable/disable cycles preserve the typed value

**File:** `e2e/dynamic-controls/input-repeated-cycles.spec.ts`

**Steps:**
  1. Navigate to /dynamic_controls, enable the input, wait for completion, type 'persist me', disable the input and wait for completion.
    - expect: Input is disabled with value 'persist me'.
    - expect: Button reads 'Enable' and message is 'It's disabled!'.
  2. Click 'Enable' again and wait for completion.
    - expect: Input is enabled and still contains 'persist me'.
    - expect: Button reads 'Disable' and message is 'It's enabled!'.
  3. Click 'Disable' again and wait for completion.
    - expect: Input is disabled and still contains 'persist me'.
    - expect: Button reads 'Enable' and message is 'It's disabled!'.

#### 1.8. Buttons are disabled during the wait and ignore repeated clicks

**File:** `e2e/dynamic-controls/disabled-during-wait.spec.ts`

**Steps:**
  1. Navigate to /dynamic_controls and click 'Remove' in #checkbox-example.
    - expect: The button is disabled immediately after the click.
    - expect: The visible #loading element appears exactly once.
  2. Attempt to activate the disabled button again immediately (for example via a forced click or keyboard Enter) while the wait is in progress.
    - expect: The button remains disabled and the form shows only one #loading element.
    - expect: No additional message or duplicate loading indicator is added.
  3. Wait for completion, then verify the final state.
    - expect: Checkbox is removed, button reads 'Add' and is enabled, message is 'It's gone!' (only one cycle was performed).
  4. Click 'Enable' in #input-example and immediately check the button.
    - expect: The 'Enable' button is disabled during the wait and the input stays disabled until the operation completes.

#### 1.9. Reloading the page resets both forms

**File:** `e2e/dynamic-controls/reload-resets-state.spec.ts`

**Steps:**
  1. Navigate to /dynamic_controls, remove the checkbox and wait for 'It's gone!', then enable the input, wait for 'It's enabled!', and type 'temporary'.
    - expect: Checkbox is absent with button 'Add' and message 'It's gone!'.
    - expect: Input is enabled with value 'temporary', button 'Disable' and message 'It's enabled!'.
  2. Reload the page (page.reload()).
    - expect: Checkbox input is present again, unchecked, with text 'A checkbox' and button 'Remove'.
    - expect: Input is empty, disabled, with button 'Enable'.
    - expect: No #message is present and no #loading element is visible in either form.
