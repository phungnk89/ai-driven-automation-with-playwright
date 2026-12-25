# Key Presses Test Plan

## Application Overview

Test the Key Presses page at https://the-internet.herokuapp.com/key_presses. The page contains an `<h3>Key Presses</h3>` heading, an explanatory paragraph, a form with a single text input `#target` (no name or action), and an empty green result paragraph `#result` (`rgb(0, 128, 0)`). No navigation or links are present in `#content`. A jQuery `$(document).keydown` handler maps `event.which` through a `keyboardMap` array and writes `You entered: <mapped name>` into `#result.innerHTML`; the page has no submit button and no persistence. The handler is bound to `document`, so it fires whether focus is in `#target`, on the page body, or on a heading. The result updates on `keydown` (verified with `keyboard.down('q')` before `keyup`), and only the most recent key is shown (`a` then `b` shows `B`). Reloading clears both `#result` and `#target`'s value.

Live-verified key mappings in headless Chromium:
- Letters report their uppercase name regardless of case or Shift: `a` and `A` and `Shift+A` all show `You entered: A` (while `#target` receives the actual character typed, e.g. `a`, `A`). `b` -> `B`, `z` -> `Z`. `0` -> `0`, `9` -> `9`. Space -> `SPACE` (`#target` value is a single space).
- Non-printing keys: Enter -> `ENTER`, Escape -> `ESCAPE`, Tab -> `TAB`, Backspace -> `BACK_SPACE`, Delete -> `DELETE`, Insert -> `INSERT`, Home -> `HOME`, End -> `END`, PageUp -> `PAGE_UP`, PageDown -> `PAGE_DOWN`, CapsLock -> `CAPS_LOCK`, ContextMenu -> `CONTEXT_MENU`, Pause -> `PAUSE`, ScrollLock -> `SCROLL_LOCK`, NumLock -> `NUM_LOCK`.
- Arrows: ArrowLeft -> `LEFT`, ArrowUp -> `UP`, ArrowRight -> `RIGHT`, ArrowDown -> `DOWN`. Function keys: F1 -> `F1`, F2 -> `F2`, F12 -> `F12`.
- Modifier keys alone: Control -> `CONTROL`, Shift -> `SHIFT`, Alt -> `ALT`, Meta -> `WIN`. Modifier combos report only the non-modifier key: `Control+a` -> `A`, `Control+c` -> `C`, `Control+v` -> `V`, `Control+z` -> `Z`, `Meta+a` -> `A`, `Alt+a` -> `A`, `Shift+Tab` -> `TAB`, `Control+Shift+A` -> `A`. For these combos `#target` stayed empty (no character was inserted).
- Symbols observed: Comma -> `COMMA`, Period -> `PERIOD`, Slash -> `SLASH`, Quote -> `QUOTE`, Backquote -> `BACK_QUOTE`, `BracketLeft` -> `OPEN_BRACKET`, Backslash -> `BACK_SLASH`, `NumpadAdd` -> `ADD`. Semicolon, Minus and Equal map to an empty name, producing the exact text `You entered: ` (with a trailing space) while `#target` receives `;`, `-`, `=`. Shifted symbols report the base key: `$` shows `You entered: 4` while `#target` receives `$`; `Shift+1` showed `You entered: 1` with `#target` value `1` in this environment. `Numpad1` mapped to `END` in headless Chromium.
- Out-of-map edge: synthetic `keydown` events dispatched with `which` 0 or 255 show `You entered: `; `which` 256 or 999 show `You entered: undefined`.
- Typing into `#target` inserts characters normally and still updates `#result` on every key; `Backspace` removes the preceding character and shows `BACK_SPACE`. Filling `#target` programmatically with `fill('abc')` does not fire `keydown`, so `#result` remains unchanged. Pressing `Enter` in `#target` submits the form as `GET /key_presses?`, navigating and clearing both `#result` and `#target` after the navigation completes.

Playwright notes: assert on `#result` with `toHaveText`; remember the trailing space in `You entered: ` for empty-map keys. `keyboard.press('é')` throws `Unknown key`, so use named Playwright keys or the synthetic-event approach for unmapped `which` values. For deterministic typing, click or focus `#target` (the document listener also works when a heading is clicked or the body has focus). Clear `#target` with `fill('')` between modifier combos so clipboard/selection state cannot leak between steps. Each scenario starts from a fresh `page.goto('/key_presses')`.

## Test Scenarios

### 1. Initial state

**Seed:** `e2e/seed.spec.ts`

#### 1.1. Fresh page shows empty input and empty result

**File:** `e2e/key-presses/initial-state.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/key_presses.
    - expect: Page title is 'The Internet'.
    - expect: Heading level 3 'Key Presses' is visible.
    - expect: The explanatory paragraph about pressing a key is visible.
    - expect: Text input `#target` is visible, enabled and has an empty value.
    - expect: `#target` has type 'text'.
  2. Read `#result` before any key is pressed.
    - expect: `#result` exists and its text is exactly empty ('').
    - expect: The computed color of `#result` is 'rgb(0, 128, 0)'.
    - expect: No text 'You entered:' is visible on the page.
  3. Inspect focus after load.
    - expect: The active element is the document body (no input focused by default).

### 2. Letters, digits and symbols

**Seed:** `e2e/seed.spec.ts`

#### 2.1. Pressing letter keys reports uppercase key names

**File:** `e2e/key-presses/letter-keys.spec.ts`

**Steps:**
  1. Navigate to /key_presses and focus `#target`.
  2. Press the `a` key once.
    - expect: `#result` shows 'You entered: A'.
    - expect: `#target` value is 'a'.
  3. Press `Shift+A`.
    - expect: `#result` shows 'You entered: A'.
    - expect: `#target` value is 'aA'.
  4. Press `b` and then `z`.
    - expect: After `b`, `#result` shows 'You entered: B' and `#target` value is 'aAb'.
    - expect: After `z`, `#result` shows 'You entered: Z' (last key replaces the previous result) and `#target` value is 'aAbz'.

#### 2.2. Digit, symbol and empty-mapping keys

**File:** `e2e/key-presses/digit-and-symbol-keys.spec.ts`

**Steps:**
  1. Navigate to /key_presses and focus `#target`.
  2. Press `0`, then `9`.
    - expect: After `0`, `#result` shows 'You entered: 0' and `#target` value is '0'.
    - expect: After `9`, `#result` shows 'You entered: 9' and `#target` value is '09'.
  3. Press `Shift+1` and then `$`.
    - expect: After `Shift+1`, `#result` shows 'You entered: 1' and `#target` value is '091' (observed behavior in this environment).
    - expect: After `$`, `#result` shows 'You entered: 4' and `#target` value is '091$'.
  4. Press Space, Comma, Period, Slash, Quote, Backquote, BracketLeft, Backslash and NumpadAdd one at a time.
    - expect: Space shows 'You entered: SPACE' and inserts a space in `#target`.
    - expect: `#result` shows 'You entered: COMMA' for Comma.
    - expect: `#result` shows 'You entered: PERIOD' for Period.
    - expect: `#result` shows 'You entered: SLASH' for Slash.
    - expect: `#result` shows 'You entered: QUOTE' for Quote.
    - expect: `#result` shows 'You entered: BACK_QUOTE' for Backquote.
    - expect: `#result` shows 'You entered: OPEN_BRACKET' for BracketLeft.
    - expect: `#result` shows 'You entered: BACK_SLASH' for Backslash.
    - expect: `#result` shows 'You entered: ADD' for NumpadAdd.
  5. Clear `#target` with `fill('')`, then press `Semicolon`, `Minus` and `Equal` one at a time.
    - expect: After Semicolon, `#result` text is exactly 'You entered: ' (trailing space, empty mapped name) and `#target` value is ';'.
    - expect: After Minus, `#result` text is exactly 'You entered: ' and `#target` value is ';-'.
    - expect: After Equal, `#result` text is exactly 'You entered: ' and `#target` value is ';-='.

### 3. Special keys, modifiers and arrows

**Seed:** `e2e/seed.spec.ts`

#### 3.1. Non-printing, navigation, arrow and function keys report mapped names

**File:** `e2e/key-presses/special-navigation-function-keys.spec.ts`

**Steps:**
  1. Navigate to /key_presses and focus `#target`.
  2. Press `Escape`, `Tab`, `Backspace`, `Delete` and `Insert`.
    - expect: Escape shows 'You entered: ESCAPE'.
    - expect: Tab shows 'You entered: TAB'.
    - expect: Backspace shows 'You entered: BACK_SPACE'.
    - expect: Delete shows 'You entered: DELETE'.
    - expect: Insert shows 'You entered: INSERT'.
  3. Press `CapsLock`, `ContextMenu`, `Pause`, `ScrollLock` and `NumLock`.
    - expect: Each press updates `#result` respectively to 'You entered: CAPS_LOCK', 'You entered: CONTEXT_MENU', 'You entered: PAUSE', 'You entered: SCROLL_LOCK' and 'You entered: NUM_LOCK'.
    - expect: `#target` value remains empty for these keys.
  4. Press `ArrowLeft`, `ArrowUp`, `ArrowRight` and `ArrowDown` one at a time.
    - expect: `#result` shows 'You entered: LEFT' after ArrowLeft.
    - expect: `#result` shows 'You entered: UP' after ArrowUp.
    - expect: `#result` shows 'You entered: RIGHT' after ArrowRight.
    - expect: `#result` shows 'You entered: DOWN' after ArrowDown.
  5. Press `Home`, `End`, `PageUp` and `PageDown`.
    - expect: `#result` shows 'You entered: HOME' after Home.
    - expect: `#result` shows 'You entered: END' after End.
    - expect: `#result` shows 'You entered: PAGE_UP' after PageUp.
    - expect: `#result` shows 'You entered: PAGE_DOWN' after PageDown.
  6. Press `F1`, `F2` and `F12` one at a time.
    - expect: `#result` shows 'You entered: F1' after F1.
    - expect: `#result` shows 'You entered: F2' after F2.
    - expect: `#result` shows 'You entered: F12' after F12.
    - expect: `#target` value remains empty for all navigation, arrow and function keys.
  7. Reload the page, focus `#target` and press `Enter` while waiting for the resulting navigation.
    - expect: Before the navigation completes, `#result` shows 'You entered: ENTER'.
    - expect: URL becomes https://the-internet.herokuapp.com/key_presses? (the form submits as GET with no fields).
    - expect: After the reload finishes, `#result` is empty and `#target` value is empty (transient state is not persisted in the URL).

#### 3.2. Modifiers alone and modifier combinations

**File:** `e2e/key-presses/modifier-combos.spec.ts`

**Steps:**
  1. Navigate to /key_presses and focus `#target`.
  2. Press `Control`, `Shift`, `Alt` and `Meta` one at a time.
    - expect: `#result` shows 'You entered: CONTROL' after Control.
    - expect: `#result` shows 'You entered: SHIFT' after Shift.
    - expect: `#result` shows 'You entered: ALT' after Alt.
    - expect: `#result` shows 'You entered: WIN' after Meta.
  3. Clear `#target` with `fill('')` and press `Control+a`.
    - expect: `#result` shows 'You entered: A' (only the letter is reported, not the combo).
    - expect: `#target` value stays empty.
  4. Clear `#target` before each press, then press `Control+c`, `Control+v`, `Control+z` and `Control+Shift+A` one at a time.
    - expect: `#result` shows 'You entered: C' after Control+c.
    - expect: `#result` shows 'You entered: V' after Control+v.
    - expect: `#result` shows 'You entered: Z' after Control+z.
    - expect: `#result` shows 'You entered: A' after Control+Shift+A.
    - expect: `#target` value stays empty after each combo.
  5. Clear `#target` before each press, then press `Meta+a`, `Alt+a` and `Shift+Tab`.
    - expect: `#result` shows 'You entered: A' after Meta+a.
    - expect: `#result` shows 'You entered: A' after Alt+a.
    - expect: `#result` shows 'You entered: TAB' after Shift+Tab.
    - expect: `#target` value stays empty after each combo.

### 4. Focus, typing and edge behavior

**Seed:** `e2e/seed.spec.ts`

#### 4.1. Typing into the target input updates the result on each keystroke

**File:** `e2e/key-presses/typing-in-target.spec.ts`

**Steps:**
  1. Navigate to /key_presses and click `#target`.
  2. Type `hello` with the keyboard.
    - expect: `#target` value is 'hello'.
    - expect: `#result` shows 'You entered: O' (the final typed character).
  3. Press `Backspace` while `#target` is focused.
    - expect: `#target` value is 'hell'.
    - expect: `#result` shows 'You entered: BACK_SPACE'.
  4. Press `h` via `keyboard.down('h')` and inspect `#result` before sending keyup.
    - expect: While the key is still down, `#result` already shows 'You entered: H' (updates on keydown).
    - expect: After `keyboard.up('h')`, `#target` value is 'hellh' and `#result` remains 'You entered: H'.

#### 4.2. Document-level listener fires without focus, and programmatic fill does not

**File:** `e2e/key-presses/document-listener-and-fill.spec.ts`

**Steps:**
  1. Navigate to /key_presses.
  2. Click the page heading (`h3`) so focus leaves any form control, then press `a`.
    - expect: `#result` shows 'You entered: A'.
    - expect: `#target` value remains empty (the key was not typed into the input).
  3. Press `ArrowDown` with the heading still focused, then press `a` and `b`.
    - expect: After ArrowDown, `#result` shows 'You entered: DOWN'.
    - expect: After `a` then `b`, `#result` shows 'You entered: B' (only the last key is displayed).
    - expect: `#target` value is still empty.
  4. Set `#target` value to 'abc' with `fill('abc')`.
    - expect: `#target` value is 'abc'.
    - expect: `#result` remains 'You entered: B' because `fill()` does not dispatch keydown events.
  5. Focus `#target` and press `x`.
    - expect: `#target` value is 'abcx'.
    - expect: `#result` shows 'You entered: X'.

#### 4.3. Keys outside the keyboard map yield blank or undefined names

**File:** `e2e/key-presses/unmapped-key-codes.spec.ts`

**Steps:**
  1. Navigate to /key_presses.
  2. Dispatch a synthetic bubbling `keydown` event on `document` whose `which` property is 0.
    - expect: `#result` text is exactly 'You entered: ' (trailing space).
  3. Dispatch the same event with `which` set to 255.
    - expect: `#result` text is exactly 'You entered: ' (the array contains an empty string at that index).
  4. Dispatch the same event with `which` set to 256, then with `which` set to 999.
    - expect: After 256, `#result` shows 'You entered: undefined'.
    - expect: After 999, `#result` shows 'You entered: undefined'.

### 5. Reload

**Seed:** `e2e/seed.spec.ts`

#### 5.1. Reload clears result and input value

**File:** `e2e/key-presses/reload-resets-state.spec.ts`

**Steps:**
  1. Navigate to /key_presses and press `a`, then `Space`.
    - expect: `#result` shows 'You entered: SPACE'.
    - expect: `#target` value is 'a '.
  2. Reload the page.
    - expect: `#result` text is empty.
    - expect: `#target` value is empty.
  3. Press `F1` after reload.
    - expect: `#result` shows 'You entered: F1'.
    - expect: `#target` value remains empty.
