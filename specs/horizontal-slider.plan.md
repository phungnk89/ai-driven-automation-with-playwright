# Horizontal Slider Test Plan

## Application Overview

Test the Horizontal Slider page at https://the-internet.herokuapp.com/horizontal_slider. Page title is 'The Internet'. The #content area contains h3 'Horizontal Slider', an h4.subheader with instructions ('Set the focus on the slider (by clicking on it) and use the arrow keys to move it right and left. Or click and drag the slider with your mouse. It will indicate the value of the slider to the right.') and div.sliderContainer holding a single native range input and a readout span. The range input has type='range', min='0.0', max='5.0', step='0.5', value='0' (defaultValue '0'), no id, no name, no class, no aria-label, is enabled, has tabIndex 0 and is valid; at the default 1280x900 viewport its bounding box is about x=156, y=264, width=129, height=16. The readout is span#range, initially with text and innerHTML '0'. The input uses inline onchange='showValue(this.value)' and the page script sets $('#range').html(newValue), so the readout is updated by the change event (not by input during a drag) and shows the raw value string. #flash-messages is empty; standard header/footer links exist (Skip to content #content, home link '/' with aria-label 'The Internet: home', GitHub source link, 'Elemental Selenium' and 'Sauce Labs'). Live behavior: clicking with the mouse at the center of the slider gives value '2.5' and #range '2.5' and focuses the input; from there ArrowRight four times produces 3, 3.5, 4, 4.5 and ArrowLeft three times produces 4, 3.5, 3, with #range matching value every time. Home sets 0; End sets 5; ArrowRight at 5 stays 5; ArrowLeft at 0 stays 0. From value 0, PageUp sets 0.5, PageDown sets 0, ArrowUp sets 0.5 and ArrowDown sets 0 (observed). Calling slider.focus() leaves the value at 0 and ArrowRight then gives 0.5 with #range '0.5'; the first two Tab presses from page load focus 'Skip to content' and then the home link (observed), so focusing the slider directly or clicking it is the reliable way to start keyboard control. Mouse clicks at fractions of the slider width from a fresh load: 0% -> 0, 5% -> 0, 10% -> 0, 25% -> 1, 50% -> 2.5, 75% -> 4, 90% -> 5 (all with #range equal to the value and the input focused); clicking exactly at x + width (100%) lands outside the input, leaves the value at 0 and does not focus it. Dragging: pressing at the left edge, moving to 50% and then 90% updates the input's value property to 2.5 and then 5 while #range stays '0' during the drag (only input events fire: 0.5, 1, 1.5, 2, 2.5 for the move to 50%); releasing the mouse fires change with 2.5 (or 5) and updates #range to the released value. Keyboard and click changes fire input then change and update #range immediately. Value formatting observed across the full range: 0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5 and back down 4.5, 4, 3.5, 3, 2.5, 2, 1.5, 1, 0.5, 0; #range innerText and innerHTML are identical to the input value (e.g. '1' not '1.0', '0.5' not '.5'). Reloading resets the slider to value '0' and #range to '0'. The URL with a trailing slash (/horizontal_slider/) returned HTTP 404. Each scenario starts from a fresh page load at the default 1280x900 viewport. Playwright notes (guidance): the range input has no accessible label or id, so locate it with page.locator('input[type=range]') or page.locator('.sliderContainer input[type=range]'); obtain coordinates with locator.boundingBox() and use page.mouse.click/move/down/up for precise clicks and drags; keyboard.press('ArrowRight' | 'ArrowLeft' | 'Home' | 'End' | 'PageUp' | 'PageDown' | 'ArrowUp' | 'ArrowDown') drives the native range input when it is focused; focus() or clicking the element first is recommended before keyboard presses; expect(locator).toHaveValue('2.5') and expect(page.locator('#range')).toHaveText('2.5') are the most direct assertions, and keyboard presses can be looped to verify each 0.5 step.

## Test Scenarios

### 1. Slider state and keyboard control

**Seed:** `e2e/seed.spec.ts`

#### 1.1. Initial page state

**File:** `e2e/horizontal-slider/horizontal-slider.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/horizontal_slider.
    - expect: Page title is 'The Internet' and URL ends with /horizontal_slider.
    - expect: Heading level 3 'Horizontal Slider' is visible.
    - expect: Heading level 4 'Set the focus on the slider (by clicking on it) and use the arrow keys to move it right and left. Or click and drag the slider with your mouse. It will indicate the value of the slider to the right.' is visible.
  2. Inspect the range input inside .sliderContainer.
    - expect: Exactly one input[type=range] exists and is visible, enabled and has tabIndex 0.
    - expect: The input has min '0.0', max '5.0', step '0.5' and value '0'.
    - expect: The input has no id, no name, no class and no aria-label attribute.
    - expect: span#range has text and innerHTML '0'.
    - expect: #flash-messages is empty and the Skip to content, home, 'Elemental Selenium' and 'Sauce Labs' links are present.

#### 1.2. Arrow keys step the slider by 0.5 after clicking it

**File:** `e2e/horizontal-slider/horizontal-slider.spec.ts`

**Steps:**
  1. Navigate to /horizontal_slider and click the mouse at the center of the range input's bounding box.
    - expect: Input value is '2.5' and span#range text is '2.5'.
    - expect: The range input is focused (document.activeElement is the input).
  2. Press ArrowRight and then inspect the slider and readout after each press, four times in total.
    - expect: Values and #range text are '3', '3.5', '4' and '4.5' after the respective presses.
    - expect: The input remains focused throughout.
  3. Press ArrowLeft three times, inspecting after each press.
    - expect: Values and #range text are '4', '3.5' and '3' after the respective presses.

#### 1.3. Home, End and boundary clamping at 0 and 5

**File:** `e2e/horizontal-slider/horizontal-slider.spec.ts`

**Steps:**
  1. Navigate to /horizontal_slider, click the center of the range input and confirm the value is '2.5'.
    - expect: Input value is '2.5' and #range text is '2.5'.
  2. Press Home.
    - expect: Input value is '0' and #range text is '0'.
  3. Press End.
    - expect: Input value is '5' and #range text is '5'.
  4. Press ArrowRight while at the maximum.
    - expect: Input value remains '5' and #range text remains '5'.
  5. Press Home, then press ArrowLeft while at the minimum.
    - expect: After Home the value and #range are '0'.
    - expect: After ArrowLeft the value remains '0' and #range remains '0'.
    - expect: The slider stays focused throughout.

#### 1.4. PageUp, PageDown, ArrowUp and ArrowDown keys

**File:** `e2e/horizontal-slider/horizontal-slider.spec.ts`

**Steps:**
  1. Navigate to /horizontal_slider and click at the left edge of the range input (fraction 0 of its bounding box) so the value stays '0' and the input is focused.
    - expect: Input value is '0', #range text is '0' and the input is focused.
  2. Press PageUp.
    - expect: Input value is '0.5' and #range text is '0.5'.
  3. Press PageDown.
    - expect: Input value is '0' and #range text is '0'.
  4. Press ArrowUp.
    - expect: Input value is '0.5' and #range text is '0.5'.
  5. Press ArrowDown.
    - expect: Input value is '0' and #range text is '0'.

#### 1.5. Programmatic focus enables keyboard control without changing the initial value

**File:** `e2e/horizontal-slider/horizontal-slider.spec.ts`

**Steps:**
  1. Navigate to /horizontal_slider and focus the range input directly (locator.focus()) without clicking or dragging.
    - expect: Input value is still '0' and #range text is '0'.
    - expect: The range input is the active element.
  2. Press ArrowRight.
    - expect: Input value is '0.5' and #range text is '0.5'.
    - expect: The input remains focused.

### 2. Mouse interaction, events and value display

**Seed:** `e2e/seed.spec.ts`

#### 2.1. Mouse clicks at different positions map to expected values

**File:** `e2e/horizontal-slider/horizontal-slider.spec.ts`

**Steps:**
  1. For each fraction in [0, 0.1, 0.25, 0.5, 0.75, 0.9], start from a fresh navigation to /horizontal_slider, get the range input's bounding box and click at x = box.x + box.width * fraction, y = center of the box.
    - expect: At fraction 0 the value and #range are '0' and the input is focused.
    - expect: At fraction 0.1 the value and #range are '0' and the input is focused.
    - expect: At fraction 0.25 the value and #range are '1' and the input is focused.
    - expect: At fraction 0.5 the value and #range are '2.5' and the input is focused.
    - expect: At fraction 0.75 the value and #range are '4' and the input is focused.
    - expect: At fraction 0.9 the value and #range are '5' and the input is focused.
  2. From a fresh /horizontal_slider load, click exactly at x = box.x + box.width (the right edge), y = center of the box.
    - expect: The click lands outside the input: the input is not focused and the value and #range remain '0'.

#### 2.2. Dragging updates the value during the drag and the readout on release

**File:** `e2e/horizontal-slider/horizontal-slider.spec.ts`

**Steps:**
  1. Navigate to /horizontal_slider and get the range input's bounding box.
    - expect: Input value is '0' and #range text is '0'.
  2. Move the mouse to x = box.x + 1 (center vertically), press mouse down, and move in steps to x = box.x + box.width * 0.5 with the button held.
    - expect: Input value is '2.5'.
    - expect: #range still shows '0' while the mouse button is held (showValue only runs on change).
  3. Continue holding the button and move to x = box.x + box.width * 0.9.
    - expect: Input value is '5'.
    - expect: #range still shows '0' before release.
  4. Release the mouse button.
    - expect: #range text becomes '5', matching the input value.

#### 2.3. Display formatting across the full range has no trailing zeros

**File:** `e2e/horizontal-slider/horizontal-slider.spec.ts`

**Steps:**
  1. Navigate to /horizontal_slider, focus the range input and press ArrowRight ten times, recording input value and #range after each press.
    - expect: The successive values and #range texts are '0.5', '1', '1.5', '2', '2.5', '3', '3.5', '4', '4.5', '5'.
    - expect: #range innerHTML equals its innerText at each step (e.g. '1' rather than '1.0' and '0.5' rather than '.5').
  2. Press ArrowLeft ten times, recording input value and #range after each press.
    - expect: The successive values and #range texts are '4.5', '4', '3.5', '3', '2.5', '2', '1.5', '1', '0.5', '0'.

#### 2.4. Input and change events fire for keyboard and click interactions

**File:** `e2e/horizontal-slider/horizontal-slider.spec.ts`

**Steps:**
  1. Navigate to /horizontal_slider, attach input and change listeners that record each event with the input's value, focus the range input and press ArrowRight.
    - expect: Recorded events are exactly ['input:0.5', 'change:0.5'].
    - expect: Input value is '0.5' and #range text is '0.5'.
  2. With the same listeners still attached, click the mouse at 80% of the range input's bounding box width.
    - expect: Recorded events additionally contain ['input:4', 'change:4'] in that order.
    - expect: Input value is '4' and #range text is '4'.
  3. From a fresh /horizontal_slider load, attach the same listeners, press the mouse at x = box.x + 1, drag in steps to 50% of the width while holding, then release.
    - expect: While dragging, only input events are recorded (ending with 'input:2.5') and no change event has fired.
    - expect: On release a 'change:2.5' event is recorded and #range becomes '2.5'.

#### 2.5. Reloading resets the slider and readout

**File:** `e2e/horizontal-slider/horizontal-slider.spec.ts`

**Steps:**
  1. Navigate to /horizontal_slider and click the center of the range input.
    - expect: Input value is '2.5' and #range text is '2.5'.
  2. Reload the page (page.reload()).
    - expect: Input value is reset to '0'.
    - expect: #range text is reset to '0'.
    - expect: Heading 'Horizontal Slider' and the range input are visible.
