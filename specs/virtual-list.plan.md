# Virtualized List Test Plan

## Application Overview

Test the Virtualized List page at https://the-internet.herokuapp.com/virtual_list. The page is fully client-side (one inline script) and has page title "The Internet", heading level 3 "Virtualized List", a description paragraph explaining that the list has 10,000 items and that only visible rows plus a few around them exist in the DOM, a scroll container `#viewport`, a spacer `#spacer` inside it, and a status line `#rendered-range` starting as "Rows in the DOM: 1 to 20 of 10000". `#viewport` has role="list", aria-label="Virtualized list", tabindex="0", fixed height 400px with 1px border (clientHeight 398px), overflow-y auto and scrollHeight 300000px (10000 items x 30px row height). The inline script defines `TOTAL = 10000`, `ROW = 30`, `BUFFER = 5`; on every scroll event it renders rows with indices (1-based) `first + 1` through `last + 1` where `first = Math.max(0, Math.floor(scrollTop / 30) - 5)` and `last = Math.min(9999, Math.ceil((scrollTop + clientHeight) / 30) + 5)`. Rendered rows are `div.virtual-row[role="listitem"]` with `data-index` (1-based item number), inline `style="top: <(index-1)*30>px"`, text "Item N", absolute positioning and 30px height. Verified windows at the default 1280x720 viewport: scrollTop 0 -> indexes 1..20 (20 rows, first top 0px, last top 570px, status "Rows in the DOM: 1 to 20 of 10000"); scrollTop 100 -> 1..23 (last top 660px); scrollTop 150 -> 1..25 (last top 720px); scrollTop 300 -> 6..30 (first top 150px, last top 870px); scrollTop 600 -> 16..40 (first top 450px, last top 1170px); scrollTop 1000 -> 29..53 (first top 840px, last top 1560px); scrollTop 5000 -> 162..186; scrollTop 150000 -> 4996..5020 (25 rows, first top 149850px, last top 150570px); scrollTop 299400 -> 9976..10000 (25 rows, first top 299250px, last top 299970px). Maximum scrollTop is 299602 (scrollHeight 300000 minus clientHeight 398): scrolling to 299999 or 300000 clamps to 299602 and renders its final window 9982..10000 (19 rows, status "Rows in the DOM: 9982 to 10000 of 10000", no rows beyond 10000). The DOM is rebuilt on each render (`spacer.innerHTML = ''`), so exactly one row per index exists and there are never more than 25 `.virtual-row` elements. Far-away items are absent from the DOM until scrolled into the buffered window (e.g. Item 5000 is absent at scrollTop 0 and present at scrollTop 150000; Item 9999 is absent at top and present at bottom). Mouse wheel scrolling works while hovering `#viewport` (wheel delta 300 -> scrollTop 300, rows 6..30). Keyboard scrolling works when `#viewport` is focused: PageDown moves scrollTop to 358 (rows 7..32, "Rows in the DOM: 7 to 32 of 10000") and End jumps to scrollTop 299602 (rows 9982..10000). Reloading resets scrollTop to 0 and restores rows 1..20. The page chrome has "Skip to content" (#content), home link "/", and footer links Elemental Selenium and Sauce Labs; no other controls exist. Tests can set `#viewport.scrollTop` via `locator.evaluate` to reach deterministic offsets, or use real wheel/keyboard input. Each scenario starts from a fresh page load and no state persists across reloads.

## Test Scenarios

### 1. Initial render and windowing

**Seed:** `e2e/seed.spec.ts`

#### 1.1. Initial page state and first rendered window

**File:** `e2e/virtual-list/initial-state.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/virtual_list.
    - expect: Page title is "The Internet".
    - expect: Heading level 3 "Virtualized List" is visible and the description paragraph mentions "10,000 items".
    - expect: `#viewport` has role "list", aria-label "Virtualized list", tabindex "0", computed overflow-y "auto" and height 400px (clientHeight 398, scrollHeight 300000).
    - expect: `#spacer` inline height is "300000px".
  2. Inspect the rendered rows.
    - expect: `#rendered-range` text is exactly "Rows in the DOM: 1 to 20 of 10000".
    - expect: Exactly 20 `.virtual-row` elements exist with `data-index` values 1 through 20 in order.
    - expect: Each row has role "listitem", text "Item N" matching its data-index, computed height 30px and position absolute.
    - expect: The first row ("Item 1") has inline top "0px" and the last row ("Item 20") has inline top "570px".
  3. Check that far-away items are not in the DOM.
    - expect: `.virtual-row[data-index="5000"]` and `.virtual-row[data-index="9999"]` have count 0.
    - expect: The viewport contains no `.virtual-row` with text "Item 5000" or "Item 9999".

#### 1.2. Scrolling to the middle renders the matching window

**File:** `e2e/virtual-list/middle-window.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/virtual_list.
    - expect: `#rendered-range` shows "Rows in the DOM: 1 to 20 of 10000".
  2. Set `#viewport.scrollTop` to 150000 (via `locator.evaluate`) and wait for the scroll render.
    - expect: `#viewport` scrollTop is 150000.
    - expect: `#rendered-range` text becomes "Rows in the DOM: 4996 to 5020 of 10000".
    - expect: Exactly 25 `.virtual-row` elements are rendered with consecutive `data-index` values 4996 through 5020.
    - expect: The first row is "Item 4996" with inline top "149850px" and the last row is "Item 5020" with inline top "150570px".
    - expect: All 25 data-index values are unique and no row outside 4996..5020 exists.

#### 1.3. Small scroll offsets keep the buffer window anchored at item 1

**File:** `e2e/virtual-list/top-buffer-windows.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/virtual_list.
    - expect: Initial range is "Rows in the DOM: 1 to 20 of 10000".
  2. Set `#viewport.scrollTop` to 100.
    - expect: `#rendered-range` text is "Rows in the DOM: 1 to 23 of 10000".
    - expect: Exactly 23 rows are rendered, indexes 1 through 23; the last row "Item 23" has inline top "660px".
  3. Set `#viewport.scrollTop` to 150.
    - expect: `#rendered-range` text is "Rows in the DOM: 1 to 25 of 10000".
    - expect: Exactly 25 rows are rendered, indexes 1 through 25; the last row "Item 25" has inline top "720px".
  4. Set `#viewport.scrollTop` to 300.
    - expect: `#rendered-range` text is "Rows in the DOM: 6 to 30 of 10000".
    - expect: Exactly 25 rows are rendered, indexes 6 through 30.
    - expect: The first row is "Item 6" with inline top "150px" and the last row is "Item 30" with inline top "870px".

#### 1.4. Window boundaries at arbitrary scroll offsets follow the 30px row math

**File:** `e2e/virtual-list/window-boundary-math.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/virtual_list.
    - expect: `#rendered-range` shows "Rows in the DOM: 1 to 20 of 10000".
  2. Set `#viewport.scrollTop` to 600.
    - expect: `#rendered-range` text is "Rows in the DOM: 16 to 40 of 10000".
    - expect: Exactly 25 rows are rendered, indexes 16 through 40; first "Item 16" top "450px", last "Item 40" top "1170px".
  3. Set `#viewport.scrollTop` to 1000.
    - expect: `#rendered-range` text is "Rows in the DOM: 29 to 53 of 10000".
    - expect: Exactly 25 rows are rendered, indexes 29 through 53; first "Item 29" top "840px", last "Item 53" top "1560px".

### 2. Bottom boundary and scrolling methods

**Seed:** `e2e/seed.spec.ts`

#### 2.1. Scrolling to the bottom renders and clamps the final window

**File:** `e2e/virtual-list/bottom-window-clamp.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/virtual_list.
    - expect: Initial range is "Rows in the DOM: 1 to 20 of 10000".
  2. Set `#viewport.scrollTop` to 999999 (beyond max scroll) and wait for the scroll render.
    - expect: `#viewport` scrollTop is clamped to 299602 (max scroll = 300000 - 398).
    - expect: `#rendered-range` text becomes "Rows in the DOM: 9982 to 10000 of 10000".
    - expect: Exactly 19 `.virtual-row` elements are rendered with consecutive indexes 9982 through 10000.
    - expect: The first row is "Item 9982" with inline top "299430px" and the last row is "Item 10000" with inline top "299970px".
    - expect: No `.virtual-row` has a `data-index` greater than 10000.
  3. Set `#viewport.scrollTop` to 299400.
    - expect: `#rendered-range` text becomes "Rows in the DOM: 9976 to 10000 of 10000".
    - expect: Exactly 25 rows are rendered, indexes 9976 through 10000; first "Item 9976" top "299250px", last "Item 10000" top "299970px".

#### 2.2. Far-away rows are created on demand and removed when scrolled away

**File:** `e2e/virtual-list/rows-created-on-demand.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/virtual_list.
    - expect: Exactly 20 `.virtual-row` elements exist (indexes 1..20).
    - expect: `.virtual-row[data-index="9999"]` has count 0 and text "Item 9999" is not present in the DOM.
  2. Set `#viewport.scrollTop` to 299400.
    - expect: `#rendered-range` text is "Rows in the DOM: 9976 to 10000 of 10000".
    - expect: `.virtual-row[data-index="9999"]` is visible with text "Item 9999".
    - expect: The last row "Item 10000" is visible.
    - expect: `.virtual-row[data-index="1"]` has count 0 (top rows were removed from the DOM).
    - expect: Total `.virtual-row` count is 25.
  3. Set `#viewport.scrollTop` back to 0.
    - expect: `#rendered-range` returns to "Rows in the DOM: 1 to 20 of 10000".
    - expect: Exactly 20 rows with indexes 1 through 20 exist and "Item 1" is visible.
    - expect: `.virtual-row[data-index="9999"]` and `.virtual-row[data-index="10000"]` have count 0 again.

#### 2.3. Mouse wheel scrolling over the viewport updates the window

**File:** `e2e/virtual-list/mouse-wheel-scroll.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/virtual_list.
    - expect: `#viewport` scrollTop is 0 and `#rendered-range` shows "Rows in the DOM: 1 to 20 of 10000".
  2. Hover `#viewport` and perform `page.mouse.wheel(0, 300)`; wait for the scroll event to render.
    - expect: `#viewport` scrollTop becomes 300.
    - expect: `#rendered-range` text becomes "Rows in the DOM: 6 to 30 of 10000".
    - expect: Exactly 25 rows are rendered with indexes 6 through 30.
    - expect: "Item 6" is visible at the top of the rendered window (inline top "150px").

#### 2.4. Keyboard scrolling with PageDown and End

**File:** `e2e/virtual-list/keyboard-scroll.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/virtual_list and focus `#viewport`.
    - expect: `#viewport` is focused (it has tabindex "0") and scrollTop is 0.
  2. Press PageDown and wait for the scroll render.
    - expect: `#viewport` scrollTop becomes 358.
    - expect: `#rendered-range` text becomes "Rows in the DOM: 7 to 32 of 10000".
    - expect: Exactly 25 rows are rendered with indexes 7 through 32, first "Item 7".
  3. Press End and wait for the scroll render.
    - expect: `#viewport` scrollTop becomes 299602.
    - expect: `#rendered-range` text becomes "Rows in the DOM: 9982 to 10000 of 10000".
    - expect: "Item 10000" is visible and rows count is 19.

### 3. Consistency and reset behavior

**Seed:** `e2e/seed.spec.ts`

#### 3.1. Reload resets scroll position and rendered window

**File:** `e2e/virtual-list/reload-reset.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/virtual_list.
    - expect: `#viewport` scrollTop is 0 and `#rendered-range` shows "Rows in the DOM: 1 to 20 of 10000".
  2. Set `#viewport.scrollTop` to 999999.
    - expect: `#rendered-range` shows "Rows in the DOM: 9982 to 10000 of 10000" and "Item 10000" is visible.
  3. Reload the page and wait for load.
    - expect: `#viewport` scrollTop is 0.
    - expect: `#rendered-range` text is "Rows in the DOM: 1 to 20 of 10000".
    - expect: Exactly 20 rows are rendered with indexes 1 through 20 and first row inline top "0px".
    - expect: `.virtual-row[data-index="10000"]` has count 0.

#### 3.2. Row accessibility attributes and geometry stay consistent in a middle window

**File:** `e2e/virtual-list/row-consistency.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/virtual_list.
    - expect: Role "list" with accessible name "Virtualized list" is visible (getByRole("list", { name: "Virtualized list" })).
  2. Set `#viewport.scrollTop` to 150000 and wait for the scroll render.
    - expect: The list role contains exactly 25 listitem descendants (roles listitem on each `.virtual-row`).
    - expect: `#rendered-range` text is "Rows in the DOM: 4996 to 5020 of 10000".
    - expect: Every rendered `.virtual-row` has a `data-index`, text exactly "Item <data-index>", inline top "<(data-index - 1) * 30>px" and computed height 30px.
    - expect: The data-index values are strictly ascending 4996, 4997, ..., 5020 with no duplicates or gaps.
    - expect: The first rendered row's bounding box is 30px high and its top is above or at the viewport's top edge plus the buffer offset (inline top 149850px).
