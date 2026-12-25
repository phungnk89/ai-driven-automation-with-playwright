# Native Dialog Test Plan

## Application Overview

Test the Native Dialog page at https://the-internet.herokuapp.com/dialog. The page demonstrates the native HTML <dialog> element and has a level-3 heading 'Native Dialog', two buttons ('Open modal dialog' #open-modal, 'Open non-modal dialog' #open-non-modal), a text field labeled 'A field on the page' (#page-input) and a status paragraph #result that starts as 'No dialog opened yet'. Modal: #open-modal sets modal.returnValue='' and calls showModal(), setting #result to 'Modal dialog is open'. #modal-dialog has accessible name 'Modal dialog' (aria-labelledby=modal-title), heading h4 'Modal dialog', text 'Pick an answer. Escape closes it without one.', a 'Your name' text input (#modal-name, name=name), and two submit buttons inside a form method=dialog: 'Confirm' (#modal-confirm, value=confirm) and 'Cancel' (#modal-cancel, value=cancel). On close, the return value is 'confirm' or 'cancel' (Escape leaves returnValue empty); if the dialog was closed with Escape it sets #result to 'Modal dialog closed with Escape', otherwise #result becomes 'Modal dialog closed with: <returnValue>' plus ' (name: <value>)' only when the name field is non-empty. The name input is NOT cleared when the dialog closes or reopens; it is cleared only by a page reload. While the modal is open the rest of the page is inert and focus stays inside the dialog. Non-modal: #open-non-modal calls show() and sets #result to 'Non-modal dialog is open'; #non-modal-dialog has accessible name 'Non-modal dialog', heading h4 'Non-modal dialog', text 'You can still use the page behind me.' and a 'Close' button (#non-modal-close) that calls close() and sets #result to 'Non-modal dialog closed'. The non-modal dialog does not block the page (the page field stays usable and editable) and Escape does not close it. Opening the modal resets the Escape flag; opening again after closing works normally. A page reload restores #result to 'No dialog opened yet', empties the name and page inputs and closes any open dialog. The page also has a 'Skip to content' link (#content), a home link '/', and footer links to Elemental Selenium and Sauce Labs. Playwright notes: these are DOM <dialog> elements, not JavaScript alert/confirm/prompt dialogs, so no page.on('dialog') handler is needed (and no 'dialog' event fires); locate them with getByRole('dialog', { name: 'Modal dialog' }) / { name: 'Non-modal dialog' }, use keyboard.press('Escape') for the Escape flow, and assert the exact #result text. Because the modal makes the background inert, clicks or typing on the page field while the modal is open are blocked by the dialog backdrop; verify this without long timeouts (e.g. short click timeout or Tab focus checks). Each scenario assumes a fresh page load and is independent.

## Test Scenarios

### 1. Modal dialog

**Seed:** `e2e/seed.spec.ts`

#### 1.1. Initial page state

**File:** `e2e/dialog/initial-state.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/dialog (baseURL + /dialog).
    - expect: Page title is 'The Internet'.
    - expect: Heading level 3 'Native Dialog' is visible.
    - expect: Buttons 'Open modal dialog' and 'Open non-modal dialog' are visible and enabled.
    - expect: Textbox 'A field on the page' (#page-input) is visible and empty.
    - expect: Paragraph #result shows exactly 'No dialog opened yet'.
    - expect: Neither the 'Modal dialog' nor the 'Non-modal dialog' element is visible (both <dialog> elements are closed).
  2. Inspect the page header and footer links.
    - expect: 'Skip to content' link targets '#content'.
    - expect: Home link 'The Internet: home' points to '/'.
    - expect: Footer links 'Elemental Selenium' and 'Sauce Labs' are visible.

#### 1.2. Open modal dialog blocks the page and keeps focus inside

**File:** `e2e/dialog/modal-open-blocks-page.spec.ts`

**Steps:**
  1. Navigate to /dialog.
    - expect: #result shows 'No dialog opened yet' and no dialog is visible.
  2. Click the 'Open modal dialog' button.
    - expect: Dialog with role 'dialog' and accessible name 'Modal dialog' becomes visible.
    - expect: Heading level 4 'Modal dialog' and text 'Pick an answer. Escape closes it without one.' are visible.
    - expect: Textbox 'Your name' is focused and visible with an empty value.
    - expect: Buttons 'Confirm' and 'Cancel' are visible.
    - expect: #result text changes to exactly 'Modal dialog is open'.
  3. Press Tab several times and try to move focus or type into the page field behind the modal.
    - expect: Keyboard focus remains trapped within the modal dialog.
    - expect: The page field 'A field on the page' cannot be focused or clicked while the modal is open (the modal backdrop blocks interaction); its value stays empty.
    - expect: The modal dialog remains open and #result is still 'Modal dialog is open'.

#### 1.3. Confirm closes the modal and reports the name entered

**File:** `e2e/dialog/modal-confirm-with-name.spec.ts`

**Steps:**
  1. Navigate to /dialog and click 'Open modal dialog'.
    - expect: The modal dialog is visible and #result shows 'Modal dialog is open'.
  2. Fill the 'Your name' field (#modal-name) with 'Ada'.
    - expect: The 'Your name' field value is 'Ada'.
  3. Click the 'Confirm' button.
    - expect: The modal dialog is no longer visible.
    - expect: #result shows exactly 'Modal dialog closed with: confirm (name: Ada)'.
    - expect: The page URL is still https://the-internet.herokuapp.com/dialog.
  4. Type 'hello' into the page field 'A field on the page'.
    - expect: The page field accepts input and has value 'hello' (page is interactive again after the modal closes).

#### 1.4. Confirm with an empty name omits the name suffix

**File:** `e2e/dialog/modal-confirm-empty-name.spec.ts`

**Steps:**
  1. Navigate to /dialog, click 'Open modal dialog' and leave the 'Your name' field empty.
    - expect: The modal dialog is visible and the 'Your name' field value is empty.
  2. Click the 'Confirm' button.
    - expect: The modal dialog closes.
    - expect: #result shows exactly 'Modal dialog closed with: confirm' (no ' (name: ...)' suffix).

#### 1.5. Cancel closes the modal with the cancel return value

**File:** `e2e/dialog/modal-cancel.spec.ts`

**Steps:**
  1. Navigate to /dialog and click 'Open modal dialog'.
    - expect: The modal dialog is visible.
  2. Fill the 'Your name' field with 'Grace', then click the 'Cancel' button.
    - expect: The modal dialog closes.
    - expect: #result shows exactly 'Modal dialog closed with: cancel (name: Grace)' (return value is 'cancel', not 'confirm').
  3. Reopen the modal by clicking 'Open modal dialog' and click 'Cancel' without editing the name.
    - expect: #result was 'Modal dialog is open' after reopening.
    - expect: After Cancel, the modal closes and #result shows 'Modal dialog closed with: cancel (name: Grace)'.

#### 1.6. Escape closes the modal without a return value

**File:** `e2e/dialog/modal-escape.spec.ts`

**Steps:**
  1. Navigate to /dialog, click 'Open modal dialog', and fill 'Your name' with 'Ada'.
    - expect: The modal dialog is visible and the name field value is 'Ada'.
  2. Press the Escape key (keyboard.press('Escape')).
    - expect: The modal dialog closes.
    - expect: #result shows exactly 'Modal dialog closed with Escape' (the typed name and return value are ignored).
    - expect: The page field 'A field on the page' is usable again.
  3. Click 'Open modal dialog' again, then click 'Confirm' without editing the name.
    - expect: The modal reopens and #result shows 'Modal dialog is open'.
    - expect: After Confirm the modal closes and #result shows 'Modal dialog closed with: confirm (name: Ada)' (the Escape state does not persist to the next open).

#### 1.7. Pressing Enter in the name field submits with Confirm

**File:** `e2e/dialog/modal-enter-key-submit.spec.ts`

**Steps:**
  1. Navigate to /dialog and click 'Open modal dialog'.
    - expect: The modal dialog is visible and the 'Your name' field is focused.
  2. Type 'Ada' in the 'Your name' field and press Enter.
    - expect: The modal dialog closes (form method=dialog submits via the default 'Confirm' button).
    - expect: #result shows exactly 'Modal dialog closed with: confirm (name: Ada)'.

#### 1.8. Name value persists across reopenings but resets on reload

**File:** `e2e/dialog/modal-name-persistence.spec.ts`

**Steps:**
  1. Navigate to /dialog, open the modal, type 'Ada' into 'Your name', click 'Cancel'.
    - expect: The modal closes and #result shows 'Modal dialog closed with: cancel (name: Ada)'.
  2. Click 'Open modal dialog' again and inspect the 'Your name' field.
    - expect: The modal reopens and #result shows 'Modal dialog is open'.
    - expect: The 'Your name' field still contains 'Ada' (the close handler does not clear the input).
  3. Reload the page, then click 'Open modal dialog'.
    - expect: Before reopening, #result shows 'No dialog opened yet' and no dialog is visible.
    - expect: After reopening, the 'Your name' field is empty (reload cleared it) and #result shows 'Modal dialog is open'.

### 2. Non-modal dialog

**Seed:** `e2e/seed.spec.ts`

#### 2.1. Open non-modal dialog leaves the page usable

**File:** `e2e/dialog/non-modal-open.spec.ts`

**Steps:**
  1. Navigate to /dialog and click 'Open non-modal dialog'.
    - expect: Dialog with role 'dialog' and accessible name 'Non-modal dialog' becomes visible.
    - expect: Heading level 4 'Non-modal dialog', text 'You can still use the page behind me.' and button 'Close' are visible.
    - expect: #result text changes to exactly 'Non-modal dialog is open'.
    - expect: The modal dialog is not open.
  2. While the non-modal dialog stays open, fill the page field 'A field on the page' with 'hello' and press Tab through focusable elements.
    - expect: The page field is clickable and accepts input; its value becomes 'hello' (the page behind remains interactive).
    - expect: The non-modal dialog remains visible and #result is still 'Non-modal dialog is open'.

#### 2.2. Close button dismisses the non-modal dialog and Escape does not

**File:** `e2e/dialog/non-modal-close-and-escape.spec.ts`

**Steps:**
  1. Navigate to /dialog and click 'Open non-modal dialog'.
    - expect: The non-modal dialog is visible and #result shows 'Non-modal dialog is open'.
  2. Press the Escape key.
    - expect: The non-modal dialog stays visible (#result remains 'Non-modal dialog is open'); Escape only closes modal dialogs.
  3. Click the 'Close' button inside the non-modal dialog.
    - expect: The non-modal dialog is no longer visible.
    - expect: #result shows exactly 'Non-modal dialog closed'.
    - expect: The page field is still visible and editable (its value is preserved).
  4. Click 'Open modal dialog' and then 'Confirm'.
    - expect: The modal dialog opens (its dialog is visible, #result shows 'Modal dialog is open').
    - expect: After Confirm the modal closes and #result shows 'Modal dialog closed with: confirm' (modal works normally after using the non-modal dialog).
