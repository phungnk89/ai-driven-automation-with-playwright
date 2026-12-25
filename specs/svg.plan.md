# SVG Test Plan

## Application Overview

Test the SVG page at https://the-internet.herokuapp.com/svg. The document title is 'The Internet' and the heading is h3 'SVG'. The page explains that the inline SVG chart's elements live in their own namespace (so XPath needs `local-name()`, e.g. `*[local-name()='rect']`) and that clicking a bar selects it while clicking the circle changes its colour. The page contains one inline `<svg id="chart">` with namespace `http://www.w3.org/2000/svg`, attributes width 420, height 260, viewBox "0 0 420 260", `role="img"`, and `aria-labelledby="chart-title"`. Inside it: `<title id="chart-title">Fruit sales</title>` (no `<desc>`); `<g id="bars" transform="translate(40, 20)">` containing three `<rect class="bar">` bars and three axis `<text>` labels (Apples at x 25 y 220, Bananas at x 95 y 220, Cherries at x 165 y 220, all text-anchor middle); `<circle id="toggle-circle" cx="330" cy="110" r="45" fill="#abe082" stroke="#192319" stroke-width="2">`; and `<text id="circle-label" x="330" y="115" text-anchor="middle" pointer-events="none">Click me</text>`. The bars are `#bar-apples` (x 0, y 80, width 50, height 120, data-label Apples, data-value 120), `#bar-bananas` (x 70, y 20, width 50, height 180, data-label Bananas, data-value 180), and `#bar-cherries` (x 140, y 140, width 50, height 60, data-label Cherries, data-value 60); all three initially have fill `#334bc3`. Paragraph `#result` initially reads 'Nothing selected'. Clicking a bar sets all bars' fill to `#334bc3`, sets the clicked bar's fill to `#f55524`, and updates `#result` to `Selected <data-label>: <data-value>` (observed 'Selected Apples: 120', 'Selected Bananas: 180', 'Selected Cherries: 60'). Clicking the circle toggles its fill between `#abe082` (green) and `#961001` (red), toggles `#circle-label` text between 'Click me' and 'Clicked', and sets `#result` to 'Circle is red' when turning red or 'Circle is green' when returning green. Bar and circle states are independent: clicking the circle does not clear a selected bar's fill, and clicking a bar later does not reset the circle's fill; `#result` always shows the most recent action. Because `#circle-label` has `pointer-events="none"`, clicking at the label's coordinates falls through to the circle. Clicking the axis text labels or a blank corner of the SVG changes nothing. No SVG shape has a `role`, `tabindex`, `focusable` attribute, link, or inline event-handler attribute; all listeners are attached with script. The SVG is exposed as an image with accessible name 'Fruit sales' from its `<title>` (`getByRole('img', { name: 'Fruit sales' })` matches 1). Fresh `getByText('Click me')`, `getByText('Apples')`, `getByText('Bananas')`, and `getByText('Cherries')` each match 1, and `#chart text` textContents are ['Apples', 'Bananas', 'Cherries', 'Click me']. Reload resets `#result` to 'Nothing selected', all bars to fill `#334bc3`, circle to `#abe082`, and label to 'Click me'. Playwright notes: use CSS/ID locators (`#chart rect.bar`, `#bar-apples`, `#toggle-circle`) or namespace-safe XPath (`xpath=//*[local-name()='rect' and @id='bar-apples']`); assert SVG presentation attributes with `toHaveAttribute('fill', '#f55524')` and SVG text with `textContent()`/`toHaveText()`; there are no links inside `#content`. Each scenario starts from a fresh page load.

## Test Scenarios

### 1. SVG

**Seed:** `e2e/seed.spec.ts`

#### 1.1. Initial SVG structure, attributes, and accessibility

**File:** `e2e/svg/svg-initial-structure.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/svg.
    - expect: Page title is 'The Internet' and heading 'SVG' is visible.
    - expect: The paragraph explains the inline SVG chart and namespace-aware locators.
    - expect: `#result` reads 'Nothing selected'.
    - expect: There is exactly one `svg` element, `#chart`, and it is visible.
  2. Inspect the SVG root and accessibility metadata.
    - expect: `#chart` has attribute `role="img"`, `aria-labelledby="chart-title"`, `viewBox="0 0 420 260"`, `width="420"`, and `height="260"`.
    - expect: `#chart title#chart-title` has text 'Fruit sales'; `#chart desc` count is 0.
    - expect: `getByRole('img', { name: 'Fruit sales' })` matches exactly 1 element.
    - expect: `#chart` has no `tabindex` or `focusable` attribute.
  3. Inspect the bar group and bars.
    - expect: `#bars` is a `g` with transform 'translate(40, 20)'.
    - expect: `#chart rect.bar` count is 3: `#bar-apples`, `#bar-bananas`, `#bar-cherries`.
    - expect: `#bar-apples` has x '0', y '80', width '50', height '120', data-label 'Apples', data-value '120'.
    - expect: `#bar-bananas` has x '70', y '20', width '50', height '180', data-label 'Bananas', data-value '180'.
    - expect: `#bar-cherries` has x '140', y '140', width '50', height '60', data-label 'Cherries', data-value '60'.
    - expect: All three bars have fill '#334bc3'.
  4. Inspect the circle, label, and axis texts.
    - expect: `#toggle-circle` is a `circle` with cx '330', cy '110', r '45', fill '#abe082', stroke '#192319', stroke-width '2'.
    - expect: `#circle-label` textContent is 'Click me' and its `pointer-events` attribute is 'none'.
    - expect: `#chart text` textContents are exactly ['Apples', 'Bananas', 'Cherries', 'Click me'].
    - expect: No `rect`, `circle`, or `text` elements in `#chart` have `role`, `tabindex`, or inline `on*` attributes.
    - expect: `#content a` count is 0 (no links inside the SVG content area).

#### 1.2. Selecting each bar updates result, highlight, and clears the previous selection

**File:** `e2e/svg/svg-select-bars.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/svg.
    - expect: `#result` reads 'Nothing selected' and all bars have fill '#334bc3'.
  2. Click `#bar-apples`.
    - expect: `#result` reads 'Selected Apples: 120'.
    - expect: `#bar-apples` fill is '#f55524'.
    - expect: `#bar-bananas` and `#bar-cherries` fills remain '#334bc3'.
  3. Click `#bar-bananas`.
    - expect: `#result` reads 'Selected Bananas: 180'.
    - expect: `#bar-bananas` fill is '#f55524'.
    - expect: `#bar-apples` and `#bar-cherries` fills are reset to '#334bc3'.
  4. Click `#bar-cherries`.
    - expect: `#result` reads 'Selected Cherries: 60'.
    - expect: `#bar-cherries` fill is '#f55524'.
    - expect: `#bar-apples` and `#bar-bananas` fills are '#334bc3'.
    - expect: Exactly one bar has fill '#f55524'.

#### 1.3. Namespace-aware locators resolve SVG shapes and text

**File:** `e2e/svg/svg-locator-strategies.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/svg.
    - expect: `page.locator('#chart rect.bar').count()` is 3.
    - expect: `page.locator("xpath=//*[local-name()='rect' and @id='bar-apples']").count()` is 1.
    - expect: `page.locator('svg#chart').count()` is 1.
  2. Resolve text and accessible-name locators on the fresh page.
    - expect: `getByRole('img', { name: 'Fruit sales' }).count()` is 1.
    - expect: `getByText('Click me').count()` is 1, and `getByText('Apples')`, `getByText('Bananas')`, `getByText('Cherries')` each count 1.
    - expect: `page.locator('#chart text').allTextContents()` equals ['Apples', 'Bananas', 'Cherries', 'Click me'].
  3. Read SVG DOM properties of `#bar-apples`.
    - expect: tagName is 'rect', namespaceURI is 'http://www.w3.org/2000/svg', `data-label` is 'Apples', `data-value` is '120'.
    - expect: Its `getBBox()` is x 0, y 80, width 50, height 120.

#### 1.4. Circle click toggles colour, label, and result message

**File:** `e2e/svg/svg-toggle-circle.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/svg.
    - expect: `#toggle-circle` fill is '#abe082', `#circle-label` text is 'Click me', and `#result` reads 'Nothing selected'.
  2. Click `#toggle-circle` once.
    - expect: `#toggle-circle` fill becomes '#961001'.
    - expect: `#circle-label` text becomes 'Clicked'.
    - expect: `#result` reads 'Circle is red'.
  3. Click `#toggle-circle` a second time.
    - expect: `#toggle-circle` fill returns to '#abe082'.
    - expect: `#circle-label` text returns to 'Click me'.
    - expect: `#result` reads 'Circle is green'.
  4. Click `#toggle-circle` a third time.
    - expect: `#toggle-circle` fill is '#961001', `#circle-label` text is 'Clicked', and `#result` reads 'Circle is red'.

#### 1.5. Bar and circle states are independent and result reflects the last action

**File:** `e2e/svg/svg-bar-circle-independence.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/svg and click `#bar-apples`.
    - expect: `#result` reads 'Selected Apples: 120' and `#bar-apples` fill is '#f55524'.
  2. Click `#toggle-circle`.
    - expect: `#result` reads 'Circle is red'.
    - expect: `#toggle-circle` fill is '#961001' and `#circle-label` text is 'Clicked'.
    - expect: `#bar-apples` fill remains '#f55524' (circle click does not clear bar selection).
  3. Click `#bar-bananas`.
    - expect: `#result` reads 'Selected Bananas: 180'.
    - expect: `#bar-bananas` fill is '#f55524' and `#bar-apples` is reset to '#334bc3'.
    - expect: `#toggle-circle` fill remains '#961001' (bar click does not reset circle state).

#### 1.6. Clicking axis labels and blank SVG areas changes nothing

**File:** `e2e/svg/svg-non-target-clicks.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/svg and click `#bar-apples`.
    - expect: `#result` reads 'Selected Apples: 120' and `#bar-apples` fill is '#f55524'.
  2. Click the `#chart text` element with text 'Apples' (axis label).
    - expect: `#result` still reads 'Selected Apples: 120'.
    - expect: `#bar-apples` fill stays '#f55524' and the other bars stay '#334bc3'.
  3. Click a blank point inside the SVG near its top-left corner (5px, 5px offset via mouse click using `#chart` bounding box).
    - expect: `#result` still reads 'Selected Apples: 120'.
    - expect: All bar fills are unchanged.

#### 1.7. Clicking the circle label area toggles the circle due to pointer-events none

**File:** `e2e/svg/svg-circle-label-click.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/svg.
    - expect: `#circle-label` has `pointer-events="none"` and text 'Click me'.
    - expect: `#result` reads 'Nothing selected'.
  2. Click `#circle-label` with `{ force: true }` (the click lands on the circle underneath).
    - expect: `#result` reads 'Circle is red'.
    - expect: `#toggle-circle` fill becomes '#961001'.
    - expect: `#circle-label` text becomes 'Clicked'.

#### 1.8. Reload resets all SVG visual state and result text

**File:** `e2e/svg/svg-reload-reset.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/svg, click `#bar-cherries`, then click `#toggle-circle`.
    - expect: `#result` reads 'Circle is red'.
    - expect: `#bar-cherries` fill is '#f55524'.
    - expect: `#toggle-circle` fill is '#961001' and `#circle-label` text is 'Clicked'.
  2. Reload the page.
    - expect: `#result` reads 'Nothing selected'.
    - expect: All three bars have fill '#334bc3'.
    - expect: `#toggle-circle` fill is '#abe082' and `#circle-label` text is 'Click me'.

#### 1.9. SVG shapes are not keyboard operable and have no button semantics

**File:** `e2e/svg/svg-keyboard-accessibility.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/svg.
    - expect: `#chart` is exposed as `role="img"` named 'Fruit sales'.
    - expect: The three bars and `#toggle-circle` have no `role`, no `tabindex`, and no inline `on*` handler attributes.
  2. Press Tab up to five times from the page start, recording `document.activeElement` each time.
    - expect: Focus moves through page links/controls and never lands on `#chart` or any SVG `rect`/`circle` element; no SVG element id appears as the active element.
  3. Click a blank corner of `#chart` (5px, 5px) and press Enter, then Space.
    - expect: `document.activeElement` is BODY (not the SVG or a shape).
    - expect: `#result` remains 'Nothing selected'.
    - expect: All bar fills remain '#334bc3', `#toggle-circle` fill remains '#abe082', and `#circle-label` remains 'Click me'.
