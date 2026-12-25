# Radio Buttons Test Plan

## Application Overview

Test the Radio Buttons page at https://the-internet.herokuapp.com/radio_buttons (slug: `radio-buttons`). The page returns HTTP 200, is titled "The Internet", and shows heading level 3 "Radio Buttons". It contains a form `form#radio-buttons` (no `action` or `method` attributes, no submit/reset button) with two fieldsets:

- **Favorite color** (`<legend>Favorite color</legend>`): three enabled `<input type="radio" name="color">` controls: `#red` value `red`, `#blue` value `blue` (initially checked, with a `checked` attribute), and `#green` value `green`. Each has an associated `<label for="...">` with text Red, Blue, and Green respectively. `getByLabel('Red'/'Blue'/'Green')` and `getByRole('radio', { name: 'Red' })` each resolve to one element.
- **Favorite sport** (`<legend>Favorite sport</legend>`): three `<input type="radio" name="sport">` controls with values `football`, `tennis`, and `hockey` (`hockey` is `disabled`). They have NO `id`, NO `<label>`, and NO `aria-label`; the descriptive text ("Football", "Tennis", "Hockey (not available)") is plain text beside each input. Consequently `getByLabel('Football')` matches 0 elements and `getByRole('radio', { name: 'Football' })` matches 0 elements (the page has 6 radios total; only the 3 color radios have accessible names). Locate sport radios with CSS such as `input[name="sport"][value="football"]`. Clicking the adjacent text does not select a sport radio.

Below the form, `p#result` starts at exactly `Color: blue, Sport: none`. Every radio has an `onchange` handler that: (1) mirrors the group's checked state into the `checked` HTML attribute (adds `checked` to the selected radio, removes it from its siblings), and (2) updates `#result` to `Color: <selected color or none>, Sport: <selected sport or none>`. Live-verified behavior: clicking `#green` gives `Color: green, Sport: none` with only `#green` checked; clicking `#red` gives `Color: red, Sport: none`; clicking an already-checked radio changes nothing; clicking a color `<label>` selects its radio; clicking the sport input for `football` or `tennis` gives `Color: <color>, Sport: football|tennis` while preserving the color and enforcing exclusivity within the sport group; selecting both groups leaves exactly 2 checked radios overall. Clicking the disabled `hockey` input is not possible (Playwright click times out) and clicking the text "Hockey (not available)" does nothing. Quirk: because the handler rewrites the `checked` attributes, calling DOM `form.reset()` after choosing green leaves green checked and `#result` as `Color: green, Sport: none`; reloading the page is the reliable way to reset to server HTML (blue checked, result `Color: blue, Sport: none`). Forcing `hockey.checked = true` via JavaScript also does not update `#result` until the next change event, and does not make the disabled control user-selectable.

Keyboard behavior (live-verified): each radio group is a single Tab stop; Tab/Shift+Tab moves between groups at the checked color radio (Blue) and the first enabled sport radio (Football); Tab from Blue goes to the Football input, Shift+Tab from Football returns to Blue. Within the focused color group, ArrowDown/ArrowUp/ArrowRight move selection and focus (e.g. from checked Blue: ArrowDown selects Green, ArrowDown selects Red, ArrowDown wraps to Blue, ArrowUp from Blue wraps to Red, ArrowRight selects Blue) and each selection fires `change`, updating `#result`. Space on a focused unchecked radio selects it (focus `#red`, press Space gives `Color: red, Sport: none`). Enter on a focused unchecked radio does nothing and does not submit or navigate (URL remains `/radio_buttons`). In the sport group, ArrowDown from Football selects Tennis, then ArrowDown from Tennis skips the disabled Hockey option and wraps to Football, updating `#result` each time.

Playwright notes (live-verified unless marked API guidance): use `locator.check()`/`click()` or `getByLabel(...)` for color radios, and `input[name="sport"][value="..."]` (not `getByLabel`/`getByRole` accessible names) for sport radios. Assert with `toBeChecked()`/`not.toBeChecked()`, `toHaveText('Color: green, Sport: none')`, and `toHaveValue`/attribute checks where useful. `locator.focus()` can programmatically focus an unchecked radio; then `page.keyboard.press('ArrowDown' | 'ArrowUp' | 'ArrowRight' | 'Space' | 'Enter')` reproduces the keyboard behavior above. Do not use `form.reset()` as a reset mechanism; each scenario should start with a fresh `page.goto('/radio_buttons')` (or `page.reload()` where the scenario steps explicitly test reset), which restores Blue checked and `Color: blue, Sport: none`.

## Test Scenarios

### 1. Initial state and pointer selection

**Seed:** `e2e/seed.spec.ts`

#### 1.1. Initial state, groups, labels and disabled option

**File:** `e2e/radio-buttons/initial-state.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/radio_buttons.
    - expect: The response status is 200 and document title is "The Internet".
    - expect: Heading level 3 "Radio Buttons" is visible.
  2. Inspect the form and fieldsets.
    - expect: Form `#radio-buttons` exists and has no `action` or `method` attributes.
    - expect: The form has no submit or reset buttons.
    - expect: Legends are exactly "Favorite color" and "Favorite sport".
  3. Inspect the color group.
    - expect: There are 3 inputs named `color` with ids/values `red`/`red`, `blue`/`blue`, `green`/`green`; all are enabled.
    - expect: Labels are `label[for=red]` "Red", `label[for=blue]` "Blue", `label[for=green]` "Green".
    - expect: Only `#blue` is checked, and only `#blue` has a `checked` attribute.
    - expect: `getByLabel('Red')`, `getByLabel('Blue')`, and `getByLabel('Green')` each match 1 element; `getByRole('radio', { name: 'Red' })` matches 1.
  4. Inspect the sport group.
    - expect: There are 3 inputs named `sport` with values `football`, `tennis`, `hockey`; none has an `id`.
    - expect: All three are unchecked; `football` and `tennis` are enabled; `hockey` is disabled.
    - expect: None of the sport inputs has an associated label (`labels.length === 0`), and `getByLabel('Football')` and `getByRole('radio', { name: 'Football' })` each match 0 elements.
    - expect: `getByRole('radio')` matches 6 radios total.
  5. Read the result text.
    - expect: `#result` text is exactly `Color: blue, Sport: none`.

#### 1.2. Selecting a color by clicking its input updates the result and exclusivity

**File:** `e2e/radio-buttons/select-color-input.spec.ts`

**Steps:**
  1. Navigate to /radio_buttons.
    - expect: `#result` is `Color: blue, Sport: none`.
  2. Click `#green`.
    - expect: `#result` becomes `Color: green, Sport: none`.
    - expect: `#green` is checked; `#blue` and `#red` are not checked.
    - expect: Only one radio in the color group is checked, and only one radio overall is checked.
    - expect: `#green` has a `checked` attribute and `#blue` does not.
  3. Click `#red`.
    - expect: `#result` becomes `Color: red, Sport: none`.
    - expect: `#red` is checked; `#green` and `#blue` are not checked.
    - expect: Exactly one radio overall is checked.

#### 1.3. Selecting a color through its associated label

**File:** `e2e/radio-buttons/select-color-label.spec.ts`

**Steps:**
  1. Navigate to /radio_buttons.
    - expect: `#result` is `Color: blue, Sport: none`.
  2. Click the Green color label (e.g. `page.getByLabel('Green')` or `label[for=green]`).
    - expect: `#green` becomes checked and `#blue` is unchecked.
    - expect: `#result` becomes `Color: green, Sport: none`.
  3. Click `label[for=red]`.
    - expect: `#red` becomes checked; `#green` and `#blue` are not checked.
    - expect: `#result` becomes `Color: red, Sport: none`.

#### 1.4. Clicking an already-selected color leaves it selected

**File:** `e2e/radio-buttons/click-already-selected-color.spec.ts`

**Steps:**
  1. Navigate to /radio_buttons.
    - expect: `#blue` is checked and `#result` is `Color: blue, Sport: none`.
  2. Click the already-checked `#blue` input.
    - expect: `#blue` remains checked (a radio cannot be toggled off by clicking it again).
    - expect: `#result` remains `Color: blue, Sport: none`.
    - expect: Exactly one color radio is checked.
  3. Click `#green` twice.
    - expect: `#green` remains checked, `#blue` is unchecked.
    - expect: `#result` remains `Color: green, Sport: none`.

#### 1.5. Sport selection requires the radio input; adjacent text is not a label

**File:** `e2e/radio-buttons/select-sport-input-vs-text.spec.ts`

**Steps:**
  1. Navigate to /radio_buttons.
    - expect: No sport radio is checked and `#result` is `Color: blue, Sport: none`.
  2. Click the Football input `input[name="sport"][value="football"]`.
    - expect: Football is checked; Tennis and Hockey are not checked and Hockey stays disabled.
    - expect: Exactly one sport radio is checked.
    - expect: `#result` becomes `Color: blue, Sport: football`.
  3. Click the Tennis input `input[name="sport"][value="tennis"]`.
    - expect: Tennis is checked; Football is unchecked.
    - expect: Exactly one sport radio is checked.
    - expect: `#result` becomes `Color: blue, Sport: tennis`.
  4. Click the visible text "Football" beside the sport inputs (the text node only, not the input; e.g. via `page.getByText('Football')` or a text locator).
    - expect: The Football radio remains unchecked (clicking the text does not toggle it).
    - expect: Tennis remains checked and `#result` remains `Color: blue, Sport: tennis`.

#### 1.6. Disabled Hockey cannot be selected and clicking its text does nothing

**File:** `e2e/radio-buttons/disabled-hockey.spec.ts`

**Steps:**
  1. Navigate to /radio_buttons.
    - expect: `input[name="sport"][value="hockey"]` is disabled (`isDisabled()` is true and it matches `:disabled`).
    - expect: `#result` is `Color: blue, Sport: none`; no sport radio is checked.
  2. Attempt to click the disabled Hockey input with a short timeout (e.g. 2000 ms).
    - expect: The click does not complete (Playwright times out waiting for the element to be enabled).
    - expect: Hockey remains unchecked and `#result` remains `Color: blue, Sport: none`.
  3. Click the visible text "Hockey (not available)" in the sport fieldset.
    - expect: Hockey remains unchecked and no sport radio is checked.
    - expect: `#result` remains `Color: blue, Sport: none`.

### 2. Combined state, keyboard navigation and reset

**Seed:** `e2e/seed.spec.ts`

#### 2.1. Selections in both groups combine and reload restores defaults

**File:** `e2e/radio-buttons/combined-selection-and-reload.spec.ts`

**Steps:**
  1. Navigate to /radio_buttons.
    - expect: `#result` is `Color: blue, Sport: none`.
  2. Click `#green`, then click the Football input.
    - expect: `#result` becomes `Color: green, Sport: football`.
    - expect: Exactly two radios are checked overall: Green and Football.
  3. Click `#red`.
    - expect: `#result` becomes `Color: red, Sport: football` (the sport selection is preserved).
    - expect: Red and Football are checked; Green is unchecked; exactly two radios overall are checked.
  4. Reload the page.
    - expect: `#blue` is checked again and Red/Green are unchecked.
    - expect: No sport radio is checked.
    - expect: `#result` resets to `Color: blue, Sport: none`.

#### 2.2. Arrow keys cycle and wrap within the color group while updating the result

**File:** `e2e/radio-buttons/keyboard-color-arrows.spec.ts`

**Steps:**
  1. Navigate to /radio_buttons and focus the checked `#blue` radio.
    - expect: `document.activeElement` is `#blue` and `#result` is `Color: blue, Sport: none`.
  2. Press `ArrowDown`.
    - expect: `#green` is focused and checked; `#result` is `Color: green, Sport: none`.
  3. Press `ArrowDown` again.
    - expect: `#red` is focused and checked; `#result` is `Color: red, Sport: none`.
  4. Press `ArrowDown` again.
    - expect: Selection wraps to `#blue`; `#blue` is focused and checked; `#result` is `Color: blue, Sport: none`.
  5. Press `ArrowUp`.
    - expect: Selection wraps backward to `#red`; `#red` is focused and checked; `#result` is `Color: red, Sport: none`.
  6. Press `ArrowRight`, then press `Space`.
    - expect: After `ArrowRight`, `#blue` is focused and checked with `#result` `Color: blue, Sport: none`.
    - expect: After `Space` on the already-checked Blue, `#blue` stays checked and `#result` remains `Color: blue, Sport: none`.

#### 2.3. Space selects a focused unchecked radio; Enter does not submit

**File:** `e2e/radio-buttons/keyboard-space-and-enter.spec.ts`

**Steps:**
  1. Navigate to /radio_buttons and programmatically focus the unchecked `#red` radio.
    - expect: `#red` is focused, `#red` is not checked, and `#blue` is checked.
  2. Press `Space`.
    - expect: `#red` becomes checked and `#blue` becomes unchecked.
    - expect: `#result` becomes `Color: red, Sport: none`.
  3. Reload the page (`page.reload()`) and focus the unchecked `#red` radio again.
    - expect: `#blue` is checked and `#result` is `Color: blue, Sport: none`.
  4. Press `Enter`.
    - expect: The page URL remains https://the-internet.herokuapp.com/radio_buttons (no navigation or submission).
    - expect: `#red` remains unchecked and `#blue` remains checked.
    - expect: `#result` remains `Color: blue, Sport: none`.

#### 2.4. Keyboard sport navigation skips disabled Hockey; Tab moves between groups at the checked color

**File:** `e2e/radio-buttons/keyboard-sport-and-tab-order.spec.ts`

**Steps:**
  1. Navigate to /radio_buttons.
    - expect: `#blue` is checked, no sport radio is checked, and `#result` is `Color: blue, Sport: none`.
  2. Focus `#blue` and press `Tab`; then press `Shift+Tab`.
    - expect: After `Tab`, focus moves from the color group to the Football sport input (`input[name="sport"][value="football"]`), because the color group is a single tab stop at the checked Blue radio.
    - expect: After `Shift+Tab` from Football, focus returns to `#blue`.
  3. Focus the Football sport input (`input[name="sport"][value="football"]`) and press `ArrowDown`.
    - expect: Tennis becomes focused and checked; Football and Hockey are unchecked.
    - expect: `#result` becomes `Color: blue, Sport: tennis`.
  4. Press `ArrowDown` again.
    - expect: Focus and selection move to Football (skipping the disabled Hockey option and wrapping).
    - expect: Football is checked; Tennis and Hockey are unchecked.
    - expect: `#result` becomes `Color: blue, Sport: football`.
    - expect: The disabled Hockey radio was never checked during the keyboard navigation.
