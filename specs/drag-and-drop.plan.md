# Drag and Drop Test Plan

## Application Overview

Test the Drag and Drop page at https://the-internet.herokuapp.com/drag_and_drop. The page has a level-3 heading 'Drag and Drop' and a container #columns with exactly two square tiles: <div class="column" id="column-a" draggable="true"><header>A</header></div> and <div class="column" id="column-b" draggable="true"><header>B</header></div>, displayed side by side (each 150x150 CSS px, column-a to the left of column-b). There is no explanatory paragraph. The inline script implements native HTML5 drag and drop: dragstart sets the dragged tile's inline opacity to '0.4', stores it in the module-level variable dragSrcEl and puts its innerHTML (e.g. '<header>A</header>') into e.dataTransfer as 'text/html' with effectAllowed 'move'; dragover calls preventDefault and sets dropEffect 'move'; dragenter adds class 'over' to the hovered tile (CSS shows a dashed border); dragleave removes 'over'; drop calls stopPropagation and, only if dragSrcEl is not the drop target, swaps the two tiles' innerHTML (dragSrcEl.innerHTML = target.innerHTML; target.innerHTML = dataTransfer.getData('text/html')); dragend removes 'over' from every .column and restores the dragged tile's opacity to '1'. Consequences: dragging A onto B or B onto A both produce column-a showing 'B' and column-b showing 'A'; dragging back restores the original; dropping onto the same tile does nothing; dropping outside the tiles does nothing to the letters and dragend resets opacity to '1' and removes 'over' (the dragged tile keeps inline opacity '1' after a completed drag until the next reload). State is not persisted: a page reload restores A and B with no inline styles or classes. The tiles are plain divs with no tabindex, role or keyboard handlers, so the swap is mouse/pointer-only (not keyboard operable). Playwright notes: locator.dragTo() works for this native HTML5 drag and drop in Chromium (verified: page.locator('#column-a').dragTo(page.locator('#column-b')) swaps the headers); if a more controlled gesture is needed, use page.mouse.move/down/move(steps)/up with the tiles' bounding boxes - a small initial move after mouse.down is required for Chromium to start the drag, and mid-drag state shows the source opacity '0.4' and target class 'over'. Reading the current letters: page.locator('#column-a header') textContent; classes/opacity via page.evaluate. For deterministic visual-feedback checks, synthetic events can be dispatched in page.evaluate with new DataTransfer() and new DragEvent('dragstart'|'dragenter'|'dragleave'|'drop'|'dragend', { bubbles: true, cancelable: true, dataTransfer: dt }) on #column-a/#column-b. Every scenario starts from a fresh page load and is independent.

## Test Scenarios

### 1. Real drag and drop interactions

**Seed:** `e2e/seed.spec.ts`

#### 1.1. Initial page state

**File:** `e2e/drag-and-drop/initial-state.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/drag_and_drop (baseURL + /drag_and_drop).
    - expect: Page title is 'The Internet'.
    - expect: Heading level 3 'Drag and Drop' is visible.
    - expect: Container #columns contains exactly two .column tiles: #column-a with header text 'A' and #column-b with header text 'B'.
    - expect: Both tiles are visible, enabled and have the draggable attribute set to 'true'.
    - expect: #column-a is positioned to the left of #column-b (bounding box x of A is less than x of B, same vertical position).
    - expect: Neither tile has inline opacity set and neither has the 'over' class.
  2. Inspect the header and footer links.
    - expect: 'Skip to content' link targets '#content', home link 'The Internet: home' points to '/', and footer 'Elemental Selenium' / 'Sauce Labs' links are visible.

#### 1.2. Drag column A onto column B swaps the letters

**File:** `e2e/drag-and-drop/drag-a-onto-b.spec.ts`

**Steps:**
  1. Navigate to /drag_and_drop and confirm the initial letters are column-a = 'A' and column-b = 'B'.
    - expect: Both tiles are visible with headers 'A' and 'B'.
  2. Drag #column-a onto #column-b (page.locator('#column-a').dragTo(page.locator('#column-b'))).
    - expect: #column-a now displays 'B' and #column-b displays 'A' (the innerHTML headers were swapped).
    - expect: The page URL is still https://the-internet.herokuapp.com/drag_and_drop (no navigation).
    - expect: No element has the 'over' class after the drag ends and the dragged tile #column-a has inline opacity '1'.

#### 1.3. Consecutive swaps alternate and then restore the letters

**File:** `e2e/drag-and-drop/consecutive-swaps.spec.ts`

**Steps:**
  1. Navigate to /drag_and_drop and drag #column-a onto #column-b.
    - expect: #column-a shows 'B' and #column-b shows 'A'.
  2. Drag #column-b (currently showing 'A') onto #column-a.
    - expect: #column-a shows 'A' and #column-b shows 'B' again (swap is reversible).
    - expect: No 'over' class remains and no navigation happens.
  3. Drag #column-a onto #column-b once more.
    - expect: #column-a shows 'B' and #column-b shows 'A'.
    - expect: Both tiles remain visible, same size and responsive (drag events still attached).

#### 1.4. Dropping a column onto itself does nothing

**File:** `e2e/drag-and-drop/drag-onto-self.spec.ts`

**Steps:**
  1. Navigate to /drag_and_drop and drag #column-a onto #column-a (dragTo with the same source and target).
    - expect: #column-a still displays 'A' and #column-b still displays 'B'.
    - expect: No navigation occurs.
  2. Drag #column-b onto #column-b.
    - expect: The letters remain column-a = 'A' and column-b = 'B'.
    - expect: No 'over' class remains and the dragged tile's opacity is restored to '1'.

#### 1.5. Dropping outside the tiles does not swap and resets the visual state

**File:** `e2e/drag-and-drop/drop-outside.spec.ts`

**Steps:**
  1. Navigate to /drag_and_drop and perform a manual drag with the mouse: move to the centre of #column-a, mouse.down(), move ~25px right in steps to start the drag, then move over the 'Drag and Drop' heading and hold.
    - expect: Mid-drag, #column-a has inline opacity '0.4' (source is dimmed).
    - expect: Neither tile has the 'over' class (the pointer is outside both tiles).
    - expect: The letters are still column-a = 'A' and column-b = 'B'.
  2. Release the mouse button over the heading.
    - expect: The drop is not handled: column-a stays 'A' and column-b stays 'B'.
    - expect: #column-a opacity is restored to '1' and no 'over' class remains (dragend cleanup).
    - expect: The page URL is unchanged.

#### 1.6. Clicking or double-clicking tiles does not swap them (negative)

**File:** `e2e/drag-and-drop/click-does-not-swap.spec.ts`

**Steps:**
  1. Navigate to /drag_and_drop and click #column-a, then double-click #column-b.
    - expect: No letters change: column-a is 'A' and column-b is 'B'.
    - expect: No drag state is applied: neither tile has class 'over' and no inline opacity is set.
  2. Click and hold #column-a, move the pointer a few pixels (less than a drag) and release, still inside #column-a.
    - expect: No swap occurs (dropping on the same tile does not swap); letters remain 'A' and 'B'.
    - expect: Any transient opacity from starting a drag is restored to '1' by dragend.

### 2. Drag events and visual feedback

**Seed:** `e2e/seed.spec.ts`

#### 2.1. Dragstart dims the source and stores its HTML in dataTransfer

**File:** `e2e/drag-and-drop/dragstart-data-and-opacity.spec.ts`

**Steps:**
  1. Navigate to /drag_and_drop and, in page.evaluate, create a new DataTransfer() and dispatch a 'dragstart' DragEvent (bubbles: true, cancelable: true, dataTransfer: dt) on #column-a.
    - expect: #column-a inline style opacity becomes '0.4'.
    - expect: dt.types contains 'text/html'.
    - expect: dt.getData('text/html') equals '<header>A</header>'.
  2. Dispatch a 'dragend' DragEvent on #column-a.
    - expect: #column-a inline opacity returns to '1'.
    - expect: The letters are unchanged (column-a 'A', column-b 'B').

#### 2.2. Dragenter adds and dragleave removes the over highlight

**File:** `e2e/drag-and-drop/dragenter-dragleave-over-class.spec.ts`

**Steps:**
  1. Navigate to /drag_and_drop, create a DataTransfer and dispatch 'dragstart' on #column-a.
    - expect: #column-a opacity is '0.4' and dt contains '<header>A</header>' as 'text/html'.
  2. Dispatch 'dragenter' on #column-b.
    - expect: #column-b has class 'column over' (added highlight).
    - expect: #column-a does not have class 'over'.
  3. Dispatch 'dragleave' on #column-b.
    - expect: #column-b class is back to 'column' (over removed).
    - expect: No swap has occurred: column-a is still 'A' and column-b is still 'B'.
  4. Dispatch 'dragenter' then 'drop' on #column-b, then 'dragend' on #column-a.
    - expect: After drop, the letters are swapped: column-a shows 'B' and column-b shows 'A'.
    - expect: After dragend, #column-a opacity is '1' and no tile has the 'over' class (dragend removes 'over' from all columns).

#### 2.3. Synthetic drop onto the same tile leaves content unchanged and dragend cleans up

**File:** `e2e/drag-and-drop/synthetic-self-drop-cleanup.spec.ts`

**Steps:**
  1. Navigate to /drag_and_drop and in page.evaluate dispatch 'dragstart' then 'dragenter' then 'drop' on #column-a with the same DataTransfer.
    - expect: The content is NOT swapped: #column-a still shows 'A' and #column-b still shows 'B' (handleDrop ignores drops where dragSrcEl is the target).
    - expect: Before dragend, #column-a still has inline opacity '0.4' and class 'over' (cleanup only happens on dragend).
  2. Dispatch 'dragend' on #column-a.
    - expect: #column-a inline opacity becomes '1'.
    - expect: No tile has the 'over' class.

### 3. Persistence and accessibility

**Seed:** `e2e/seed.spec.ts`

#### 3.1. Reload restores the initial A/B arrangement

**File:** `e2e/drag-and-drop/reload-restores-state.spec.ts`

**Steps:**
  1. Navigate to /drag_and_drop and drag #column-a onto #column-b.
    - expect: The letters swap: column-a shows 'B' and column-b shows 'A'.
  2. Reload the page (page.reload()).
    - expect: Heading 'Drag and Drop' is visible.
    - expect: #column-a shows 'A' and #column-b shows 'B' again (state is not persisted).
    - expect: Neither tile has inline opacity or the 'over' class.
  3. Drag #column-a onto #column-b again after the reload.
    - expect: The swap works again: column-a shows 'B' and column-b shows 'A'.

#### 3.2. Tiles are not keyboard operable (negative)

**File:** `e2e/drag-and-drop/keyboard-not-supported.spec.ts`

**Steps:**
  1. Navigate to /drag_and_drop and inspect focusability of the tiles.
    - expect: #column-a and #column-b are <div> elements with tabIndex -1 and no tabindex attribute, no role and no key event handlers (not keyboard focusable).
  2. Press Tab repeatedly, then press Enter and Space, and inspect the state.
    - expect: Document focus (document.activeElement) is never #column-a or #column-b.
    - expect: The letters remain column-a = 'A' and column-b = 'B' (no swap can be performed from the keyboard).
