# Dropdown List Test Plan

## Application Overview

Test the Dropdown List page at https://the-internet.herokuapp.com/dropdown. The page contains only a level-3 heading 'Dropdown List' (no paragraphs, no buttons, no form) and a single native <select id="dropdown"> with three options: 'Please select an option' (value="", disabled, initially selected), 'Option 1' (value="1") and 'Option 2' (value="2"). The select is enabled, not multiple, has no name attribute, no associated <label>, no aria-label and belongs to no form. An inline onchange handler runs on every change: it removes the 'selected' attribute from all options and then sets selected="selected" on the option whose value equals event.target.value. Consequently, after choosing Option 1 or Option 2 the selected attribute moves off the placeholder and onto the chosen option; selecting another option moves it again (never accumulates). Initial state: select.value is '' and selectedIndex is 0 with 'Please select an option' displayed. The selection is purely client-side and transient: a page reload restores the placeholder as selected, and choosing an option causes no navigation, no request and no flash message. Playwright notes: drive the native select with page.selectOption('#dropdown', '1') / ({ label: 'Option 1' }) - selectOption fires a real change event so the inline handler runs and the selected attributes are updated (verified). Playwright waits for the requested option to exist and be enabled, so selecting the disabled placeholder (selectOption('') or selectOption({ label: 'Please select an option' })) or a nonexistent value ('3' / 'Option 3') does not fail fast - it times out. In negative tests use a short timeout (e.g. { timeout: 1500 }) with expect(...).rejects or Promise.race so the suite does not hang, and assert afterwards that select.value is unchanged. Keyboard: the select is focusable via Tab (focus order: 'Skip to content' skip link, then the home link, then #dropdown) and in Chromium headless typing 'o' while focused performs type-ahead selection of 'Option 1' and fires change (verified); native OS dropdown popups are outside the DOM and are not automated. Reading state: page.locator('#dropdown').inputValue() returns the value ('' / '1' / '2') and locator('#dropdown option:checked') or an evaluate over options' selected attribute verifies the page's attribute bookkeeping. Each scenario starts from a fresh page load and is independent.

## Test Scenarios

### 1. Dropdown selection

**Seed:** `e2e/seed.spec.ts`

#### 1.1. Initial page state

**File:** `e2e/dropdown/initial-state.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/dropdown (baseURL + /dropdown).
    - expect: Page title is 'The Internet'.
    - expect: Heading level 3 'Dropdown List' is visible.
    - expect: The page content has no paragraphs and exactly one <select> element.
    - expect: 'Skip to content' link (#content), home link 'The Internet: home' ('/') and footer links 'Elemental Selenium' and 'Sauce Labs' are visible.
  2. Inspect the #dropdown select element and its options.
    - expect: #dropdown is visible, enabled and not multiple.
    - expect: It has exactly 3 options in order: 'Please select an option' (value ''), 'Option 1' (value '1'), 'Option 2' (value '2').
    - expect: The first option 'Please select an option' is disabled and has the selected attribute.
    - expect: #dropdown value is '' and selectedIndex is 0 (the displayed text is 'Please select an option').
    - expect: #dropdown has no name attribute, no associated label and no aria-label.

#### 1.2. Select Option 1 by value

**File:** `e2e/dropdown/select-option-1.spec.ts`

**Steps:**
  1. Navigate to /dropdown and select the value '1' with page.selectOption('#dropdown', '1').
    - expect: #dropdown value is '1' and selectedIndex is 1.
    - expect: The selected option's text is 'Option 1'.
    - expect: The option with value '1' now has the selected attribute, while the placeholder option (value '') no longer has it.
    - expect: Options with value '2' still lacks the selected attribute.
    - expect: The page URL remains https://the-internet.herokuapp.com/dropdown (no navigation).
  2. Verify the selection is visible through the control.
    - expect: #dropdown is still visible and enabled, and its input value reads '1'.

#### 1.3. Changing selection moves the selected attribute between options

**File:** `e2e/dropdown/switch-options-selected-attribute.spec.ts`

**Steps:**
  1. Navigate to /dropdown and select Option 1 (selectOption('#dropdown', '1')).
    - expect: #dropdown value is '1' and only option[value='1'] has the selected attribute.
  2. Select Option 2 using its label (selectOption('#dropdown', { label: 'Option 2' })).
    - expect: #dropdown value is '2' and selectedIndex is 2.
    - expect: Only option[value='2'] has the selected attribute; option[value='1'] lost it (attributes are moved, not duplicated).
  3. Select Option 1 again by value.
    - expect: #dropdown value is '1' and displays 'Option 1'.
    - expect: Only option[value='1'] has the selected attribute; option[value='2'] and the placeholder have none.
    - expect: No request or navigation is triggered by changing the selection.

#### 1.4. Reload resets the selection to the placeholder

**File:** `e2e/dropdown/reload-resets-selection.spec.ts`

**Steps:**
  1. Navigate to /dropdown, select Option 2, and verify #dropdown value is '2'.
    - expect: #dropdown value is '2' and option[value='2'] has the selected attribute.
  2. Reload the page (page.reload()).
    - expect: Heading 'Dropdown List' is visible.
    - expect: #dropdown value is '' and selectedIndex is 0, showing 'Please select an option'.
    - expect: The placeholder option (value '') has the selected attribute again; options '1' and '2' do not (the selection is not persisted).
  3. After the reload, select Option 1 again.
    - expect: #dropdown value is '1' and option[value='1'] has the selected attribute (control remains functional after reload).

### 2. Keyboard and edge cases

**Seed:** `e2e/seed.spec.ts`

#### 2.1. Dropdown is keyboard focusable and type-ahead selects an option

**File:** `e2e/dropdown/keyboard-focus-typeahead.spec.ts`

**Steps:**
  1. Navigate to /dropdown and press Tab repeatedly, checking document.activeElement after each press.
    - expect: First Tab focuses the 'Skip to content' skip link (an <a> element).
    - expect: Second Tab focuses the home link.
    - expect: Third Tab focuses #dropdown (the select element) and the selection is still the placeholder (value '').
  2. With #dropdown focused, type the character 'o' (keyboard.press('o')) and inspect the selection.
    - expect: #dropdown value becomes '1' and selectedIndex becomes 1 (type-ahead selects the first option starting with 'o', 'Option 1').
    - expect: The change handler ran: option[value='1'] has the selected attribute and the placeholder no longer has it.
  3. Press ArrowDown then Enter while #dropdown stays focused.
    - expect: #dropdown retains a valid selected option among 'Option 1' / 'Option 2' (value is '1' or '2'); the placeholder remains disabled and not selected.
    - expect: The page URL stays /dropdown.

#### 2.2. Disabled placeholder cannot be re-selected (negative)

**File:** `e2e/dropdown/cannot-select-placeholder.spec.ts`

**Steps:**
  1. Navigate to /dropdown and select Option 1 so the current value is '1'.
    - expect: #dropdown value is '1'.
  2. Attempt page.selectOption('#dropdown', '') with a short timeout ({ timeout: 1500 }) and catch the rejection.
    - expect: The call rejects/times out because the placeholder option (value '') is disabled and Playwright waits for an enabled option.
    - expect: #dropdown value is still '1' and the selection was not changed.
  3. Attempt page.selectOption('#dropdown', { label: 'Please select an option' }, { timeout: 1500 }).
    - expect: The call rejects/times out for the same reason.
    - expect: #dropdown value is still '1' and option[value='1'] still holds the selected attribute.

#### 2.3. Nonexistent option value or label is rejected (negative)

**File:** `e2e/dropdown/nonexistent-option.spec.ts`

**Steps:**
  1. Navigate to /dropdown and select Option 2 (value '2').
    - expect: #dropdown value is '2'.
  2. Attempt page.selectOption('#dropdown', '3', { timeout: 1500 }) and page.selectOption('#dropdown', { label: 'Option 3' }, { timeout: 1500 }).
    - expect: Both calls reject/times out because no matching option exists.
    - expect: #dropdown value remains '2', selectedIndex remains 2 and the option list still has exactly 3 entries.

#### 2.4. Programmatic value change with a change event updates the selected attribute

**File:** `e2e/dropdown/programmatic-change.spec.ts`

**Steps:**
  1. Navigate to /dropdown and, in page.evaluate, set dropdown.value = '2' and dispatch new Event('change', { bubbles: true }) on #dropdown.
    - expect: #dropdown value is '2'.
    - expect: The inline onchange handler ran: option[value='2'] has the selected attribute, and options with values '' and '1' do not.
    - expect: The page URL remains /dropdown.

### 3. Page structure and state

**Seed:** `e2e/seed.spec.ts`

#### 3.1. Option list stays static and unchanged by selection

**File:** `e2e/dropdown/options-list-static.spec.ts`

**Steps:**
  1. Navigate to /dropdown and record all option values, texts and disabled flags.
    - expect: Exactly 3 options exist: ('', 'Please select an option', disabled), ('1', 'Option 1', enabled), ('2', 'Option 2', enabled).
  2. Select Option 1, then Option 2, then reload and record the options again.
    - expect: After each action the option count is still 3 and the values, texts and disabled flags are unchanged.
    - expect: No new options are added and the placeholder stays disabled throughout.

#### 3.2. Selecting an option does not submit or navigate

**File:** `e2e/dropdown/selection-side-effects-free.spec.ts`

**Steps:**
  1. Navigate to /dropdown, start recording document requests (page.on('request')) after load, then select Option 2.
    - expect: #dropdown value is '2' and the option shows 'Option 2'.
    - expect: No document navigation request is issued after the selection.
    - expect: The page URL remains https://the-internet.herokuapp.com/dropdown.
  2. Inspect the page structure and flash message region after selecting.
    - expect: The #flash-messages region is still empty (no message is displayed).
    - expect: The select is not inside a <form> element (select.form is null), so nothing is submitted.
    - expect: The heading 'Dropdown List' remains visible and the select remains enabled.
