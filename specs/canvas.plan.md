# Canvas Test Plan

## Application Overview

Test the Canvas page at https://the-internet.herokuapp.com/canvas. The page title is 'The Internet' and the main content (#content) contains heading level 3 'Canvas', an instruction paragraph with the exact text 'Click inside the canvas to draw a dot. Click it, then type to write text; press Enter to submit it. Everything is drawn on the canvas, so it is not in the DOM.', a single `<canvas id="canvas" width="500" height="300" tabindex="0" style="border: 1px solid #333; cursor: crosshair;">`, and a status paragraph `<p id="canvas-log">` whose text starts as 'Nothing yet'. Because of the 1px border the canvas bounding box is 502x302; its drawing surface is 500x300. No input, textarea, contenteditable or other form control exists on the page.

Live behavior: the page paints a black text cursor '|' near the bottom-left of the canvas (fillText(typed + '|', 10, 285), 20px sans-serif) on load by calling drawText(), which clears the rectangle y=260..300 and redraws the cursor. Clicking the canvas computes x = Math.round(event.clientX - rect.left) and y = Math.round(event.clientY - rect.top) relative to the outer border box, fills a red dot (#e2231a, radius 5) at that point, calls canvas.focus(), and sets #canvas-log textContent to 'Clicked at <x>, <y>' (a click at the element center logs 'Clicked at 251, 151'; because Playwright locator.click({ position }) is relative to the padding box inside the 1px border, position 0,0 logs 'Clicked at 1, 1' and position 499,299 logs 'Clicked at 500, 300'). Clicking does not change the typed buffer. Keydown events are handled only when the canvas has focus (after a click, document.activeElement is the canvas; initially it is BODY): Enter sets #canvas-log to 'Submitted: ' + typed and clears typed to '' then redraws; Backspace removes the last character (a no-op on an empty buffer); any key whose event.key length is 1 (letters, digits, punctuation, space) appends that character; all other keys (Shift, ArrowLeft, etc.) are ignored without changing the buffer. Each handled key calls preventDefault() and redraws the cursor/text row. Typing alone does not change #canvas-log (it keeps the last click or submit message); typed text exists only as canvas pixels, never in the DOM. The visible text area resets to just the cursor after Enter and after backspacing back to empty. On reload the canvas is cleared (transparent pixels), the cursor is repainted, #canvas-log returns to 'Nothing yet', and typing again has no effect until the canvas is clicked/focused.

Playwright notes: `page.keyboard.press()`/`pressSequentially()` or `page.keyboard.type()` must be used after the canvas has focus because `fill()`/`locator.type()` reject a canvas element (no input/textarea role). The page's 2d context is readable via `canvas.getContext('2d').getImageData(x, y, 1, 1).data` (same context the page uses, not tainted); dots produce RGBA [226, 35, 26, 255], unpainted pixels are [0, 0, 0, 0], and the cursor/text is black [0, 0, 0, 255]. `canvas.toDataURL()` is a reliable way to assert that pixels changed or were restored (reload returns the same data URL as a fresh load). Clicks outside the canvas (for example on the heading or instructions) draw nothing and do not focus the canvas. Every scenario starts from a fresh page load of /canvas.

## Test Scenarios

### 1. Initial State and Keyboard Focus

**Seed:** `e2e/seed.spec.ts`

#### 1.1. Initial page state and instruction text

**File:** `e2e/canvas/initial-state.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/canvas.
    - expect: The page URL is https://the-internet.herokuapp.com/canvas and the page title is 'The Internet'.
    - expect: Heading level 3 'Canvas' is visible.
    - expect: The instruction paragraph reads exactly 'Click inside the canvas to draw a dot. Click it, then type to write text; press Enter to submit it. Everything is drawn on the canvas, so it is not in the DOM.'.
    - expect: The status paragraph #canvas-log has the exact text 'Nothing yet'.
    - expect: The footer text 'Powered by Elemental Selenium and Sauce Labs' is visible.
  2. Verify that the page contains no form controls for text entry.
    - expect: There are no input, textarea, select, or contenteditable elements on the page.
    - expect: The only interactive drawing surface is canvas#canvas with tabindex='0'.

#### 1.2. Canvas dimensions, attributes, and initial drawing

**File:** `e2e/canvas/canvas-dimensions-and-cursor.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/canvas and inspect canvas#canvas.
    - expect: The canvas has width attribute 500 and height attribute 300.
    - expect: The canvas has tabindex '0' and computed cursor 'crosshair' with a 1px solid border.
    - expect: The canvas bounding box is 502 wide and 302 high (1px border adds to the 500x300 surface).
    - expect: canvas.getContext('2d') returns a non-null 2d context.
  2. Read canvas pixels immediately after load.
    - expect: The pixel at (250, 150) is fully transparent ([0, 0, 0, 0]), so no dot has been drawn.
    - expect: Opaque black pixels exist in the cursor area near x=10..14, y=268..288, showing the initial '|' cursor was painted.

#### 1.3. Keyboard input is ignored until the canvas is focused by a click

**File:** `e2e/canvas/keyboard-focus.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/canvas and record the initial canvas.toDataURL() and document.activeElement.
    - expect: document.activeElement is BODY, not the canvas.
    - expect: The status paragraph #canvas-log reads 'Nothing yet'.
  2. Press 'X' and then 'Enter' on the keyboard without clicking the canvas.
    - expect: #canvas-log still reads 'Nothing yet' (no 'Submitted:' message).
    - expect: The canvas data URL is unchanged from the initial value.
  3. Click the canvas, check document.activeElement, then press 'A' and 'Enter'.
    - expect: After the click, document.activeElement is canvas#canvas (id 'canvas').
    - expect: After pressing 'A' and 'Enter', #canvas-log reads 'Submitted: A'.

### 2. Click Drawing Behavior

**Seed:** `e2e/seed.spec.ts`

#### 2.1. Clicking inside the canvas draws a red dot and logs coordinates

**File:** `e2e/canvas/click-draws-dot.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/canvas, record canvas.toDataURL(), and click canvas#canvas at its center (default click position).
    - expect: #canvas-log text becomes 'Clicked at 251, 151' (the center of the 502x302 border box including the 1px border).
    - expect: The canvas data URL changed from its initial value.
    - expect: The pixel at surface coordinate (251, 151) is red: RGBA [226, 35, 26, 255].
  2. Read pixels outside the dot area and check focus.
    - expect: The pixel at surface coordinate (100, 100) is still transparent ([0, 0, 0, 0]).
    - expect: document.activeElement is the canvas (id 'canvas').

#### 2.2. Clicked coordinates include the 1px border offset at the padding-box corners

**File:** `e2e/canvas/click-coordinate-offset.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/canvas and click canvas#canvas with Playwright position { x: 0, y: 0 }.
    - expect: #canvas-log text becomes 'Clicked at 1, 1', because click coordinates are measured from the outer border-box in the page script and the 1px border shifts a padding-box click by 1.
    - expect: The pixel at (1, 1) is red ([226, 35, 26, 255]).
  2. Click canvas#canvas with position { x: 499, y: 299 } (bottom-right of the 500x300 padding box).
    - expect: #canvas-log text becomes 'Clicked at 500, 300'.
    - expect: The pixel at (499, 299) is red ([226, 35, 26, 255]).

#### 2.3. Multiple clicks draw multiple dots and update the log each time

**File:** `e2e/canvas/multiple-clicks.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/canvas and click the canvas at three different positions: default center, position { x: 50, y: 50 }, and position { x: 400, y: 200 }.
    - expect: After the first click, #canvas-log reads 'Clicked at 251, 151'.
    - expect: After the second click, #canvas-log reads 'Clicked at 51, 51'.
    - expect: After the final click, #canvas-log reads 'Clicked at 401, 201'.
  2. Read pixels at the three clicked surface positions.
    - expect: Pixels at (251, 151), (51, 51), and (401, 201) are all red ([226, 35, 26, 255]), showing earlier dots are not erased by later clicks.
    - expect: A pixel far from all three dots, such as (10, 50), remains transparent.

### 3. Keyboard Text Entry on the Canvas

**Seed:** `e2e/seed.spec.ts`

#### 3.1. Typing after a click draws text on the canvas without changing the log

**File:** `e2e/canvas/typing-draws-text.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/canvas, click the canvas at its center, record canvas.toDataURL(), then press 'H' and 'i' with the keyboard.
    - expect: #canvas-log still reads 'Clicked at 251, 151' (typing alone does not update the status text).
    - expect: The canvas data URL changed after typing, showing pixels were painted in the text row.
    - expect: The typed text 'Hi' does not appear anywhere in the page DOM text (page body text does not contain 'Hi' and no input/textarea holds it).
  2. Click the canvas at position { x: 50, y: 50 } after typing.
    - expect: #canvas-log updates to 'Clicked at 51, 51'.
    - expect: A red dot is drawn at (51, 51) while the previously typed text row remains on the canvas (no Enter was pressed).

#### 3.2. Enter submits typed text and resets the buffer for the next entry

**File:** `e2e/canvas/enter-submits-text.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/canvas, click the canvas, record canvas.toDataURL(), press 'H', 'i', then 'Enter'.
    - expect: #canvas-log text becomes 'Submitted: Hi'.
    - expect: After Enter the canvas data URL equals the data URL recorded right after the click, showing the typed text row was replaced by the cursor only.
  2. Press 'B' and 'Enter', then press 'Enter' again with no typing.
    - expect: After 'B' + Enter, #canvas-log reads 'Submitted: B' (previous text did not carry over).
    - expect: After the final bare Enter, #canvas-log textContent (trimmed) is 'Submitted:' with no character after the colon (the buffer was reset to empty).

#### 3.3. Backspace edits the typed buffer and non-character keys are ignored

**File:** `e2e/canvas/backspace-and-ignored-keys.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/canvas, click the canvas, then press 'a', 'b', 'c', 'Backspace', 'Backspace', 'Enter'.
    - expect: #canvas-log text becomes 'Submitted: a' (c and b were removed, a remained).
  2. Press 'Backspace' once (buffer already empty) and then 'Enter'.
    - expect: #canvas-log trimmed text is 'Submitted:' with nothing after the colon (backspace on an empty buffer does nothing).
  3. Press '5', '!', 'Space', 'Shift', 'ArrowLeft', then 'Enter'.
    - expect: #canvas-log textContent is 'Submitted: 5! ' (digits, punctuation, and space are appended; Shift and ArrowLeft are ignored).
    - expect: The page did not scroll or perform any default action for the handled keys.

### 4. Persistence and Reset

**Seed:** `e2e/seed.spec.ts`

#### 4.1. Reload clears canvas pixels and resets the log to its initial state

**File:** `e2e/canvas/reload-reset.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/canvas and record the initial canvas.toDataURL(). Then click the canvas, press 'H', 'i', 'Enter'.
    - expect: #canvas-log reads 'Submitted: Hi' and the canvas differs from its initial data URL.
  2. Reload the page (page.reload()) and wait for load.
    - expect: The page URL remains https://the-internet.herokuapp.com/canvas and heading 'Canvas' is visible.
    - expect: #canvas-log reads 'Nothing yet' again.
    - expect: The canvas toDataURL() equals the data URL recorded on the fresh first load (only the initial cursor is painted).
    - expect: The pixel at (251, 151) is transparent again ([0, 0, 0, 0]).
    - expect: document.activeElement is BODY, so keyboard input is ignored until the canvas is clicked again.
