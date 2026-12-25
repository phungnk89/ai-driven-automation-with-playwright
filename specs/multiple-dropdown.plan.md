# Multiple Select Dropdown List Test Plan

## Application Overview

Test the Multiple Select Dropdown List page at https://the-internet.herokuapp.com/multiple_dropdown. The page contains `<h3>Multiple Select Dropdown List</h3>`, an instruction paragraph 'Hold Ctrl (Cmd on a Mac) or Shift to select more than one option.', and a single `<select id="multiple-dropdown" multiple>` inside `div.example`. The select has no `name`, no `id` on any option, no form wrapper (`document.forms.length === 0`), and there is no submit button, result area, or server-side persistence. Selecting options never changes the page URL (remains https://the-internet.herokuapp.com/multiple_dropdown) and reloading the page clears all selections.

Live-verified structure and behavior:
- Exactly four options in DOM order: text 'Option 1' value '1', 'Option 2' value '2', 'Option 3' value '3', 'Option 4' value '4'. Initially none are selected, `select.value` is '' (empty), `selectedIndex` is -1, `selectedOptions.length` is 0, and no option has the `selected` attribute.
- An inline `onchange` handler syncs the `selected` attribute for every option on each change: selected options get `selected="selected"`, unselected options have the attribute removed. Therefore after any real user interaction or Playwright `selectOption`, the set of options with the `selected` attribute equals the selected set.
- For a multiple select, `select.value` returns the value of the first selected option in DOM order (e.g. selecting values 4 then 1 yields `value="1"` and `selectedIndex=0`); `selectedOptions` lists selected options in DOM order.
- Plain mouse click selects one option and deselects the previous selection: clicking Option 2 selects only ['2']; clicking Option 4 without modifiers selects only ['4']. Clicking an already-selected option with a plain click keeps it selected (observed click Option 2 twice -> still ['2']).
- Modifier clicks in headless Chromium on macOS: **Meta (Cmd)** toggles membership without clearing others: click Option 2 then Meta-click Option 3 -> ['2','3']; Meta-click Option 2 -> ['3'] only; Meta-click the only selected option (Option 1) -> [] (all deselected). **Shift** selects a contiguous range from the active option: click Option 1 then Shift-click Option 3 -> ['1','2','3']. **Control**-click did NOT add to the selection in this environment; Ctrl-click Option 1 after Option 4 selected produced only ['1']. The page hint says Ctrl (Cmd on a Mac) or Shift, so tests running on macOS should use `Meta` or `Shift` for modifier clicks, or use `selectOption`/keyboard for cross-platform robustness.
- Playwright `selectOption` works with values or labels and triggers `change`: `selectOption(['1','3'])` selects values 1 and 3 (attrs synced, value '1'); `selectOption([{ label: 'Option 2' }, { label: 'Option 4' }])` selects 2 and 4; `selectOption([])` clears everything (value '', selectedIndex -1); `selectOption(['4','1'])` results in DOM order 1 then 4 with value '1'. Selecting a nonexistent value ('5') times out/throws a Playwright error and leaves the existing selection unchanged.
- Keyboard behavior on the focused select in headless Chromium on macOS: pressing ArrowDown selects Option 1 (['1'], attrs synced); pressing Shift+ArrowDown extends to ['1','2']; pressing Home collapses to ['1']; pressing Shift+End extends to ['1','2','3','4']; pressing ArrowDown twice from a fresh focus leaves only ['2'] selected (second ArrowDown moves the single selection); pressing ArrowUp after all four were selected left only ['3']. Space and Ctrl+A did not change the selection in observed runs. Keep keyboard scenarios to the verified ArrowDown / Shift+ArrowDown / Home / Shift+End sequence.
- Directly mutating `option.selected` in page JavaScript without dispatching `change` leaves the `selected` attributes stale (selected values ['3','4'] while attributes still read ['1','4']); the next real change (e.g. `selectOption('2')`) resynchronizes all attributes for every option.

Playwright notes: target options with `page.locator('#multiple-dropdown option').nth(i)` or by value attribute (`#multiple-dropdown option[value="2"]`); use `click({ modifiers: ['Meta'] })` for Cmd-click and `click({ modifiers: ['Shift'] })` for range selection. `locator.selectOption([...])` is the most deterministic way to select multiple options and clears/updates attributes via the page's `onchange`. To assert selection use `locator.evaluate(el => [...el.selectedOptions].map(o => o.value))` and attribute checks on options. Each scenario starts from a fresh `page.goto('/multiple_dropdown')`.

## Test Scenarios

### 1. Initial state

**Seed:** `e2e/seed.spec.ts`

#### 1.1. Fresh page shows four unselected options and no form

**File:** `e2e/multiple-dropdown/initial-state.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/multiple_dropdown.
    - expect: Page title is 'The Internet'.
    - expect: Heading level 3 'Multiple Select Dropdown List' is visible.
    - expect: Paragraph text 'Hold Ctrl (Cmd on a Mac) or Shift to select more than one option.' is visible.
  2. Inspect `#multiple-dropdown`.
    - expect: It is a visible, enabled `<select>` with the `multiple` attribute.
    - expect: It has 4 options in order: 'Option 1' (value '1'), 'Option 2' (value '2'), 'Option 3' (value '3'), 'Option 4' (value '4').
    - expect: None of the options are selected; `selectedIndex` is -1, `value` is '', `selectedOptions.length` is 0.
    - expect: No option has the `selected` attribute.
  3. Check for form and submission controls.
    - expect: `document.forms.length` is 0 and `#multiple-dropdown` has no `name` attribute.
    - expect: There is no submit button and no result or table element on the page.

### 2. Mouse selection

**Seed:** `e2e/seed.spec.ts`

#### 2.1. Plain clicks select a single option and sync selected attributes

**File:** `e2e/multiple-dropdown/single-click-selection.spec.ts`

**Steps:**
  1. Navigate to /multiple_dropdown and click option 'Option 2'.
    - expect: Selected values are ['2'] and selected option text is 'Option 2'.
    - expect: Only option 2 has the `selected` attribute; options 1, 3 and 4 do not.
    - expect: `select.value` is '2' and `selectedIndex` is 1.
  2. Click option 'Option 4' without modifiers.
    - expect: Selected values are ['4'] only (previous selection replaced).
    - expect: Only option 4 has the `selected` attribute; option 2's attribute was removed.
    - expect: `select.value` is '4' and URL is still https://the-internet.herokuapp.com/multiple_dropdown.
  3. Click 'Option 4' again with a plain click.
    - expect: Option 4 remains the only selected option (['4']) and its `selected` attribute is still present.

#### 2.2. Meta (Cmd) clicks add to and toggle the multi-selection

**File:** `e2e/multiple-dropdown/meta-click-multi-select.spec.ts`

**Steps:**
  1. Navigate to /multiple_dropdown and click 'Option 2'.
    - expect: Selected values are ['2'].
  2. Meta-click 'Option 3' (`click({ modifiers: ['Meta'] })`).
    - expect: Selected values are ['2','3'] in DOM order.
    - expect: Options 2 and 3 both have the `selected` attribute; options 1 and 4 do not.
    - expect: `select.value` is '2' (first selected in DOM order).
  3. Meta-click 'Option 2' again.
    - expect: Option 2 is deselected, leaving selected values ['3'].
    - expect: Only option 3 has the `selected` attribute.
  4. Reload the page, click 'Option 1', then Meta-click 'Option 1' again.
    - expect: After the plain click, selected values are ['1'].
    - expect: After the Meta-click, all options are deselected: selected values [], `value` is '', `selectedIndex` is -1, and no option has the `selected` attribute.

#### 2.3. Shift-click selects a contiguous range from the active option

**File:** `e2e/multiple-dropdown/shift-click-range.spec.ts`

**Steps:**
  1. Navigate to /multiple_dropdown and click 'Option 1'.
    - expect: Selected values are ['1'].
  2. Shift-click 'Option 3' (`click({ modifiers: ['Shift'] })`).
    - expect: Selected values are ['1','2','3'] in DOM order.
    - expect: Options 1, 2 and 3 all have the `selected` attribute; option 4 does not.
    - expect: `select.value` is '1' and `selectedOptions.length` is 3.
  3. Confirm `selected` attributes match the new selection and the page URL is unchanged.
    - expect: `select.value` is '1' (first selected in DOM order) and `selectedOptions.length` is 3.
    - expect: URL remains https://the-internet.herokuapp.com/multiple_dropdown (no navigation or submission occurs).

### 3. Programmatic and keyboard selection

**Seed:** `e2e/seed.spec.ts`

#### 3.1. selectOption by value and label supports multi-select and clearing

**File:** `e2e/multiple-dropdown/select-option-api.spec.ts`

**Steps:**
  1. Navigate to /multiple_dropdown and call `selectOption(['1','3'])` on `#multiple-dropdown`.
    - expect: Selected values are ['1','3']; options 1 and 3 have the `selected` attribute.
    - expect: `value` is '1', `selectedIndex` is 0 and `selectedOptions.length` is 2.
  2. Call `selectOption([{ label: 'Option 2' }, { label: 'Option 4' }])`.
    - expect: The previous selection is replaced: selected values are ['2','4'].
    - expect: Only options 2 and 4 have the `selected` attribute, and `value` is '2'.
  3. Call `selectOption([])`.
    - expect: All options are deselected: selected values [], `value` '', `selectedIndex` -1.
    - expect: No option has the `selected` attribute.
  4. Call `selectOption(['4','1'])`.
    - expect: Selected values are in DOM order ['1','4'] (not request order).
    - expect: `value` is '1' (first selected option) and `selectedIndex` is 0.

#### 3.2. Keyboard navigation selects and extends options

**File:** `e2e/multiple-dropdown/keyboard-selection.spec.ts`

**Steps:**
  1. Navigate to /multiple_dropdown, focus `#multiple-dropdown` and press `ArrowDown`.
    - expect: Selected values are ['1'] and option 1 has the `selected` attribute.
  2. Press `Shift+ArrowDown`.
    - expect: Selected values are ['1','2'] and options 1 and 2 have the `selected` attribute.
  3. Press `Home`.
    - expect: Selection collapses to ['1'] only, with only option 1 carrying the `selected` attribute.
  4. Press `Shift+End`.
    - expect: Selected values are ['1','2','3','4'] and all four options have the `selected` attribute.
  5. Reload the page, focus `#multiple-dropdown` and press `ArrowDown` twice.
    - expect: Only ['2'] is selected after the second ArrowDown (single-selection movement).
    - expect: `value` is '2' and `selectedIndex` is 1.

### 4. Edge cases and negative handling

**Seed:** `e2e/seed.spec.ts`

#### 4.1. Reload clears selection and selections never navigate

**File:** `e2e/multiple-dropdown/reload-clears-selection.spec.ts`

**Steps:**
  1. Navigate to /multiple_dropdown, click 'Option 2', then Meta-click 'Option 4'.
    - expect: Selected values are ['2','4'] and both options have the `selected` attribute.
    - expect: URL remains https://the-internet.herokuapp.com/multiple_dropdown (no form submission or navigation).
  2. Reload the page.
    - expect: Selected values are [], `value` is '', `selectedIndex` is -1 and `selectedOptions.length` is 0.
    - expect: No option has the `selected` attribute.
    - expect: Heading 'Multiple Select Dropdown List' and the four options are still visible.

#### 4.2. Selecting a nonexistent option fails and leaves the current selection unchanged

**File:** `e2e/multiple-dropdown/invalid-select-option.spec.ts`

**Steps:**
  1. Navigate to /multiple_dropdown and select ['1','2','3'] via `selectOption`.
    - expect: Selected values are ['1','2','3'] and options 1-3 have the `selected` attribute.
  2. Attempt `selectOption('5', { timeout: 2000 })` on `#multiple-dropdown` and catch the expected rejection.
    - expect: The call rejects with a timeout/error indicating the option was not found.
    - expect: No option with value '5' exists (`#multiple-dropdown option[value="5"]` count is 0).
    - expect: The selection is unchanged at ['1','2','3'] and options 1-3 still have the `selected` attribute.
  3. Click 'Option 2' with a plain click after the failed attempt.
    - expect: The control remains usable: selected values become ['2'] only and only option 2 has the `selected` attribute.

#### 4.3. Stale selected attributes from direct DOM mutation resync on next change

**File:** `e2e/multiple-dropdown/selected-attribute-sync.spec.ts`

**Steps:**
  1. Navigate to /multiple_dropdown and use `selectOption(['1','4'])` so options 1 and 4 have the `selected` attribute.
    - expect: Selected values are ['1','4'] and selected-attribute values are ['1','4'].
  2. In `page.evaluate`, directly set `option[value="2"].selected = true`, `option[value="3"].selected = true`, `option[value="1"].selected = false` and `option[value="4"].selected = false`, without dispatching a `change` event.
    - expect: Actual selected values are ['2','3'].
    - expect: Because the page's `onchange` handler did not run, the `selected` attributes are stale and still read ['1','4'] (the page does not sync attributes on programmatic mutation alone).
  3. Trigger a real user change by calling `selectOption('2')`.
    - expect: Actual selected values are ['2'].
    - expect: The `onchange` handler resynchronizes all options: only option 2 has the `selected` attribute, and options 1, 3 and 4 no longer have it.
    - expect: `select.value` is '2' and the URL is unchanged.
