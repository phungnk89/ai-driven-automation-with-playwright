# Custom Dropdown Test Plan

## Application Overview

Test the Custom Dropdown page at https://the-internet.herokuapp.com/custom_dropdown (baseURL + `/custom_dropdown`). The page title is "The Internet". Inside `#content` (role=main) there is an `h3` heading "Custom Dropdown", a description paragraph ("This looks like a select list, but it is made of divs with ARIA roles. Select-list helpers don't work on it: click it, or focus it and use the arrow keys, Enter and Escape."), and a custom ARIA listbox built from `div`s. It is not a native `<select>`, so Playwright's `selectOption()` must not be used.

Structure: a label `div#fruit-label` with text "Fruit" (not a `<label>`; clicking it does nothing). The combobox is `div#fruit-combo.combo[role=combobox][tabindex=0]` with `aria-labelledby="fruit-label"` (accessible name "Fruit", so `getByRole('combobox', { name: 'Fruit' })` resolves to exactly one element), `aria-haspopup="listbox"`, `aria-expanded="false"`, `aria-controls="fruit-listbox"`, text "Choose a fruit", and initially no `aria-activedescendant` and no `data-value`. The listbox is `div#fruit-listbox.listbox[role=listbox][aria-labelledby="fruit-label"]` with the `hidden` attribute while closed. It always stays in the DOM and contains five `div[role=option]` children in DOM order, with no `tabindex` (not tabbable): `#fruit-apple` ("Apple", `data-value="apple"`), `#fruit-banana` ("Banana", `data-value="banana"`), `#fruit-cherry` ("Cherry (out of stock)", `data-value="cherry"`, `aria-disabled="true"`, no `disabled` attribute), `#fruit-mango` ("Mango", `data-value="mango"`) and `#fruit-orange` ("Orange", `data-value="orange"`). All options start with `aria-selected="false"`. A status paragraph `#result` starts as "Selected: nothing". Because the closed listbox is hidden, default role queries exclude it: `getByRole('listbox')` count is 0 and `getByRole('option')` count is 0 when closed, `getByRole('option', { includeHidden: true })` count is 5; when open, `getByRole('listbox', { name: 'Fruit' })` count is 1 and `getByRole('option')` count is 5 with the names above.

Mouse behavior (verified live): clicking the combobox toggles the listbox. Opening sets `aria-expanded="true"`, removes `hidden`, sets `aria-activedescendant` to the active option id and adds class `current` to that option only; with no selection the active option is Apple (`#fruit-apple`), with a selection it is the selected option. Clicking the combobox again closes without selecting. Clicking outside `#fruit-select` (e.g. the `h3` heading) closes the listbox and clears `aria-activedescendant` and `current`, preserving any existing selection. Clicking an enabled option sets that option's `aria-selected="true"` (all others `"false"`), sets the combobox text to the option label, sets `data-value` on the combobox, updates `#result` to `Selected: <value>` using the `data-value` not the label (e.g. "Selected: banana", "Selected: mango", "Selected: apple"), closes the listbox (hidden, `aria-expanded="false"`, no `aria-activedescendant`, no `current`) and returns focus to the combobox. Re-selecting the already selected option leaves state unchanged; selecting a different option moves `aria-selected` to it.

Disabled option (verified live): Cherry has `aria-disabled="true"` and no `disabled` attribute. Playwright treats `aria-disabled="true"` as disabled (`expect(cherry).toBeDisabled()` passes, `isEnabled()` returns false and `isDisabled()` returns true), so a normal `cherry.click()` waits for the option to become enabled and times out (verified 30s timeout, "element is not enabled"). To exercise it, use `click({ force: true })` or dispatch a click; force-clicking or dispatching a click on Cherry does not select it — the listbox stays open (`aria-expanded="true"`), the combobox text/`data-value` and `#result` are unchanged, all options keep `aria-selected="false"`, and `aria-activedescendant` stays on the previously active option.

Keyboard behavior (verified live): on the closed combobox, ArrowDown, ArrowUp, Enter and Space each open the listbox (with the active option equal to the selected option if a selection exists, otherwise `#fruit-apple`); Escape while closed is a no-op. While open, ArrowDown moves to the next enabled option and ArrowUp to the previous enabled option, both skipping Cherry and wrapping: from Apple the ArrowDown sequence is Banana → Mango → Orange → Apple → Banana, and ArrowUp from Apple is Orange → Mango → Banana. Arrow keys only change `aria-activedescendant` and the `current` class; they do not change `aria-selected`, combobox text, `data-value` or `#result`. Enter or Space selects the active option (same state changes as mouse select, focus remains on the combobox). Escape closes without changing the selection (`aria-selected`, combobox text, `data-value` and `#result` are preserved; `aria-activedescendant` and `current` are removed). Reopening after a selection makes the selected option active; the next ArrowDown moves to the option after it.

Focus, edge keys and reset (verified live): pressing Tab while the listbox is open moves focus to the footer link "Elemental Selenium" and leaves the listbox open (`aria-expanded="true"`, `hidden` removed, `aria-activedescendant` and `current` unchanged); Escape pressed while focus is on that footer link does not close it; a later outside click closes it. Programmatic blur also leaves the listbox open. Tab order from the top of the page is: skip link "Skip to content", home link (aria-label "The Internet: home"), combobox, "Elemental Selenium", "Sauce Labs"; options are never focused. Home, End and printable type-ahead characters do nothing while open (`aria-activedescendant` unchanged, e.g. typing "man" keeps Banana active and the combobox text unchanged); typing while closed does not open the listbox. `page.reload()` resets everything to the initial state after either mouse or keyboard selection. Page chrome: skip link `href="#content"`, home link `aria-label="The Internet: home"` with `href="/"`, footer links "Elemental Selenium" (https://elementalselenium.com/) and "Sauce Labs" (https://saucelabs.com/); the home link overlays the top-left corner (`elementFromPoint(5,5)` is the home link and clicking there navigates to `/`), so tests should click content such as the `h3` heading rather than raw top-left coordinates. All behaviors above were verified live in headless Chromium with Playwright 1.65.1 on 2026-12-20; no unverified assumptions are used in the scenarios below.

## Test Scenarios

### 1. Custom Dropdown

**Seed:** `e2e/seed.spec.ts`

#### 1.1. Initial state of the custom dropdown

**File:** `e2e/custom-dropdown/initial-state.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/custom_dropdown.
    - expect: Page title is "The Internet".
    - expect: Heading level 3 "Custom Dropdown" is visible.
    - expect: The description paragraph mentioning "divs with ARIA roles" is visible.
    - expect: The label div `#fruit-label` with text "Fruit" is visible.
  2. Inspect the combobox by role and name: `getByRole('combobox', { name: 'Fruit' })`.
    - expect: Exactly one combobox matches and it is visible and enabled.
    - expect: Its text is "Choose a fruit".
    - expect: It has `role="combobox"`, `tabindex="0"`, `aria-labelledby="fruit-label"`, `aria-haspopup="listbox"`, `aria-controls="fruit-listbox"` and `aria-expanded="false"`.
    - expect: It has no `aria-activedescendant` attribute and no `data-value` attribute.
  3. Inspect the closed listbox state.
    - expect: `#fruit-listbox` is attached in the DOM with the `hidden` attribute and is not visible.
    - expect: `getByRole('listbox')` count is 0 and `getByRole('option')` count is 0.
    - expect: `getByRole('option', { includeHidden: true })` count is 5 with names in DOM order: "Apple", "Banana", "Cherry (out of stock)", "Mango", "Orange".
    - expect: All five options have `aria-selected="false"` and no `tabindex`.
    - expect: "Cherry (out of stock)" has `aria-disabled="true"` and no `disabled` attribute.
    - expect: `#result` text is exactly "Selected: nothing".

#### 1.2. Open and close the dropdown with the mouse

**File:** `e2e/custom-dropdown/mouse-open-close.spec.ts`

**Steps:**
  1. Navigate to /custom_dropdown and click the combobox `getByRole('combobox', { name: 'Fruit' })`.
    - expect: `getByRole('listbox', { name: 'Fruit' })` becomes visible and `#fruit-listbox` no longer has the `hidden` attribute.
    - expect: The combobox has `aria-expanded="true"` and `aria-activedescendant="fruit-apple"`.
    - expect: `getByRole('option')` count is 5 and the option names are "Apple", "Banana", "Cherry (out of stock)", "Mango", "Orange".
    - expect: Apple has class `current` and no other option has class `current`.
    - expect: No option has `aria-selected="true"` and `#result` is still "Selected: nothing".
  2. Click the combobox again.
    - expect: The listbox is hidden (`getByRole('listbox')` count is 0, `#fruit-listbox` has `hidden`).
    - expect: The combobox has `aria-expanded="false"`, no `aria-activedescendant` attribute, and text "Choose a fruit".
    - expect: No option has class `current`, no option has `aria-selected="true"`, and `#result` is "Selected: nothing".
  3. Click the combobox to open it again, then click the heading "Custom Dropdown" (outside `#fruit-select`).
    - expect: The listbox closes: `aria-expanded="false"`, `#fruit-listbox` has `hidden`, and `getByRole('option')` count is 0.
    - expect: The combobox has no `aria-activedescendant` attribute and no option has class `current`.
    - expect: The combobox text is still "Choose a fruit" and `#result` is still "Selected: nothing".
  4. Click the label div `#fruit-label` ("Fruit").
    - expect: The listbox remains hidden and the combobox keeps `aria-expanded="false"` (clicking the label does not open the listbox).

#### 1.3. Select and change the fruit with the mouse

**File:** `e2e/custom-dropdown/mouse-select.spec.ts`

**Steps:**
  1. Navigate to /custom_dropdown, click the combobox, then click `getByRole('option', { name: 'Banana' })`.
    - expect: The combobox text becomes "Banana" and it has `data-value="banana"`.
    - expect: The listbox is hidden, the combobox has `aria-expanded="false"`, and it has no `aria-activedescendant` attribute.
    - expect: `#result` text is exactly "Selected: banana" (uses the option's data-value, not its label).
    - expect: Banana has `aria-selected="true"` and all other options have `aria-selected="false"`.
    - expect: Focus is on the combobox `#fruit-combo`.
  2. Click the combobox again, then click `getByRole('option', { name: 'Mango' })`.
    - expect: On reopen, the combobox has `aria-activedescendant="fruit-banana"` and Banana has class `current`.
    - expect: After clicking Mango, the combobox text becomes "Mango" and it has `data-value="mango"`.
    - expect: The listbox is hidden and the combobox has `aria-expanded="false"` and no `aria-activedescendant` attribute.
    - expect: `#result` text is exactly "Selected: mango".
    - expect: Mango has `aria-selected="true"`, Banana has `aria-selected="false"`, and the other three options have `aria-selected="false"`.
    - expect: Focus is back on the combobox `#fruit-combo`.
  3. Click the combobox, then click `getByRole('option', { name: 'Mango' })` again.
    - expect: The state is unchanged: combobox text "Mango", `data-value="mango"`, `#result` "Selected: mango".
    - expect: Mango is still the only option with `aria-selected="true"`.
    - expect: The listbox is hidden and the combobox has `aria-expanded="false"`.

#### 1.4. Open and close the dropdown with the keyboard

**File:** `e2e/custom-dropdown/keyboard-open-close.spec.ts`

**Steps:**
  1. Navigate to /custom_dropdown, focus `getByRole('combobox', { name: 'Fruit' })`, and press ArrowDown.
    - expect: The listbox becomes visible and the combobox has `aria-expanded="true"`.
    - expect: The combobox has `aria-activedescendant="fruit-apple"` and Apple has class `current`.
    - expect: `#result` is still "Selected: nothing".
  2. Press Escape.
    - expect: The listbox is hidden and the combobox has `aria-expanded="false"`.
    - expect: The combobox has no `aria-activedescendant` attribute and no option has class `current`.
    - expect: The combobox text is "Choose a fruit" and `#result` is "Selected: nothing".
  3. With the combobox focused, press Space, then press Escape.
    - expect: Space opens the listbox: visible, `aria-expanded="true"`, `aria-activedescendant="fruit-apple"`, Apple has class `current`.
    - expect: After Escape the listbox is hidden, `aria-expanded="false"`, and there is no `aria-activedescendant` and no `current` class.
  4. With the combobox focused, press Enter, then press Escape.
    - expect: Enter opens the listbox (`aria-expanded="true"`, `aria-activedescendant="fruit-apple"`, Apple `current`).
    - expect: Enter does not change the selection: combobox text "Choose a fruit", `#result` "Selected: nothing", no option `aria-selected="true"`.
    - expect: After Escape the listbox is hidden, `aria-expanded="false"`, and there is no `aria-activedescendant` and no `current` class.
  5. With the combobox focused, press ArrowUp, then press Escape.
    - expect: ArrowUp opens the listbox with `aria-expanded="true"` and `aria-activedescendant="fruit-apple"` (the first option, not Orange).
    - expect: After Escape the listbox is hidden, `aria-expanded="false"`, and there is no `aria-activedescendant` and no `current` class.
  6. With the listbox closed and the combobox focused, press Escape.
    - expect: Nothing changes: listbox hidden, `aria-expanded="false"`, combobox text "Choose a fruit", `#result` "Selected: nothing", no `aria-activedescendant`.

#### 1.5. Arrow navigation skips the disabled option and wraps

**File:** `e2e/custom-dropdown/keyboard-navigation.spec.ts`

**Steps:**
  1. Navigate to /custom_dropdown, focus the combobox, and press ArrowDown to open the listbox.
    - expect: The combobox has `aria-activedescendant="fruit-apple"` and Apple has class `current`.
  2. Press ArrowDown six times, checking `aria-activedescendant` after each press.
    - expect: The six active options in order are `fruit-banana`, `fruit-mango`, `fruit-orange`, `fruit-apple`, `fruit-banana`, `fruit-mango` (Cherry is skipped and navigation wraps from Orange back to Apple).
    - expect: After each press, the active option (and only that option) has class `current`.
    - expect: `fruit-cherry` never becomes `aria-activedescendant` and never has class `current`.
    - expect: No option has `aria-selected="true"`, the combobox text stays "Choose a fruit", and `#result` stays "Selected: nothing".
  3. With `aria-activedescendant="fruit-mango"`, press ArrowUp three times.
    - expect: The three active options in order are `fruit-banana`, `fruit-apple`, `fruit-orange` (Cherry is skipped and navigation wraps from Apple back to Orange).
    - expect: No option has `aria-selected="true"`, the combobox text stays "Choose a fruit", and `#result` stays "Selected: nothing".
  4. Press ArrowDown twenty more times, recording `aria-activedescendant` after each press.
    - expect: Every recorded value is one of `fruit-apple`, `fruit-banana`, `fruit-mango`, `fruit-orange`.
    - expect: `fruit-cherry` is never recorded as `aria-activedescendant` and never gains class `current`.

#### 1.6. Keyboard selection with Enter and Space, and Escape preserves selection

**File:** `e2e/custom-dropdown/keyboard-select.spec.ts`

**Steps:**
  1. Navigate to /custom_dropdown, focus the combobox, press ArrowDown to open (active Apple), then press Enter.
    - expect: The combobox text becomes "Apple" and it has `data-value="apple"`.
    - expect: `#result` text is exactly "Selected: apple".
    - expect: Apple has `aria-selected="true"` and all other options have `aria-selected="false"`.
    - expect: The listbox is hidden, the combobox has `aria-expanded="false"` and no `aria-activedescendant` attribute, and no option has class `current`.
    - expect: Focus remains on the combobox `#fruit-combo`.
  2. Press ArrowDown (reopens with active Apple), press ArrowDown again (active Banana), then press Space.
    - expect: The combobox has `aria-activedescendant="fruit-banana"` before Space is pressed.
    - expect: After Space, the combobox text becomes "Banana" and it has `data-value="banana"`.
    - expect: `#result` text is exactly "Selected: banana".
    - expect: Banana has `aria-selected="true"`, Apple has `aria-selected="false"`, and all other options have `aria-selected="false"`.
    - expect: The listbox is hidden, `aria-expanded="false"`, no `aria-activedescendant`, and focus is on the combobox `#fruit-combo`.
  3. Press ArrowDown to reopen (active Banana), press ArrowDown once more (active Mango), then press Escape.
    - expect: Before Escape, `aria-activedescendant="fruit-mango"` and Mango has class `current`.
    - expect: After Escape, the listbox is hidden, `aria-expanded="false"`, the combobox has no `aria-activedescendant`, and no option has class `current`.
    - expect: The selection is unchanged: combobox text "Banana", `data-value="banana"`, `#result` "Selected: banana", Banana is the only option with `aria-selected="true"`.
  4. With the combobox focused and the listbox closed, press Enter.
    - expect: The listbox opens with `aria-expanded="true"` and `aria-activedescendant="fruit-banana"` (the selected option).
    - expect: The selection is unchanged: combobox text "Banana", `#result` "Selected: banana", Banana is the only option with `aria-selected="true"`.
  5. Press ArrowDown (active Mango) and then Enter.
    - expect: `aria-activedescendant="fruit-mango"` before Enter.
    - expect: The combobox text becomes "Mango" and it has `data-value="mango"`.
    - expect: `#result` text is exactly "Selected: mango".
    - expect: Mango is the only option with `aria-selected="true"` and Banana has `aria-selected="false"`.
    - expect: The listbox is hidden, `aria-expanded="false"`, no `aria-activedescendant`, and focus is on the combobox `#fruit-combo`.

#### 1.7. Disabled "Cherry (out of stock)" option cannot be selected

**File:** `e2e/custom-dropdown/disabled-option.spec.ts`

**Steps:**
  1. Navigate to /custom_dropdown, click the combobox, and inspect `getByRole('option', { name: 'Cherry (out of stock)' })`.
    - expect: The option is visible, has `aria-disabled="true"`, and has no `disabled` attribute.
    - expect: `expect(cherry).toBeDisabled()` passes and `cherry.isEnabled()` is false.
    - expect: `getByRole('option', { name: 'Apple' })` has `isDisabled()` false and `isEnabled()` true.
  2. Force-click Cherry with `cherry.click({ force: true })` (a plain `click()` cannot complete because Playwright considers the option disabled and waits for it to become enabled).
    - expect: No selection is made: combobox text stays "Choose a fruit", it has no `data-value` attribute, and `aria-activedescendant` remains `fruit-apple`.
    - expect: `#result` stays "Selected: nothing" and all five options have `aria-selected="false"`.
    - expect: The listbox stays open: `aria-expanded="true"` and `#fruit-listbox` is visible.
  3. Click the heading "Custom Dropdown" (outside `#fruit-select`).
    - expect: The listbox closes (`aria-expanded="false"`, `#fruit-listbox` hidden).
    - expect: The combobox text is still "Choose a fruit" and `#result` is still "Selected: nothing".
  4. Reopen the combobox and press ArrowDown twenty times.
    - expect: `aria-activedescendant` only ever takes the values `fruit-apple`, `fruit-banana`, `fruit-mango` and `fruit-orange`; it is never `fruit-cherry`.
    - expect: `#result` remains "Selected: nothing" and no option has `aria-selected="true"`.
  5. Press Escape, open the listbox with the mouse, click `getByRole('option', { name: 'Banana' })`, reopen the combobox, and press ArrowUp.
    - expect: Before ArrowUp, the combobox text is "Banana", `data-value="banana"`, `#result` "Selected: banana" and `aria-activedescendant="fruit-banana"`.
    - expect: After ArrowUp, `aria-activedescendant="fruit-apple"` (Cherry is skipped in reverse) and `#result` remains "Selected: banana".

#### 1.8. Focus behavior, unhandled keys and type-ahead

**File:** `e2e/custom-dropdown/focus-unhandled-keys.spec.ts`

**Steps:**
  1. Navigate to /custom_dropdown and press Tab six times from the initial page load, recording the focused element each time.
    - expect: The first four focused elements are the "Skip to content" link, the "The Internet: home" link (aria-label), the combobox `#fruit-combo` ("Choose a fruit") and the "Elemental Selenium" footer link.
    - expect: The fifth focused element is the "Sauce Labs" footer link (document focus returns to BODY afterwards).
    - expect: No `#fruit-apple`, `#fruit-banana`, `#fruit-cherry`, `#fruit-mango` or `#fruit-orange` option ever receives focus.
  2. Click the combobox to open the listbox, then press Tab.
    - expect: Focus moves to the "Elemental Selenium" footer link.
    - expect: The listbox stays open: `aria-expanded="true"`, `#fruit-listbox` has no `hidden` attribute, `aria-activedescendant="fruit-apple"`, and Apple has class `current`.
  3. Press Escape while focus is on the footer link.
    - expect: The listbox stays open (`aria-expanded="true"`, `#fruit-listbox` visible).
  4. Click the heading "Custom Dropdown".
    - expect: The listbox closes (`aria-expanded="false"`, `#fruit-listbox` hidden, no `aria-activedescendant`, no `current` class).
  5. Focus the combobox, press ArrowDown (open, active Apple), press ArrowDown (active Banana), then press Home, End, and type "man".
    - expect: After Home, `aria-activedescendant` is still `fruit-banana`.
    - expect: After End, `aria-activedescendant` is still `fruit-banana`.
    - expect: After typing "man", `aria-activedescendant` is still `fruit-banana`, the combobox text is still "Choose a fruit", and `#result` is still "Selected: nothing".
    - expect: No option has `aria-selected="true"`.
  6. Press Escape to close, then type "ban" while the combobox is focused.
    - expect: The listbox stays closed (`aria-expanded="false"`, `#fruit-listbox` hidden).
    - expect: The combobox text is "Choose a fruit" and `#result` is "Selected: nothing".

#### 1.9. Reload resets the dropdown state

**File:** `e2e/custom-dropdown/reload-reset.spec.ts`

**Steps:**
  1. Navigate to /custom_dropdown, open the combobox, and click `getByRole('option', { name: 'Orange' })`.
    - expect: The combobox text is "Orange" with `data-value="orange"`.
    - expect: `#result` is "Selected: orange" and Orange is the only option with `aria-selected="true"`.
    - expect: The listbox is hidden and the combobox has `aria-expanded="false"`.
  2. Reload the page (`page.reload()`).
    - expect: The combobox text is "Choose a fruit" and it has no `data-value` attribute.
    - expect: The combobox has `aria-expanded="false"` and no `aria-activedescendant` attribute.
    - expect: `#fruit-listbox` is in the DOM with the `hidden` attribute and `getByRole('option')` count is 0.
    - expect: All five options (via `includeHidden: true`) have `aria-selected="false"` and no option has class `current`.
    - expect: `#result` text is "Selected: nothing".
  3. Focus the combobox, press ArrowDown, press ArrowDown twice, and press Enter to select Mango with the keyboard; then reload the page again.
    - expect: Before the second reload, the combobox text is "Mango", `data-value="mango"`, `#result` is "Selected: mango", and Mango is the only option with `aria-selected="true"`.
    - expect: After the second reload, the combobox text is "Choose a fruit" with no `data-value`, `aria-expanded="false"` and no `aria-activedescendant`.
    - expect: `getByRole('option')` count is 0, all hidden options have `aria-selected="false"`, and `#result` is "Selected: nothing".
