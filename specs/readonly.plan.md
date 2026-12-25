# Read-only Inputs Test Plan

## Application Overview

Test the Read-only Inputs page at https://the-internet.herokuapp.com/readonly. The document title is 'The Internet' and the page heading is an h3 'Read-only Inputs'. The form `#readonly` (no action attribute, method 'get') contains four inputs in DOM order: (1) checkbox `#checkbox`, labelled by `<label for="checkbox">Text field is read-only</label>`; (2) text input `#textfield` with initial value 'I am editable' and no readonly attribute (editable); (3) text input `#always-readonly`, labelled 'Always read-only', with value 'You cannot change me', the `readonly` attribute present, enabled but not editable; (4) text input `#disabled`, labelled 'Disabled (not the same as read-only)', with value 'I am disabled' and the `disabled` attribute present (disabled true, readOnly false). An inline script on `#checkbox` toggles the text field: when checked it sets the `readonly` attribute on `#textfield` and sets its value to 'You cannot change me'; when unchecked it removes `readonly` and restores 'I am editable'. The checkbox does not alter `#always-readonly` or `#disabled`. The editable text field accepts keyboard typing (characters are inserted at the caret, e.g. 'I am editable' + 'XYZ' becomes 'I am editableXYZ') and `fill()` replaces its value; pressing Enter in the form does not submit or navigate and the URL remains https://the-internet.herokuapp.com/readonly. A read-only input can still receive focus on click (selection/caret exists) and is enabled, but keyboard typing, Backspace, and Playwright `fill()` do not change its value. The disabled input cannot be focused by clicking, is skipped by Tab, and rejects typing and `fill()`; `isEnabled()` and `isEditable()` are false. `#always-readonly` has `isEnabled()` true and `isEditable()` false; `#textfield` while checked has `isEditable()` false. Reload resets all state to the initial markup: checkbox unchecked, `#textfield` editable with 'I am editable', `#always-readonly` with 'You cannot change me' and readonly, `#disabled` with 'I am disabled' and disabled. Observed Tab order: 'Skip to content' link (`#content`), home link (aria-label 'The Internet: home', href '/'), `#checkbox`, `#textfield`, `#always-readonly`, then footer links 'Elemental Selenium' and 'Sauce Labs'; `#disabled` is skipped. Page links are the skip link, the home link, a hidden GitHub source-code image link, and the two footer external links. Playwright notes: assert state with `toHaveValue()`, `toBeEditable()`, `toBeDisabled()`, `toBeEnabled()`, and `toHaveAttribute('readonly', '')`; calling `fill()` on `#always-readonly` or `#disabled` times out because Playwright waits for an editable element, and `click()` on `#disabled` times out because it is not enabled, so use `force: true` or `evaluate` for focus attempts and keyboard typing for rejection checks. `getByLabel('Text field is read-only')` resolves to `#checkbox`; `getByLabel('Always read-only')` resolves to `#always-readonly` and clicking that label focuses the input; `getByLabel('Disabled (not the same as read-only)')` resolves to `#disabled` (clicking it fails as not enabled), so verify the disabled label using `label[for="disabled"]`. Each scenario starts from a fresh page load.

## Test Scenarios

### 1. Read-only Inputs

**Seed:** `e2e/seed.spec.ts`

#### 1.1. Initial state of the read-only form

**File:** `e2e/readonly/readonly-initial-state.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/readonly (fresh page load).
    - expect: Page title is 'The Internet'.
    - expect: Heading 'Read-only Inputs' is visible.
    - expect: The form `#readonly` is present and contains exactly four `input` elements.
  2. Inspect each input and its initial state.
    - expect: `#checkbox` is visible, enabled, unchecked, and associated with the label text 'Text field is read-only'.
    - expect: `#textfield` has value 'I am editable', has no `readonly` attribute, is editable and enabled.
    - expect: `#always-readonly` has value 'You cannot change me', has the `readonly` attribute, is enabled and not editable, and its label is 'Always read-only'.
    - expect: `#disabled` has value 'I am disabled', has the `disabled` attribute, is disabled and not editable, is not read-only (`readOnly` false), and its label is 'Disabled (not the same as read-only)'.

#### 1.2. Editable text field accepts typing and fill

**File:** `e2e/readonly/readonly-editable-input.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/readonly.
    - expect: `#textfield` has value 'I am editable' and is editable.
  2. Click `#textfield` and type 'XYZ' with the keyboard.
    - expect: `#textfield` is focused.
    - expect: `#textfield` value becomes 'I am editableXYZ' (typing inserts at the caret).
  3. Fill `#textfield` with 'Hello read-only page'.
    - expect: `#textfield` value is replaced with 'Hello read-only page'.
  4. Press Enter while focus is in `#textfield`.
    - expect: Page URL remains https://the-internet.herokuapp.com/readonly (no navigation or form submission).
    - expect: `#textfield` still contains 'Hello read-only page'.

#### 1.3. Clearing the editable text field and retyping

**File:** `e2e/readonly/readonly-clear-and-retype.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/readonly.
    - expect: `#textfield` has value 'I am editable'.
  2. Click `#textfield`, select all with ControlOrMeta+A, and press Backspace.
    - expect: `#textfield` value is empty ('').
    - expect: `#textfield` remains editable.
  3. Type 'fresh value' into the empty field.
    - expect: `#textfield` value becomes 'fresh value'.
  4. Clear the field with `fill('')`.
    - expect: `#textfield` value is empty again.
    - expect: Other inputs still show their initial values: `#always-readonly` is 'You cannot change me' and `#disabled` is 'I am disabled'.

#### 1.4. Checking the checkbox makes the text field read-only

**File:** `e2e/readonly/readonly-checkbox-locks-textfield.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/readonly.
    - expect: `#checkbox` is unchecked and `#textfield` is editable with value 'I am editable'.
  2. Check `#checkbox`.
    - expect: `#checkbox` is checked.
    - expect: `#textfield` value becomes 'You cannot change me'.
    - expect: `#textfield` has the `readonly` attribute and is no longer editable.
    - expect: `#always-readonly` value remains 'You cannot change me' and `#disabled` value remains 'I am disabled'.
  3. Click `#textfield`, type 'XYZ', and press Backspace.
    - expect: `#textfield` value remains 'You cannot change me'.
    - expect: `#textfield` still has the `readonly` attribute.

#### 1.5. Unchecking the checkbox restores the editable text field

**File:** `e2e/readonly/readonly-checkbox-restores-textfield.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/readonly.
    - expect: `#checkbox` is unchecked and `#textfield` has value 'I am editable'.
  2. Check `#checkbox`, then uncheck `#checkbox`.
    - expect: After checking, `#textfield` has value 'You cannot change me' and the `readonly` attribute.
    - expect: After unchecking, `#checkbox` is unchecked.
    - expect: `#textfield` value is restored to 'I am editable' and the `readonly` attribute is removed.
    - expect: `#textfield` is editable again and can be filled with 'edited after uncheck'.
    - expect: `#always-readonly` and `#disabled` still retain their original values and read-only/disabled states.

#### 1.6. Always read-only field rejects edits while remaining focusable

**File:** `e2e/readonly/readonly-always-readonly.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/readonly.
    - expect: `#always-readonly` has value 'You cannot change me', the `readonly` attribute, is enabled, and is not editable.
  2. Click `#always-readonly`.
    - expect: `#always-readonly` receives focus (document.activeElement is the input).
  3. Type 'XYZ', press Backspace, select all with ControlOrMeta+A, and type 'Z'.
    - expect: `#always-readonly` value remains 'You cannot change me' after every keypress.
    - expect: The input remains enabled and read-only.
  4. Verify the label association by clicking the 'Always read-only' label.
    - expect: `#always-readonly` receives focus from the label click.

#### 1.7. Disabled field cannot be focused, edited, or tabbed to

**File:** `e2e/readonly/readonly-disabled-input.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/readonly.
    - expect: `#disabled` has value 'I am disabled', is disabled, is not read-only (`readOnly` false), and is not editable.
  2. Attempt to click `#disabled` with `{ force: true }` and then type 'XYZ'.
    - expect: `#disabled` does not receive focus (document.activeElement is not the input).
    - expect: `#disabled` value remains 'I am disabled'.
  3. Focus `#textfield` and press Tab.
    - expect: Focus moves to `#always-readonly`; `#disabled` is skipped in the Tab order.
  4. Verify the disabled field's label text is present via `label[for="disabled"]`.
    - expect: Label text is 'Disabled (not the same as read-only)'.

#### 1.8. Reload resets checkbox-driven state and values

**File:** `e2e/readonly/readonly-reload-reset.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/readonly.
    - expect: `#checkbox` is unchecked and `#textfield` is editable with value 'I am editable'.
  2. Check `#checkbox` and fill `#textfield` if possible, then verify the locked state.
    - expect: `#checkbox` is checked, `#textfield` has value 'You cannot change me' and the `readonly` attribute.
  3. Reload the page.
    - expect: `#checkbox` is unchecked again.
    - expect: `#textfield` value is 'I am editable', has no `readonly` attribute, and is editable.
    - expect: `#always-readonly` value is 'You cannot change me' and it still has the `readonly` attribute.
    - expect: `#disabled` value is 'I am disabled' and it is still disabled.

#### 1.9. Tab order and label associations of the form controls

**File:** `e2e/readonly/readonly-tab-order-labels.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/readonly and press Tab repeatedly from the top of the page.
    - expect: First Tab focuses the 'Skip to content' link.
    - expect: Second Tab focuses the home link with aria-label 'The Internet: home'.
    - expect: Third Tab focuses `#checkbox`.
    - expect: Fourth Tab focuses `#textfield`.
    - expect: Fifth Tab focuses `#always-readonly`.
    - expect: `#disabled` never receives focus; subsequent Tab reaches footer links 'Elemental Selenium' and 'Sauce Labs'.
  2. Click the label 'Text field is read-only' (`label[for="checkbox"]`).
    - expect: `#checkbox` becomes checked and `#textfield` becomes read-only with value 'You cannot change me'.
  3. Click the same label again.
    - expect: `#checkbox` becomes unchecked and `#textfield` becomes editable with value 'I am editable'.
  4. Verify `getByLabel('Text field is read-only')` resolves to `#checkbox` and `getByLabel('Always read-only')` resolves to `#always-readonly`.
    - expect: Both label associations are present and unique.
