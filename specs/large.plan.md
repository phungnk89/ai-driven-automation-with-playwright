# Large & Deep DOM Test Plan

## Application Overview

Test the Large & Deep DOM page at https://the-internet.herokuapp.com/large. The page contains an `<h3>Large & Deep DOM</h3>` heading, an explanatory paragraph, and three sections headed `<h4>No Siblings</h4>`, `<h4>Siblings</h4>` and `<h4>Table</h4>`, all inside `div.example` within `#content`. The layout is static HTML with 50-level-deep nested `<div>` wrappers around each of the three sections; there is no application JavaScript beyond Foundation initialization and no forms. Footer links 'Elemental Selenium' (https://elementalselenium.com/) and 'Sauce Labs' (https://saucelabs.com/) are visible, along with the standard 'Skip to content' link, home link to '/', and GitHub corner link.

Live-verified structure:
- **No Siblings**: a single element `#no-siblings` with text 'No siblings'. Its immediate parent is `div.parent`, which sits inside `div.example`. There are exactly 50 nested wrapper `<div>` elements between `#no-siblings` and `div.parent`; counting `div.parent` and `div.example`, `#no-siblings` has 52 `<div>` ancestors before `#content`.
- **Siblings**: `#siblings` (`class="parent large-12 large-centered columns"`) has the same 52 ancestor `<div>`s before `#content` and has exactly one direct child, `#sibling-1.1`. Across the section there are 150 elements whose ids match `sibling-*`, ordered sequentially from `sibling-1.1`, `sibling-1.2`, `sibling-1.3`, `sibling-2.1`, ... to `sibling-50.3` (50 tiers x 3 items). Each tier `N` is nested inside the previous tier's first item: the `.1` element of a tier has classes `parent large-12 columns tier-N item-1` and contains the tier's `.2` and `.3` elements (classes `large-12 tier-N item-2` and `... item-3`) plus the next tier's `.1` element. Therefore sibling `.1`, `.2` and `.3` elements have the same ancestor depth within a tier, and each tier adds one `<div>` level: `#sibling-1.1` has 53 `<div>` ancestors before `#content`, `#sibling-1.2`/`#sibling-1.3` and `#sibling-2.1` have 54, `#sibling-50.1` has 102, and `#sibling-50.2`/`#sibling-50.3` have 103 (maximum nesting observed). `.2` and `.3` elements have exact text like '1.2' / '1.3' / '50.2' / '50.3'; `.1` elements contain their own label plus all descendant text/whitespace (e.g. contains '1.1' and '50.3').
- **Table**: `table#large-table` (no class) is also wrapped in 50 nested `<div>` wrappers plus `div.example` (51 `<div>` ancestors before `#content`). It has 1 `thead` row + 50 `tbody` rows = 51 `<tr>` rows total. The header row has 50 `<th>` cells with ids `header-1` through `header-50`; each contains `<span class="column-N">N</span>` with exact text N. Each body row has class `row-1` through `row-50` (no ids) and 50 `<td>` cells with classes `column-1` through `column-50`. Every data cell has non-empty text `R.C` where R is the 1-based row number and C is the 1-based column number: first row '1.1' ... '1.50', row 25 column 25 '25.25', last row '50.1' ... '50.50'. There are 2,500 `td` cells total, none empty. No cells have ids. Document scroll size observed was about 2713 x 4402 CSS pixels in headless Chromium.

Playwright notes: ids containing dots must be escaped in CSS selectors (`#sibling-50\\.3`) or selected with attribute selectors (`[id="sibling-50.3"]`); relying on unescaped `#sibling-50.3` would be parsed as an id plus class. Row classes `row-N` and column classes `column-N` contain no dots. Use `toContainText('N.1')` for `.1` items because they include descendant labels and whitespace, and exact text for `.2`/`.3`. Deep CSS/role locators work normally; there is no iframe or shadow DOM. Each scenario starts from a fresh `page.goto('/large')` and these static structures are identical after reload.

## Test Scenarios

### 1. Page structure and deep nesting

**Seed:** `e2e/seed.spec.ts`

#### 1.1. Initial page structure and headings

**File:** `e2e/large/initial-structure.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/large.
    - expect: Page title is 'The Internet'.
    - expect: Heading level 3 'Large & Deep DOM' is visible.
    - expect: Heading level 4 'No Siblings', 'Siblings' and 'Table' are all visible in that order.
    - expect: The explanatory paragraph mentioning '50 levels deep' is visible.
  2. Inspect the footer and header links.
    - expect: 'Skip to content' link targets '#content'.
    - expect: Home link points to '/'.
    - expect: Footer links 'Elemental Selenium' (https://elementalselenium.com/) and 'Sauce Labs' (https://saucelabs.com/) are present.
  3. Count the three main sections' anchor elements.
    - expect: `#no-siblings`, `#siblings` and `#large-table` each exist once.

#### 1.2. No Siblings is nested 50 div levels deep under its parent

**File:** `e2e/large/no-siblings-depth.spec.ts`

**Steps:**
  1. Navigate to /large.
    - expect: `#no-siblings` is visible and has exact text 'No siblings'.
  2. Evaluate the ancestor chain of `#no-siblings` up to `#content`.
    - expect: The immediate parent is `div.parent`, whose parent is `div.example`.
    - expect: Between `#no-siblings` and `div.parent` there are exactly 50 wrapper `<div>` elements.
    - expect: There are 52 `<div>` ancestors before `#content` (50 wrappers + `div.parent` + `div.example`).
    - expect: There is only one element with text 'No siblings' (strict locator `getByText('No siblings, { exact: true })` resolves to a single node).

### 2. Siblings section

**Seed:** `e2e/seed.spec.ts`

#### 2.1. Siblings section contains 150 sequential sibling ids across 50 tiers

**File:** `e2e/large/siblings-inventory.spec.ts`

**Steps:**
  1. Navigate to /large.
    - expect: `#siblings` is visible and has classes `parent large-12 large-centered columns`.
    - expect: `#siblings` has exactly one direct child element, `#sibling-1.1`.
  2. Count all elements whose id starts with `sibling-`.
    - expect: There are exactly 150 matching elements.
  3. Read ids in DOM order.
    - expect: The sequence starts with `sibling-1.1`, `sibling-1.2`, `sibling-1.3`, `sibling-2.1`.
    - expect: The sequence ends with `sibling-50.1`, `sibling-50.2`, `sibling-50.3`.
    - expect: Every tier number from 1 to 50 has exactly three ids (`.1`, `.2`, `.3`), with no gaps or duplicates.

#### 2.2. Sibling tiers are deeply nested parent chains

**File:** `e2e/large/siblings-nesting.spec.ts`

**Steps:**
  1. Navigate to /large.
    - expect: `[id="sibling-1.1"]` has classes `parent large-12 columns tier-1 item-1`.
    - expect: `[id="sibling-1.2"]` has classes `large-12 tier-1 item-2` and exact text '1.2'.
    - expect: `[id="sibling-1.3"]` has classes `large-12 tier-1 item-3` and exact text '1.3'.
  2. Check parent-child relations for the first tiers.
    - expect: `[id="sibling-1.2"]`, `[id="sibling-1.3"]` and `[id="sibling-2.1"]` are direct children of `[id="sibling-1.1"]`.
    - expect: `[id="sibling-2.1"]` has classes `parent large-12 columns tier-2 item-1`.
    - expect: `[id="sibling-2.2"]`, `[id="sibling-2.3"]` and `[id="sibling-3.1"]` are direct children of `[id="sibling-2.1"]`.
  3. Check the deepest tier.
    - expect: `[id="sibling-50.1"]` has classes `parent large-12 columns tier-50 item-1` and contains `[id="sibling-50.2"]` and `[id="sibling-50.3"]`.
    - expect: `[id="sibling-50.2"]` has exact text '50.2' and `[id="sibling-50.3"]` has exact text '50.3'.
  4. Measure ancestor counts before `#content`.
    - expect: `[id="sibling-1.1"]` has 53 `<div>` ancestors.
    - expect: `[id="sibling-1.2"]`, `[id="sibling-1.3"]` and `[id="sibling-2.1"]` each have 54 `<div>` ancestors.
    - expect: `[id="sibling-50.1"]` has 102 `<div>` ancestors.
    - expect: `[id="sibling-50.3"]` has 103 `<div>` ancestors, the maximum among sibling elements.

#### 2.3. Out-of-range sibling lookups match nothing

**File:** `e2e/large/siblings-boundaries.spec.ts`

**Steps:**
  1. Navigate to /large.
    - expect: `[id="sibling-50.3"]` is visible.
  2. Check sibling ids outside the generated range.
    - expect: `[id="sibling-0.1"]` has count 0.
    - expect: `[id="sibling-51.1"]` has count 0.
    - expect: `[id="sibling-1.4"]` has count 0.
    - expect: `[id="sibling-50.4"]` has count 0.
  3. Confirm the valid totals are unchanged after the negative lookups.
    - expect: `locator('[id^="sibling-"]').count()` is still 150.
    - expect: `[id="sibling-50.3"]` remains visible.

### 3. Large table headers and rows

**Seed:** `e2e/seed.spec.ts`

#### 3.1. Table has 50 labelled header cells wrapped deeply

**File:** `e2e/large/table-headers.spec.ts`

**Steps:**
  1. Navigate to /large.
    - expect: `#large-table` is visible and is a `<table>`.
    - expect: `#large-table` has 51 `<div>` ancestors before `#content` (50 wrappers + `div.example`).
  2. Inspect the table header row.
    - expect: `#large-table thead tr` has count 1.
    - expect: `#large-table thead th` has count 50.
    - expect: Header ids run from `header-1` through `header-50` in DOM order.
  3. Inspect header cell contents.
    - expect: Every `th` contains a `span` whose class is `column-1` ... `column-50` matching its column number.
    - expect: `#header-1` has exact text '1' and `#header-50` has exact text '50'.
    - expect: No `th` is empty.

#### 3.2. Table body contains 50 rows and 2500 numbered cells

**File:** `e2e/large/table-body.spec.ts`

**Steps:**
  1. Navigate to /large.
    - expect: `#large-table tbody tr` has count 50.
    - expect: `#large-table tbody td` has count 2500.
    - expect: `#large-table tr` total is 51 (1 header + 50 body rows).
  2. Inspect row classes and dimensions.
    - expect: Body rows have classes `row-1` through `row-50` in order, and no body row has an id.
    - expect: Every body row has exactly 50 `td` children.
    - expect: Each row's cells have classes `column-1` through `column-50` in order.
  3. Inspect cell text.
    - expect: Row `row-1` cells read '1.1' through '1.50'; `tr.row-1 td.column-1` has exact text '1.1' and `tr.row-1 td.column-50` has exact text '1.50'.
    - expect: Row `row-25` cell `td.column-25` has exact text '25.25'.
    - expect: Row `row-50` cells read '50.1' through '50.50'; `tr.row-50 td.column-50` has exact text '50.50'.
    - expect: No `tbody td` has empty text, and no `td` has an id.

#### 3.3. Table cell lookups work by role and class at the boundaries

**File:** `e2e/large/table-targeting.spec.ts`

**Steps:**
  1. Navigate to /large.
  2. Locate cells through semantic roles.
    - expect: `getByRole('cell', { name: '1.1', exact: true })` resolves to exactly one cell with text '1.1'.
    - expect: `getByRole('cell', { name: '50.50', exact: true })` resolves to exactly one cell with text '50.50'.
    - expect: `getByRole('cell', { name: '25.25', exact: true })` resolves to exactly one cell with text '25.25'.
  3. Locate first and last cells through row/column classes.
    - expect: `#large-table tr.row-1 td.column-1` has text '1.1'.
    - expect: `#large-table tr.row-50 td.column-50` has text '50.50'.
    - expect: `#large-table tr.row-50 td.column-1` has text '50.1'.
    - expect: `#large-table tr.row-1 td.column-50` has text '1.50'.
  4. Try out-of-range table locators.
    - expect: `#large-table tr.row-51` has count 0.
    - expect: `#large-table td.column-51` has count 0.
    - expect: `#header-0` and `#header-51` have count 0.
    - expect: `getByRole('cell', { name: '51.1', exact: true })` has count 0.

### 4. Stability and reload

**Seed:** `e2e/seed.spec.ts`

#### 4.1. Reload preserves all deep DOM counts consistently

**File:** `e2e/large/reload-stability.spec.ts`

**Steps:**
  1. Navigate to /large and record counts.
    - expect: `#no-siblings` has text 'No siblings'.
    - expect: `[id^="sibling-"]` count is 150.
    - expect: `#large-table tbody tr` count is 50 and `#large-table tbody td` count is 2500.
  2. Reload the page.
    - expect: All three section headings remain visible.
    - expect: `[id^="sibling-"]` count is still 150 and `[id="sibling-50.3"]` is still visible.
    - expect: `#large-table thead th` count is still 50, `tbody tr` count is 50 and `tbody td` count is 2500.
    - expect: `tr.row-50 td.column-50` still has exact text '50.50'.
  3. Confirm the page remains interactive after reload.
    - expect: `#sibling-1.1` can be scrolled into view and is visible.
    - expect: No alert or navigation away from /large occurred.
