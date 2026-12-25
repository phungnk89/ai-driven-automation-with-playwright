# Sortable Data Tables Test Plan

## Application Overview

Test the Sortable Data Tables page at https://the-internet.herokuapp.com/tables (slug: `tables`). The page returns HTTP 200, is titled "The Internet", and shows heading level 3 "Data Tables" followed by an intro paragraph ("Often times when you see a table it contains data which is sortable -- sometimes with actions that can be taken within each row (e.g., edit, delete). And it can be challenging to automate interaction with sets of data in a table depending on how it is constructed."). There are two examples, each with a heading level 4 and a short description: "Example 1" with "No Class or ID attributes to signify groupings of rows and columns", and "Example 2" with "Class and ID attributes to signify groupings of rows and columns".

There are exactly two tables: `table#table1.tablesorter` (Example 1) and `table#table2.tablesorter` (Example 2). Each table has a `thead` with 6 `th` cells and a `tbody` with 4 rows; there is no pagination, filtering, or row-count control (both tables always show all 4 rows). Header labels in both tables, left to right, are: "Last Name", "First Name", "Email", "Due", "Web Site", "Action". Initially every `th` has `class="header"` (no sort class) and every `tbody tr` has no class.

Initial rows in both tables (identical data, this order):
1. Smith | John | jsmith@gmail.com | $50.00 | http://www.jsmith.com | edit delete
2. Bach | Frank | fbach@yahoo.com | $51.00 | http://www.frank.com | edit delete
3. Doe | Jason | jdoe@hotmail.com | $100.00 | http://www.jdoe.com | edit delete
4. Conway | Tim | tconway@earthlink.net | $50.00 | http://www.timconway.com | edit delete

Markup details:
- Example 1 (`#table1`): all `th` contain a plain `<span>`; `td` cells and `tr` rows have no class or id attributes.
- Example 2 (`#table2`): `th > span` elements have classes `last-name`, `first-name`, `email`, `dues`, `web-site`, `action`; `td` cells have the same per-column classes (`last-name`, `first-name`, `email`, `dues`, `web-site`, `action`).
- In both tables Email and Web Site cells are plain text (no `<a>`); the URL text such as `http://www.jsmith.com` is not a link. Each Action cell contains two anchors: `<a href="#edit">edit</a>` and `<a href="#delete">delete</a>` (8 action links per table, 16 total).
- Clicking an action link only changes the URL hash (`/tables#edit` or `/tables#delete`); no row is removed or modified and the page does not navigate away.

Live-verified sorting behavior (client-side table sorter; clicking a `th` toggles sorting with no network request):
- First click on a column sorts it ascending and changes that header's class to `header headerSortDown`. Second click sorts the same column descending with class `header headerSortUp`. Further clicks alternate descending/ascending (`headerSortUp` / `headerSortDown`); there is no third "unsorted" state.
- Only one column per table is sorted at a time: clicking another header resets the previously sorted header's class back to `header`.
- The two tables sort independently; sorting `#table2` does not change `#table1` and vice versa.
- Sorting persists only in the page; reloading restores the initial row order and all `th` classes to `header`.
- Clicking data cells or the example heading does not sort.

Observed sort results for `#table1` (identical results observed for `#table2`):
- Last Name ascending: Bach, Conway, Doe, Smith (rows: Bach/Frank, Conway/Tim, Doe/Jason, Smith/John). Descending: Smith, Doe, Conway, Bach.
- First Name ascending: Frank, Jason, John, Tim (rows: Bach, Doe, Smith, Conway). Descending: Tim, John, Jason, Frank (rows: Conway, Smith, Doe, Bach).
- Email ascending: fbach@yahoo.com, jdoe@hotmail.com, jsmith@gmail.com, tconway@earthlink.net. Descending: tconway@earthlink.net, jsmith@gmail.com, jdoe@hotmail.com, fbach@yahoo.com.
- Due ascending: $50.00 (Smith), $50.00 (Conway), $51.00 (Bach), $100.00 (Doe) — numeric ordering ($100.00 after $51.00), and equal values $50.00 keep their original relative order (Smith before Conway). Descending: $100.00 (Doe), $51.00 (Bach), $50.00 (Smith), $50.00 (Conway) — equal $50.00 values again keep Smith before Conway.
- Web Site ascending: http://www.frank.com (Bach), http://www.jdoe.com (Doe), http://www.jsmith.com (Smith), http://www.timconway.com (Conway). Descending: http://www.timconway.com (Conway), http://www.jsmith.com (Smith), http://www.jdoe.com (Doe), http://www.frank.com (Bach).
- Action column: click adds `headerSortDown`/`headerSortUp` classes, all Action cells still read "edit delete", and row order stays the original Smith, Bach, Doe, Conway.

Playwright notes: scope all locators to `#table1` or `#table2` (e.g. `page.locator('#table1 tbody tr')`, `page.locator('#table1 thead th').nth(n)` or `getByRole('columnheader', { name: 'Last Name' })`). Read a column with `page.locator('#table1 tbody tr td:nth-child(1)').allInnerTexts()`. Sorting is synchronous on click; rely on auto-retrying `expect(...).toHaveText(...)` / `toHaveClass(...)` assertions rather than sleeps. Header class is the sort indicator to assert (`header`, `header headerSortDown` for ascending, `header headerSortUp` for descending). Each scenario starts from a fresh `page.goto('/tables')`.

## Test Scenarios

### 1. Page structure and initial data

**Seed:** `e2e/seed.spec.ts`

#### 1.1. Initial page structure and table headers

**File:** `e2e/tables/initial-state.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/tables (baseURL + /tables).
    - expect: Page title is "The Internet".
    - expect: Heading level 3 "Data Tables" is visible and the intro paragraph is visible.
    - expect: Heading level 4 "Example 1" with the text "No Class or ID attributes to signify groupings of rows and columns" is visible.
    - expect: Heading level 4 "Example 2" with the text "Class and ID attributes to signify groupings of rows and columns" is visible.
  2. Inspect the tables that are present.
    - expect: Exactly 2 tables exist on the page: `table#table1` and `table#table2`.
    - expect: Both tables have class `tablesorter`.
    - expect: Each table has 6 header cells (`thead th`) and 4 body rows (`tbody tr`).
    - expect: Header texts for `#table1` are exactly ["Last Name", "First Name", "Email", "Due", "Web Site", "Action"].
    - expect: Header texts for `#table2` are exactly ["Last Name", "First Name", "Email", "Due", "Web Site", "Action"].
    - expect: Every `th` in both tables has class exactly "header" (no `headerSortDown` or `headerSortUp`).
  3. Check for pagination or row-count controls.
    - expect: No pagination links/buttons are present and both tables show all 4 rows.

#### 1.2. Data rows, markup and action links in both examples

**File:** `e2e/tables/initial-rows-and-markup.spec.ts`

**Steps:**
  1. Navigate to /tables.
    - expect: `#table1 tbody tr` count is 4 and `#table2 tbody tr` count is 4.
  2. Read all cells of `#table1` in DOM order.
    - expect: `#table1` rows are exactly: ["Smith","John","jsmith@gmail.com","$50.00","http://www.jsmith.com","edit delete"], ["Bach","Frank","fbach@yahoo.com","$51.00","http://www.frank.com","edit delete"], ["Doe","Jason","jdoe@hotmail.com","$100.00","http://www.jdoe.com","edit delete"], ["Conway","Tim","tconway@earthlink.net","$50.00","http://www.timconway.com","edit delete"].
    - expect: In `#table1` the Email cell of the first row has no nested `<a>` (plain text `jsmith@gmail.com`) and the Web Site cell of the first row has no nested `<a>` (plain text `http://www.jsmith.com`).
    - expect: `#table1 tbody tr` rows and `td` cells have no class attributes.
    - expect: Each `#table1` Action cell contains two links, "edit" with `href="#edit"` and "delete" with `href="#delete"`; `#table1` has 8 action links in total.
  3. Read all cells and classes of `#table2`.
    - expect: `#table2` rows contain the same text and same order as `#table1`.
    - expect: `#table2 thead th > span` classes are, in order: `last-name`, `first-name`, `email`, `dues`, `web-site`, `action`.
    - expect: `#table2 tbody tr` row classes are empty and the per-row `td` classes are, in order: `last-name`, `first-name`, `email`, `dues`, `web-site`, `action`.
    - expect: `#table2` Web Site cells are plain text (no links) and each Action cell contains "edit" (`href="#edit"`) and "delete" (`href="#delete"`) links (8 action links in `#table2`, 16 on the page).

### 2. Column sorting

**Seed:** `e2e/seed.spec.ts`

#### 2.1. Last Name sorts ascending, descending and toggles on repeated clicks

**File:** `e2e/tables/sort-last-name.spec.ts`

**Steps:**
  1. Navigate to /tables and read the initial Last Name column of `#table1`.
    - expect: Last Name column is ["Smith", "Bach", "Doe", "Conway"].
    - expect: Last Name header has class "header".
  2. Click the `#table1` "Last Name" header once.
    - expect: Last Name column becomes ["Bach", "Conway", "Doe", "Smith"].
    - expect: Last Name header class becomes "header headerSortDown".
    - expect: The last row now contains Smith | John | jsmith@gmail.com | $50.00 | http://www.jsmith.com | edit delete (whole rows move together).
  3. Click the "Last Name" header a second time.
    - expect: Last Name column becomes ["Smith", "Doe", "Conway", "Bach"].
    - expect: Last Name header class becomes "header headerSortUp".
  4. Click the "Last Name" header a third time and then a fourth time.
    - expect: Third click sorts ascending again: ["Bach", "Conway", "Doe", "Smith"] with class "header headerSortDown".
    - expect: Fourth click sorts descending again: ["Smith", "Doe", "Conway", "Bach"] with class "header headerSortUp".
    - expect: All other `#table1` headers keep class "header" throughout.

#### 2.2. First Name and Email sort alphabetically

**File:** `e2e/tables/sort-first-name-and-email.spec.ts`

**Steps:**
  1. Navigate to /tables and click the `#table1` "First Name" header.
    - expect: First Name column becomes ["Frank", "Jason", "John", "Tim"].
    - expect: Last Name column is reordered to ["Bach", "Doe", "Smith", "Conway"].
    - expect: "First Name" header class is "header headerSortDown".
  2. Click the "First Name" header again.
    - expect: First Name column becomes ["Tim", "John", "Jason", "Frank"] (Last Name column ["Conway", "Smith", "Doe", "Bach"]).
    - expect: "First Name" header class is "header headerSortUp".
  3. Click the `#table1` "Email" header.
    - expect: Email column becomes ["fbach@yahoo.com", "jdoe@hotmail.com", "jsmith@gmail.com", "tconway@earthlink.net"].
    - expect: "Email" header class is "header headerSortDown".
    - expect: "First Name" header class reset to "header".
  4. Click the "Email" header again.
    - expect: Email column becomes ["tconway@earthlink.net", "jsmith@gmail.com", "jdoe@hotmail.com", "fbach@yahoo.com"].
    - expect: "Email" header class is "header headerSortUp".

#### 2.3. Due sorts numerically with equal values kept in original order

**File:** `e2e/tables/sort-due-numeric.spec.ts`

**Steps:**
  1. Navigate to /tables and click the `#table1` "Due" header.
    - expect: Due column becomes ["$50.00", "$50.00", "$51.00", "$100.00"] (numeric ordering: $100.00 sorts after $51.00, not as text).
    - expect: Corresponding Last Name column is ["Smith", "Conway", "Bach", "Doe"] ($50.00 tie keeps Smith before Conway, matching original order).
    - expect: "Due" header class is "header headerSortDown".
  2. Click the "Due" header again.
    - expect: Due column becomes ["$100.00", "$51.00", "$50.00", "$50.00"].
    - expect: Corresponding Last Name column is ["Doe", "Bach", "Smith", "Conway"] (the equal $50.00 rows keep Smith before Conway).
    - expect: "Due" header class is "header headerSortUp".

#### 2.4. Web Site sorts alphabetically; Action column does not reorder rows

**File:** `e2e/tables/sort-website-and-action.spec.ts`

**Steps:**
  1. Navigate to /tables and click the `#table1` "Web Site" header.
    - expect: Web Site column becomes ["http://www.frank.com", "http://www.jdoe.com", "http://www.jsmith.com", "http://www.timconway.com"].
    - expect: Corresponding Last Name column is ["Bach", "Doe", "Smith", "Conway"].
    - expect: "Web Site" header class is "header headerSortDown".
  2. Click the "Web Site" header again.
    - expect: Web Site column becomes ["http://www.timconway.com", "http://www.jsmith.com", "http://www.jdoe.com", "http://www.frank.com"].
    - expect: Corresponding Last Name column is ["Conway", "Smith", "Doe", "Bach"].
    - expect: "Web Site" header class is "header headerSortUp".
  3. Click the `#table1` "Action" header.
    - expect: "Action" header class is "header headerSortDown" and the "Web Site" header class reset to "header".
    - expect: All 4 Action cells still read "edit delete".
    - expect: Last Name column remains in the initial order ["Smith", "Bach", "Doe", "Conway"] (row order unchanged).
    - expect: `#table1` still has 8 action links with hrefs `#edit`/`#delete`.
  4. Click the "Action" header again.
    - expect: "Action" header class is "header headerSortUp".
    - expect: Last Name column is still ["Smith", "Bach", "Doe", "Conway"] and all Action cells read "edit delete".

#### 2.5. Only one column per table is sorted and both tables sort independently

**File:** `e2e/tables/single-column-and-independent-tables.spec.ts`

**Steps:**
  1. Navigate to /tables and click the `#table1` "Last Name" header.
    - expect: `#table1` Last Name column is ["Bach", "Conway", "Doe", "Smith"] and that header class is "header headerSortDown".
    - expect: All `#table2` headers still have class "header" and `#table2` Last Name column is ["Smith", "Bach", "Doe", "Conway"].
  2. Click the `#table1` "First Name" header.
    - expect: `#table1` First Name column is ["Frank", "Jason", "John", "Tim"] and Last Name column is ["Bach", "Doe", "Smith", "Conway"].
    - expect: `#table1` "First Name" header class is "header headerSortDown".
    - expect: `#table1` "Last Name" header class reset to "header" (only one sorted column per table).
  3. Click the `#table2` "Last Name" header twice (ascending then descending).
    - expect: `#table2` Last Name column is ["Smith", "Doe", "Conway", "Bach"].
    - expect: `#table2` "Last Name" header class is "header headerSortUp" and `#table2` "First Name" header class is "header".
    - expect: `#table1` is unaffected: Last Name column is still ["Bach", "Doe", "Smith", "Conway"], "First Name" header class is still "header headerSortDown", and "Last Name" header class is still "header".

#### 2.6. Reloading restores the initial order and header classes

**File:** `e2e/tables/reload-resets-sort.spec.ts`

**Steps:**
  1. Navigate to /tables, click the `#table1` "Last Name" header, and click the `#table2` "First Name" header.
    - expect: `#table1` Last Name column is ["Bach", "Conway", "Doe", "Smith"].
    - expect: `#table2` First Name column is ["Frank", "Jason", "John", "Tim"].
    - expect: `#table1` "Last Name" header class is "header headerSortDown" and `#table2` "First Name" header class is "header headerSortDown".
  2. Reload the page.
    - expect: `#table1` Last Name column is back to ["Smith", "Bach", "Doe", "Conway"].
    - expect: `#table2` First Name column is back to ["John", "Frank", "Jason", "Tim"].
    - expect: All 12 header cells (`#table1` and `#table2`) have class exactly "header".

### 3. Action links and non-sorting interactions

**Seed:** `e2e/seed.spec.ts`

#### 3.1. Edit and delete links only change the URL hash and keep all rows

**File:** `e2e/tables/action-links-change-hash.spec.ts`

**Steps:**
  1. Navigate to /tables and click the "edit" link in the first row (Smith) of `#table1` (`#table1 tbody tr` first row `a[href="#edit"]`).
    - expect: URL becomes https://the-internet.herokuapp.com/tables#edit.
    - expect: Heading level 3 "Data Tables" is still visible (no navigation away).
    - expect: `#table1` still has 4 rows and the Last Name column is still ["Smith", "Bach", "Doe", "Conway"].
  2. Click the "delete" link in the second row (Bach) of `#table1`.
    - expect: URL becomes https://the-internet.herokuapp.com/tables#delete.
    - expect: `#table1` still has 4 rows and the Last Name column is still ["Smith", "Bach", "Doe", "Conway"].
    - expect: `#table2` still has 4 rows with Last Name ["Smith", "Bach", "Doe", "Conway"].
    - expect: `#table1` still has 8 action links.
  3. Sort `#table1` by Last Name ascending, then click the "delete" link in the first row (now Bach).
    - expect: URL hash becomes `#delete` (`/tables#delete`).
    - expect: The sorted order is preserved: `#table1` Last Name column is still ["Bach", "Conway", "Doe", "Smith"] with 4 rows.
  4. Click the "edit" link in the first row of `#table2`.
    - expect: URL hash becomes `#edit`; `#table2` still has 4 rows and its cells are unchanged.

#### 3.2. Clicking table cells or example headings does not sort

**File:** `e2e/tables/non-header-clicks-do-not-sort.spec.ts`

**Steps:**
  1. Navigate to /tables.
    - expect: `#table1` Last Name column is ["Smith", "Bach", "Doe", "Conway"] and all headers have class "header".
  2. Click the data cell containing "Smith" (first row, first column of `#table1`), then click the data cell containing "$100.00" (third row, Due column).
    - expect: `#table1` row order is unchanged: Last Name column is ["Smith", "Bach", "Doe", "Conway"].
    - expect: All `#table1` headers still have class exactly "header".
  3. Click the heading "Example 1" and click the paragraph text above `#table1`.
    - expect: `#table1` row order remains ["Smith", "Bach", "Doe", "Conway"] and all headers still have class "header".
