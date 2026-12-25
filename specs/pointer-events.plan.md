# Pointer Events Test Plan

## Application Overview

Test the Pointer Events page at https://the-internet.herokuapp.com/pointer_events (slug: `pointer-events`). The page returns HTTP 200, is titled "The Internet", and shows heading level 3 "Pointer Events" with a paragraph describing widgets driven by `pointerdown`/`pointermove`/`pointerup` events (mouse, pen, touch; not HTML5 drag and drop). Three widgets are present under level-4 headings "Sortable list", "Swipe", and "Long press". Live-verified behavior:

- **Sortable list** (`#sortable`): a `<ul>` with four `<li>` items: `data-id="1"` "First", `data-id="2"` "Second", `data-id="3"` "Third", `data-id="4"` "Fourth". None has a `draggable` attribute; the list and the other two widgets have computed `touch-action: none`. The paragraph `#order` starts as `Order: First, Second, Third, Fourth`. Pointerdown on an item adds class `dragging` to it, calls `setPointerCapture`, and cancels the default. Pointermove while dragging reorders the dragged `<li>` among its siblings based on the pointer's `clientY` relative to the other items' vertical midpoints. `#order` is NOT updated during the drag; it is rebuilt from the current DOM order only on pointerup/pointercancel (the drop), when the `dragging` class is also removed. Live-observed with an explicit mouse gesture at a 1280x720 viewport: dragging "First" down to below the last item (`y = fourth.y + fourth.height + 40`) yields `Order: Second, Third, Fourth, First`; dragging "Fourth" to the top (`y = first.y + 2`) yields `Order: Fourth, First, Second, Third`. Clicking an item without moving leaves the order unchanged. Mid-list drops are sensitive to live reflow, so prefer dropping beyond the first/last item for stable assertions. Reloading restores the initial order.
- **Swipe** (`#swipe-area`): a box labelled "Swipe left or right here"; the paragraph `#swipe-result` starts as `No swipe yet`. Pointerdown on the area records `clientX` and captures the pointer. Pointerup computes horizontal `distance = clientX - startX` (vertical movement is ignored). If `|distance| >= 50` the result is `Swiped right (<pointerType>)` for positive distance or `Swiped left (<pointerType>)` for negative distance; if `|distance| < 50` it is `Too short to be a swipe`. `pointerType` is supplied by the browser (`mouse`, `touch`, `pen`). Live-observed: a 100px right mouse swipe gives `Swiped right (mouse)`; a 120px left mouse swipe gives `Swiped left (mouse)`; 30, 49 and -49px give `Too short to be a swipe`; exactly 50 and -50px count as swipes (`Swiped right (mouse)` / `Swiped left (mouse)`). A gesture whose pointerdown starts outside the area is ignored (result stays unchanged), a zero-dx vertical drag gives `Too short to be a swipe`, and because of pointer capture a drag that starts inside the area and releases outside still reports the direction and pointer type.
- **Long press** (`#long-press`): a `<button type="button">` labelled "Press and hold"; the paragraph `#press-result` starts as `Not pressed yet`. On pointerdown a timer starts (800 ms) and does not clear the previous result text. If the button is still held when the timer fires, `#press-result` becomes `Long press`; that text remains after release. On pointerup, if the long-press threshold was not reached, the result becomes `Short press (hold for 800 ms)`. Moving the pointer off the button (`pointerleave`) clears the pending timer, so no long press fires. The button also cancels `contextmenu`. Live-observed with mouse: releasing after ~100–200 ms gives `Short press (hold for 800 ms)`; holding ~900–1000 ms gives `Long press` while still down and after release; a subsequent short press resets the text to `Short press (hold for 800 ms)`; moving the pointer away at 300 ms and waiting 900 ms leaves a fresh page at `Not pressed yet`. Keyboard activation does NOT drive these handlers: focusing the button and pressing or holding Space leaves `#press-result` at `Not pressed yet` (accessibility gap; pointer events only). Touch (via CDP) behaves like mouse with pointerType `touch`: short touch gives `Short press (hold for 800 ms)` and a 900 ms hold gives `Long press`.

Playwright notes (live-verified unless marked API guidance): Playwright's `locator.click()` auto-scrolls, but `page.mouse` coordinates are viewport-relative and do NOT scroll automatically. At a 1280x720 viewport the Swipe area sits below the fold (needs ~68px scroll) and the Long press button needs ~390px scroll; always call `locator.scrollIntoViewIfNeeded()` and then re-read `locator.boundingBox()` before `page.mouse.move/down/up`, or gestures silently hit nothing. Use `page.mouse.move(x, y, { steps: n })` to generate intermediate pointermove events. For drags, drop clearly above the first item or below the last item to avoid ambiguity from items shifting during the drag; `locator.dragTo()` also worked for dragging Fourth to First. Remember `#order`, `#swipe-result`, and `#press-result` update only on pointerup/drop (except the long-press timer while held). For touch gestures, use `browser.newContext({ hasTouch: true, isMobile: true })` and a CDP session (`context.newCDPSession(page)` + `Input.dispatchTouchEvent` with `touchStart`/`touchMove`/`touchEnd`) — API-only guidance, because Playwright's `page.touchscreen` API only supports `tap()` and `page.mouse` always produces pointerType `mouse`. Each scenario starts from a fresh `page.goto('/pointer_events')`.

## Test Scenarios

### 1. Sortable list

**Seed:** `e2e/seed.spec.ts`

#### 1.1. Initial state of all pointer widgets

**File:** `e2e/pointer-events/initial-state.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/pointer_events.
    - expect: The response status is 200 and the document title is "The Internet".
    - expect: Heading level 3 "Pointer Events" is visible.
    - expect: Level-4 headings are "Sortable list", "Swipe", and "Long press".
  2. Inspect the sortable list.
    - expect: `#sortable` has exactly four `<li>` children with texts `First`, `Second`, `Third`, `Fourth` and `data-id` values `1`, `2`, `3`, `4` in that order.
    - expect: None of the list items has a `draggable` attribute.
    - expect: No list item has the `dragging` class.
    - expect: `#order` text is `Order: First, Second, Third, Fourth`.
    - expect: The computed `touch-action` of `#sortable` is `none`.
  3. Inspect the swipe area.
    - expect: `#swipe-area` is visible with text "Swipe left or right here" and computed `touch-action: none`.
    - expect: `#swipe-result` text is `No swipe yet`.
  4. Inspect the long-press control.
    - expect: `#long-press` is a `<button>` with `type="button"`, text "Press and hold", and computed `touch-action: none`.
    - expect: `#press-result` text is `Not pressed yet`.

#### 1.2. Dragging First below the list moves it to the end and reports only on drop

**File:** `e2e/pointer-events/drag-first-to-bottom.spec.ts`

**Steps:**
  1. Navigate to /pointer_events, scroll `#sortable` into view, and read the bounding boxes of the `First` and `Fourth` items.
    - expect: `#order` is `Order: First, Second, Third, Fourth`.
  2. Move the mouse to the center of First, press and hold, and move down 8px.
    - expect: The `First` list item has class `dragging`.
  3. Move the mouse in steps to the horizontal center of the list at `y = fourthBox.y + fourthBox.height + 40` (below the last item), without releasing.
    - expect: While the pointer is still down, `#order` still shows `Order: First, Second, Third, Fourth` (not updated during the drag).
    - expect: The `First` item still has class `dragging`.
  4. Release the mouse button.
    - expect: `#order` becomes `Order: Second, Third, Fourth, First`.
    - expect: The list item texts are `Second`, `Third`, `Fourth`, `First` in DOM order.
    - expect: The `First` item no longer has the `dragging` class.
  5. Reload the page.
    - expect: `#order` resets to `Order: First, Second, Third, Fourth` with items `First`, `Second`, `Third`, `Fourth`.
    - expect: `#swipe-result` resets to `No swipe yet` and `#press-result` resets to `Not pressed yet`.

#### 1.3. Dragging Fourth to the top places it before First

**File:** `e2e/pointer-events/drag-fourth-to-top.spec.ts`

**Steps:**
  1. Navigate to /pointer_events, scroll `#sortable` into view, and read the boxes of `Fourth` and `First`.
    - expect: `#order` is `Order: First, Second, Third, Fourth`.
  2. Press on the center of `Fourth`, move in steps up to the horizontal center of the list at `y = firstBox.y + 2`, and release.
    - expect: During the drag `Fourth` has class `dragging`.
    - expect: After release `#order` is `Order: Fourth, First, Second, Third`.
    - expect: The list item texts are `Fourth`, `First`, `Second`, `Third`.
    - expect: `Fourth` no longer has the `dragging` class.

#### 1.4. Clicking an item without moving leaves the order unchanged

**File:** `e2e/pointer-events/click-without-moving.spec.ts`

**Steps:**
  1. Navigate to /pointer_events and scroll `#sortable` into view.
    - expect: `#order` is `Order: First, Second, Third, Fourth`.
  2. Click the `Second` item (`#sortable li[data-id="2"]`) with a normal click (press and release at the same point, no move between).
    - expect: `#order` remains `Order: First, Second, Third, Fourth`.
    - expect: List item texts remain `First`, `Second`, `Third`, `Fourth`.
    - expect: No list item retains the `dragging` class.

### 2. Swipe

**Seed:** `e2e/seed.spec.ts`

#### 2.1. Mouse swipes right and left report direction and pointer type

**File:** `e2e/pointer-events/swipe-mouse-directions.spec.ts`

**Steps:**
  1. Navigate to /pointer_events, scroll `#swipe-area` into view, and re-read its bounding box.
    - expect: `#swipe-result` is `No swipe yet`.
  2. Press at `(centerX - 50, centerY)`, move to `(centerX + 50, centerY)` in 10 steps, and release.
    - expect: `#swipe-result` is `Swiped right (mouse)`.
  3. Press at `(centerX + 60, centerY)`, move to `(centerX - 60, centerY)` in 10 steps, and release.
    - expect: `#swipe-result` is `Swiped left (mouse)`.

#### 2.2. Swipe threshold boundary at 49 versus 50 pixels

**File:** `e2e/pointer-events/swipe-threshold.spec.ts`

**Steps:**
  1. Navigate to /pointer_events, scroll `#swipe-area` into view, and re-read its box.
    - expect: `#swipe-result` is `No swipe yet`.
  2. Perform a 30px right mouse swipe (press, move 30px right, release).
    - expect: `#swipe-result` is `Too short to be a swipe`.
  3. Perform a 49px right mouse swipe.
    - expect: `#swipe-result` remains `Too short to be a swipe`.
  4. Perform a 50px right mouse swipe.
    - expect: `#swipe-result` is `Swiped right (mouse)` (50px is inclusive).
  5. Perform a 49px left mouse swipe, then a 50px left mouse swipe.
    - expect: After the 49px swipe `#swipe-result` is `Too short to be a swipe`.
    - expect: After the 50px left swipe `#swipe-result` is `Swiped left (mouse)`.

#### 2.3. Swipe edge cases: start location, vertical movement and release outside

**File:** `e2e/pointer-events/swipe-edge-cases.spec.ts`

**Steps:**
  1. Navigate to /pointer_events and scroll `#swipe-area` into view; read its box.
    - expect: `#swipe-result` is `No swipe yet`.
  2. Press the mouse at `(swipeBox.x - 30, centerY)` (outside the area), drag into the area by moving 100px right, and release.
    - expect: `#swipe-result` remains `No swipe yet` because the pointerdown did not occur on the swipe area.
  3. Press inside the area at `(centerX, centerY)`, move straight down 40px at the same x, and release.
    - expect: `#swipe-result` is `Too short to be a swipe` (zero horizontal distance).
  4. Press inside near the left edge at `(swipeBox.x + 80, centerY)`, move 120px left to outside the area, and release.
    - expect: `#swipe-result` is `Swiped left (mouse)` (pointer capture keeps the gesture).
  5. Move the mouse elsewhere and release without pressing.
    - expect: `#swipe-result` stays `Swiped left (mouse)`.

### 3. Long press

**Seed:** `e2e/seed.spec.ts`

#### 3.1. Short press and long hold produce distinct results

**File:** `e2e/pointer-events/long-press-timing.spec.ts`

**Steps:**
  1. Navigate to /pointer_events, scroll `#long-press` into view, and re-read its bounding box.
    - expect: `#press-result` is `Not pressed yet`.
  2. Press at the button center, wait ~200 ms while still held, then release.
    - expect: While held at ~200 ms, `#press-result` is still `Not pressed yet`.
    - expect: After release, `#press-result` is `Short press (hold for 800 ms)`.
  3. Press and hold again; wait ~900 ms while still held.
    - expect: While still held, `#press-result` becomes `Long press`.
    - expect: Release the mouse; `#press-result` remains `Long press`.
  4. Press again, wait ~100 ms, and release.
    - expect: `#press-result` becomes `Short press (hold for 800 ms)` again.

#### 3.2. Leaving the button early cancels long press; keyboard does not trigger it

**File:** `e2e/pointer-events/long-press-cancel-and-keyboard.spec.ts`

**Steps:**
  1. Navigate to /pointer_events, scroll `#long-press` into view, and read its box.
    - expect: `#press-result` is `Not pressed yet`.
  2. Press at the button center, wait ~250 ms, then move the mouse ~120px below the button (leaving it) and wait ~900 ms.
    - expect: `#press-result` remains `Not pressed yet` (timer cancelled by pointerleave).
    - expect: Release the mouse; `#press-result` is still `Not pressed yet`.
  3. Press and release the button with a short ~100 ms click.
    - expect: `#press-result` is `Short press (hold for 800 ms)`.
  4. Reload the page to get a fresh state, focus `#long-press`, and press Space; then hold Space for ~1000 ms and release.
    - expect: `#press-result` remains `Not pressed yet` after the short Space press.
    - expect: `#press-result` remains `Not pressed yet` while Space is held and after release (keyboard activation is not wired to the pointer handlers).

### 4. Touch support

**Seed:** `e2e/seed.spec.ts`

#### 4.1. Touch gestures via CDP drive swipe and long-press with pointerType touch

**File:** `e2e/pointer-events/touch-gestures-cdp.spec.ts`

**Steps:**
  1. Create a context with `hasTouch: true` and `isMobile: true` (e.g. viewport 390x844), navigate to /pointer_events, and scroll `#swipe-area` into view.
    - expect: `#swipe-result` is `No swipe yet`.
    - expect: API-only guidance: obtain a CDP session with `context.newCDPSession(page)` and dispatch `Input.dispatchTouchEvent` (`touchStart`/`touchMove`/`touchEnd`), since `page.touchscreen` only supports `tap()` and `page.mouse` reports pointerType `mouse`.
  2. Dispatch a touch swipe right by 120px across the center of `#swipe-area`.
    - expect: `#swipe-result` is `Swiped right (touch)`.
  3. Dispatch a touch swipe left by 120px, then a 30px touch swipe.
    - expect: After the left swipe `#swipe-result` is `Swiped left (touch)`.
    - expect: After the 30px swipe `#swipe-result` is `Too short to be a swipe`.
  4. Scroll `#long-press` into view, dispatch `touchStart` at its center, wait ~900 ms, read the result, then dispatch `touchEnd`.
    - expect: While held, `#press-result` is `Long press`.
    - expect: After `touchEnd`, `#press-result` remains `Long press`.
  5. Dispatch another touchStart at the button center, wait ~150 ms, and dispatch `touchEnd`.
    - expect: `#press-result` becomes `Short press (hold for 800 ms)`.
    - expect: Reloading the page restores `#order` to `Order: First, Second, Third, Fourth`, `#swipe-result` to `No swipe yet`, and `#press-result` to `Not pressed yet`.
