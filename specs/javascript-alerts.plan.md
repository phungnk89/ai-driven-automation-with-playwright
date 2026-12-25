# JavaScript Alerts Test Plan

## Application Overview

Test the JavaScript Alerts page at https://the-internet.herokuapp.com/javascript_alerts. Page title is 'The Internet', heading level 3 is 'JavaScript Alerts', and the intro paragraph reads 'Here are some examples of different JavaScript alerts which can be troublesome for automation'. A list holds three buttons in order: 'Click for JS Alert' (`onclick="jsAlert()"`), 'Click for JS Confirm' (`onclick="jsConfirm()"`) and 'Click for JS Prompt' (`onclick="jsPrompt()"`). Below them is heading level 4 'Result:' and an initially empty paragraph `p#result` styled `color: green` (computed rgb(0, 128, 0)); when empty its rendered height is 0, so do not assert it with `toBeVisible()` in the initial state — assert `toHaveText('')` instead. Header/footer include 'Skip to content' (#content), home link '/', and footer links 'Elemental Selenium' and 'Sauce Labs'. The inline script defines: `jsAlert()` calls `alert('I am a JS Alert')` and then unconditionally logs 'You successfully clicked an alert' (so the result text is the same whether the alert is accepted or dismissed); `jsConfirm()` calls `confirm('I am a JS Confirm')` and logs 'You clicked: ' + ('Ok' if accepted, 'Cancel' if dismissed); `jsPrompt()` calls `prompt('I am a JS prompt')` and logs 'You entered: ' + the returned value (`null` when dismissed, the entered string — possibly empty — when accepted). The `log(msg)` helper assigns `result.innerHTML = msg`. Verified dialog details: alert has `dialog.type() === 'alert'`, message 'I am a JS Alert', defaultValue ''; confirm has type 'confirm', message 'I am a JS Confirm', defaultValue ''; prompt has type 'prompt', message 'I am a JS prompt', defaultValue '' (empty string, no prefilled text). Verified result text: alert accept → 'You successfully clicked an alert'; alert dismiss → 'You successfully clicked an alert'; confirm accept → 'You clicked: Ok'; confirm dismiss → 'You clicked: Cancel'; prompt accept('hello') → 'You entered: hello'; prompt accept('') → 'You entered: ' (one trailing space after the colon); prompt accept('  spaced  ') → 'You entered:   spaced  ' (all leading/trailing spaces preserved, giving three spaces after the colon); prompt dismiss → 'You entered: null'. Because `log()` uses innerHTML, accepting the prompt with '<b>hi</b> & "q"' makes `#result` innerHTML exactly `You entered: <b>hi</b> &amp; "q"`, its textContent 'You entered: hi & "q"', and inserts a real `<b>` element inside `#result`. Each action overwrites the previous `#result` content, and a page reload resets `#result` to empty (innerHTML ''). Playwright notes: these are native JavaScript dialogs, not DOM elements, so they must be handled with `page.on('dialog', async dialog => { ... })` or `page.once('dialog', ...)` registered before clicking the button; `dialog.accept()` / `dialog.accept('text')` / `dialog.dismiss()` are async, and capturing `dialog.type()`, `dialog.message()`, `dialog.defaultValue()` works inside the handler. If no dialog listener is registered, Playwright auto-dismisses the dialog: alert produces 'You successfully clicked an alert', confirm produces 'You clicked: Cancel', prompt produces 'You entered: null', and the click still resolves. Dialogs are modal and the button click resolves only after the dialog is handled. Each scenario starts from a fresh navigation to /javascript_alerts and is independent.

## Test Scenarios

### 1. Page state, alert and confirm

**Seed:** `e2e/seed.spec.ts`

#### 1.1. Initial page state

**File:** `e2e/javascript-alerts/initial-state.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/javascript_alerts (baseURL + /javascript_alerts).
    - expect: Page title is 'The Internet'.
    - expect: Heading level 3 'JavaScript Alerts' is visible.
    - expect: Paragraph 'Here are some examples of different JavaScript alerts which can be troublesome for automation' is visible.
    - expect: Header 'Skip to content' (#content), home link and footer links 'Elemental Selenium' and 'Sauce Labs' are present.
  2. Inspect the buttons.
    - expect: Exactly three buttons are visible and enabled with texts 'Click for JS Alert', 'Click for JS Confirm' and 'Click for JS Prompt' in that order.
    - expect: Each button is inside its own list item.
  3. Inspect the result area.
    - expect: Heading level 4 'Result:' is visible.
    - expect: `#result` exists directly after the heading, has text '' and innerHTML ''.
    - expect: `#result` computed color is 'rgb(0, 128, 0)' and its rendered height is 0 (empty, yet attached to the DOM).
    - expect: No dialog has fired (no `dialog` event was observed).

#### 1.2. JS Alert shows its message and logs success on accept

**File:** `e2e/javascript-alerts/alert-accept.spec.ts`

**Steps:**
  1. Navigate to /javascript_alerts and register `page.once('dialog', ...)` to record dialog properties and call `dialog.accept()`.
    - expect: `#result` is initially empty.
  2. Click the 'Click for JS Alert' button.
    - expect: Exactly one dialog fires.
    - expect: dialog.type() is 'alert'.
    - expect: dialog.message() is 'I am a JS Alert'.
    - expect: dialog.defaultValue() is ''.
    - expect: `#result` text becomes exactly 'You successfully clicked an alert'.
    - expect: Page URL stays https://the-internet.herokuapp.com/javascript_alerts.

#### 1.3. JS Confirm accepted returns Ok

**File:** `e2e/javascript-alerts/confirm-accept.spec.ts`

**Steps:**
  1. Navigate to /javascript_alerts and register `page.once('dialog', ...)` to record properties and call `dialog.accept()`.
    - expect: `#result` is initially empty.
  2. Click the 'Click for JS Confirm' button.
    - expect: Exactly one dialog fires with type 'confirm', message 'I am a JS Confirm' and defaultValue ''.
    - expect: `#result` text becomes exactly 'You clicked: Ok'.
    - expect: Page URL stays /javascript_alerts.

#### 1.4. JS Confirm dismissed returns Cancel

**File:** `e2e/javascript-alerts/confirm-dismiss.spec.ts`

**Steps:**
  1. Navigate to /javascript_alerts and register `page.once('dialog', ...)` to record properties and call `dialog.dismiss()`.
    - expect: `#result` is initially empty.
  2. Click the 'Click for JS Confirm' button.
    - expect: Exactly one dialog fires with type 'confirm', message 'I am a JS Confirm' and defaultValue ''.
    - expect: `#result` text becomes exactly 'You clicked: Cancel'.
    - expect: Page URL stays /javascript_alerts and the page remains interactive.

### 2. Prompt handling

**Seed:** `e2e/seed.spec.ts`

#### 2.1. JS Prompt accepted with text logs the entered value

**File:** `e2e/javascript-alerts/prompt-accept-text.spec.ts`

**Steps:**
  1. Navigate to /javascript_alerts and register `page.once('dialog', ...)` to record properties and call `dialog.accept('hello')`.
    - expect: `#result` is initially empty.
  2. Click the 'Click for JS Prompt' button.
    - expect: Exactly one dialog fires with type 'prompt', message 'I am a JS prompt' and defaultValue ''.
    - expect: `#result` text becomes exactly 'You entered: hello'.
    - expect: Page URL stays https://the-internet.herokuapp.com/javascript_alerts.

#### 2.2. JS Prompt accepted with empty and whitespace text preserves the raw value

**File:** `e2e/javascript-alerts/prompt-accept-empty-whitespace.spec.ts`

**Steps:**
  1. Navigate to /javascript_alerts and register `page.once('dialog', ...)` to call `dialog.accept('')`.
    - expect: `#result` is initially empty.
  2. Click 'Click for JS Prompt'.
    - expect: The dialog has type 'prompt', message 'I am a JS prompt', defaultValue ''.
    - expect: `#result` text becomes exactly 'You entered: ' (with one trailing space and no extra text).
  3. Register another `page.once('dialog', ...)` to call `dialog.accept('  spaced  ')` and click 'Click for JS Prompt' again.
    - expect: `#result` text becomes exactly 'You entered:   spaced  ' (three spaces after the colon and two trailing spaces; the entered text is not trimmed).

#### 2.3. JS Prompt dismissed logs null

**File:** `e2e/javascript-alerts/prompt-dismiss.spec.ts`

**Steps:**
  1. Navigate to /javascript_alerts and register `page.once('dialog', ...)` to record properties and call `dialog.dismiss()`.
    - expect: `#result` is initially empty.
  2. Click the 'Click for JS Prompt' button.
    - expect: Exactly one dialog fires with type 'prompt', message 'I am a JS prompt' and defaultValue ''.
    - expect: `#result` text becomes exactly 'You entered: null'.
    - expect: Page URL stays /javascript_alerts.

#### 2.4. JS Prompt value is rendered as HTML via innerHTML

**File:** `e2e/javascript-alerts/prompt-html-markup.spec.ts`

**Steps:**
  1. Navigate to /javascript_alerts and register `page.once('dialog', ...)` to call `dialog.accept('<b>hi</b> & "q"')`.
    - expect: `#result` is initially empty.
  2. Click the 'Click for JS Prompt' button.
    - expect: The dialog type is 'prompt' with message 'I am a JS prompt' and defaultValue ''.
    - expect: `#result` textContent is exactly 'You entered: hi & "q"'.
    - expect: `#result` innerHTML is exactly `You entered: <b>hi</b> &amp; "q"`.
    - expect: `#result b` matches exactly one element with text 'hi' (the tags were interpreted, not escaped as text).

### 3. Sequential dialogs, overwriting and default handling

**Seed:** `e2e/seed.spec.ts`

#### 3.1. Sequential dialogs overwrite the result and reload clears it

**File:** `e2e/javascript-alerts/sequential-dialogs-reload.spec.ts`

**Steps:**
  1. Navigate to /javascript_alerts and register a persistent `page.on('dialog', ...)` handler that accepts alerts, dismisses confirms and accepts prompts with '42'.
    - expect: `#result` is initially empty.
  2. Click 'Click for JS Alert'.
    - expect: `#result` text is 'You successfully clicked an alert'.
  3. Click 'Click for JS Confirm'.
    - expect: `#result` text is overwritten to 'You clicked: Cancel'.
  4. Click 'Click for JS Prompt'.
    - expect: `#result` text is overwritten to 'You entered: 42'.
  5. Reload the page (`page.reload()`).
    - expect: `#result` text is '' and innerHTML is ''.
    - expect: All three buttons are still visible and enabled.

#### 3.2. Without a dialog listener Playwright auto-dismisses each dialog

**File:** `e2e/javascript-alerts/no-handler-auto-dismiss.spec.ts`

**Steps:**
  1. Navigate to /javascript_alerts without registering any `dialog` listener.
    - expect: `#result` is initially empty.
  2. Click 'Click for JS Alert' and wait for the click to resolve.
    - expect: The click resolves without hanging (Playwright auto-dismisses the dialog).
    - expect: `#result` text becomes 'You successfully clicked an alert' (alert result text is the same on dismiss).
  3. Click 'Click for JS Confirm'.
    - expect: The click resolves and `#result` text becomes 'You clicked: Cancel' (auto-dismiss treated as Cancel).
  4. Click 'Click for JS Prompt'.
    - expect: The click resolves and `#result` text becomes 'You entered: null' (auto-dismiss returns null).
    - expect: Page URL stays /javascript_alerts and all three buttons remain clickable.
