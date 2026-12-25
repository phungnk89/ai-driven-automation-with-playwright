# Challenging DOM Test Plan

## Application Overview

Test the Challenging DOM page at https://the-internet.herokuapp.com/challenging_dom. The page title is 'The Internet' and #content contains a `.example` block with heading level 3 'Challenging DOM', the intro paragraph 'The hardest part in automated web testing is finding the best locators (e.g., ones that well named, unique, and unlikely to change). It's more often than not that the application you're testing was not built with this concept in mind. This example demonstrates that with unique IDs, a table with no helpful locators, and a canvas element.', a separator (`<hr>`), then a `.row` containing a `.large-12.columns.large-centered` wrapper with two columns. The left `.large-2.columns` column holds three `<a href="">` button links (each followed by a `<br>`) whose classes are always, in order, `button`, `button alert`, and `button success`. On every server response each link receives a new random UUID (`id`, e.g. '2a40e94e-d30d-436e-959c-fa957f088da6') and a new random text label drawn from {foo, bar, baz, qux}; labels are independent per button and may repeat (observed 'foo'/'bar'/'foo', 'baz'/'foo'/'foo', etc.), so only the class names are stable (use `.button:not(.alert):not(.success)`, `.button.alert`, `.button.success`).

The right `.large-10.columns` column contains a `<table>`: one header row with exactly seven `<th>` headers — Lorem, Ipsum, Dolor, Sit, Amet, Diceret, Action — and a tbody of exactly ten rows indexed 0..9. For row i the cells are deterministic: `Iuvaret{i}`, `Apeirian{i}`, `Adipisci{i}`, `Definiebas{i}`, `Consequuntur{i}`, `Phaedrum{i}`, and an Action cell with two links: `<a href="#edit">edit</a>` and `<a href="#delete">delete</a>` (10 edit and 10 delete links total). Below the table (inside a nested `.row > .large-10.columns`) is `<canvas id="canvas" width="599" height="200" style="border:1px dotted;">` (bounding box 601x202) followed by an inline script that sets `ctx.font = '60px Arial'` and calls `strokeText('Answer: <random number>', 90, 112)`; the answer number is a different random value on each server response (observed 'Answer: 5920', 'Answer: 62392', 'Answer: 98422') and paints black pixels on the otherwise transparent canvas. The canvas is below the fold (~y 673 at 1280x720) and has no alt text or fallback content.

Live interaction: clicking any of the three button links navigates to the empty href, causing a full page load of /challenging_dom — the URL stays the same (any fragment such as #edit is dropped), all three button ids and labels are regenerated, and the canvas answer changes, while the table data stays identical. Clicking an 'edit' or 'delete' link is a fragment-only navigation: the URL gains `#edit` or `#delete`, no reload occurs (button ids/labels and canvas answer stay byte-identical), no dialog opens, and the table still has ten unchanged rows (nothing is actually edited or deleted). The links are ordinary anchors and are keyboard-activatable (focus + Enter). Header/footer chrome is standard ('Skip to content' → '#content', 'The Internet: home' → '/', 'Elemental Selenium' and 'Sauce Labs' external target _blank).

Playwright notes: because ids and labels change on every load, tests must locate buttons by stable class and tables by role/columns/index, and must capture generated values (ids, labels, inline script text) before an action to compare after it; never hardcode an id or button text. Wrap button clicks in `Promise.all([page.waitForNavigation(), ...])` or `page.waitForLoadState()` because href="" reloads the page. Assert the canvas using `canvas.getContext('2d').getImageData(...)` (pixel alpha > 0) and/or the inline `<script>` text matching `/strokeText\('Answer: \d+',90,112\)/` rather than OCR, and compare ids for change after reloads. Every scenario starts from a fresh page load of /challenging_dom.

## Test Scenarios

### 1. Page Structure and Dynamically Generated Values

**Seed:** `e2e/seed.spec.ts`

#### 1.1. Initial page structure and static content

**File:** `e2e/challenging-dom/initial-state.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/challenging_dom.
    - expect: The page URL is https://the-internet.herokuapp.com/challenging_dom and the page title is 'The Internet'.
    - expect: Heading level 3 'Challenging DOM' is visible.
    - expect: The intro paragraph contains the exact text 'The hardest part in automated web testing is finding the best locators (e.g., ones that well named, unique, and unlikely to change). It's more often than not that the application you're testing was not built with this concept in mind. This example demonstrates that with unique IDs, a table with no helpful locators, and a canvas element.'.
    - expect: A horizontal separator (hr) is visible between the intro paragraph and the interactive content.
  2. Inspect the interactive regions.
    - expect: Exactly three action links exist in `.large-2.columns`.
    - expect: A table with one header row and ten body rows exists in `.large-10.columns`.
    - expect: The canvas#canvas element is present with width attribute 599 and height attribute 200, and is visible.
    - expect: The footer text 'Powered by Elemental Selenium and Sauce Labs' is visible.

#### 1.2. Action buttons use random UUID ids and labels from foo/bar/baz/qux that change on reload

**File:** `e2e/challenging-dom/random-button-identifiers.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/challenging_dom and inspect the three `.large-2.columns a` elements.
    - expect: There are exactly three links, with class attributes 'button', 'button alert', and 'button success' in that order.
    - expect: Each link has href '' and a text label that is one of 'foo', 'bar', 'baz', or 'qux'.
    - expect: Each link has an id matching the UUID pattern /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/ and all three ids are distinct.
  2. Record the three ids and labels, reload the page, and inspect the three links again.
    - expect: All three ids are different from the ids recorded before the reload.
    - expect: The class attributes remain 'button', 'button alert', and 'button success' in the same order.
    - expect: Every new label is still one of 'foo', 'bar', 'baz', or 'qux' (labels may repeat within a load).

#### 1.3. Table has seven fixed headers and ten deterministic rows with edit/delete links

**File:** `e2e/challenging-dom/table-structure.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/challenging_dom and read the table's header cells.
    - expect: The header row has exactly seven columnheader cells with texts 'Lorem', 'Ipsum', 'Dolor', 'Sit', 'Amet', 'Diceret', 'Action' in that order.
  2. Inspect every body row of the table.
    - expect: The table body has exactly 10 rows (indices 0 through 9).
    - expect: Row i (for each i in 0..9) has the cell texts 'Iuvaret{i}', 'Apeirian{i}', 'Adipisci{i}', 'Definiebas{i}', 'Consequuntur{i}', 'Phaedrum{i}' followed by an Action cell containing link 'edit' with href '#edit' and link 'delete' with href '#delete'.
    - expect: Row 0 reads 'Iuvaret0, Apeirian0, Adipisci0, Definiebas0, Consequuntur0, Phaedrum0, edit, delete' and row 9 reads 'Iuvaret9, Apeirian9, Adipisci9, Definiebas9, Consequuntur9, Phaedrum9, edit, delete'.
    - expect: There are exactly 10 edit links and 10 delete links in the table body.

#### 1.4. Canvas renders a randomly generated Answer value

**File:** `e2e/challenging-dom/canvas-answer.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/challenging_dom and inspect canvas#canvas and the inline script that draws on it.
    - expect: The canvas has width attribute 599 and height attribute 200, a 1px dotted border, and a bounding box of 601x202.
    - expect: The inline script contains a call matching strokeText('Answer: <digits>',90,112) with a numeric answer (e.g. 'Answer: 62392') and sets font '60px Arial'.
    - expect: canvas.getContext('2d').getImageData over the full 599x200 surface contains more than 0 pixels with alpha greater than 0, showing the answer text is painted (e.g. around x=90..500, y=60..115).
  2. Reload the page and inspect the canvas script again.
    - expect: The script again contains a strokeText('Answer: <digits>',90,112) call with a numeric answer in the same format.
    - expect: The canvas pixels are painted again (alpha > 0 pixels exist).

### 2. Action Button Behavior

**Seed:** `e2e/seed.spec.ts`

#### 2.1. Clicking the plain action button reloads the page and regenerates ids and labels

**File:** `e2e/challenging-dom/plain-button-reloads.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/challenging_dom and record the three button ids, labels, and the first table row text.
    - expect: The page URL is https://the-internet.herokuapp.com/challenging_dom and the ids match the UUID pattern.
    - expect: The plain button is `a.button:not(.alert):not(.success)` with href ''.
  2. Click the plain action button and wait for the navigation/reload to finish.
    - expect: The page URL is still https://the-internet.herokuapp.com/challenging_dom with no hash.
    - expect: All three button ids are different from the recorded ids and the labels are again within {foo, bar, baz, qux}.
    - expect: The class order 'button', 'button alert', 'button success' is preserved.
    - expect: The first table row still reads 'Iuvaret0 Apeirian0 Adipisci0 Definiebas0 Consequuntur0 Phaedrum0 edit delete' and heading 'Challenging DOM' is visible.

#### 2.2. The alert and success action buttons also reload the page

**File:** `e2e/challenging-dom/alert-success-buttons-reload.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/challenging_dom and click `a.button.alert` (the second action button), waiting for navigation.
    - expect: The navigation performs a full page load; the URL remains https://the-internet.herokuapp.com/challenging_dom.
    - expect: All three button ids changed compared with the values before the click, and heading 'Challenging DOM' is visible.
  2. Record the new ids, click `a.button.success` (the third action button), and wait for navigation.
    - expect: The page reloads again; the URL remains https://the-internet.herokuapp.com/challenging_dom.
    - expect: All three button ids are different from the values recorded before this second click.
    - expect: Each button label remains one of 'foo', 'bar', 'baz', or 'qux'.

#### 2.3. Clicking an action button while a hash is present reloads the clean URL

**File:** `e2e/challenging-dom/button-click-clears-hash.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/challenging_dom and click the edit link in the first row.
    - expect: The URL becomes https://the-internet.herokuapp.com/challenging_dom#edit.
    - expect: No reload occurs (button ids stay identical to those captured before the click).
  2. Record the button ids, then click the plain action button and wait for navigation.
    - expect: The resulting URL is https://the-internet.herokuapp.com/challenging_dom with no '#edit' fragment and no query string.
    - expect: All three button ids are different from the recorded ids.
    - expect: Heading 'Challenging DOM' and the table with ten rows are visible.

### 3. Table Action Links

**Seed:** `e2e/seed.spec.ts`

#### 3.1. Edit links update the URL hash to #edit without reloading or changing generated values

**File:** `e2e/challenging-dom/edit-link-hash.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/challenging_dom and record the three button ids, labels, and the canvas inline script text.
    - expect: The three button ids are UUIDs and the URL has no fragment.
  2. Click the edit link in the first table row (`table tbody tr:nth-child(1) a[href="#edit"]`).
    - expect: The page URL becomes https://the-internet.herokuapp.com/challenging_dom#edit.
    - expect: No reload occurs: all three button ids, labels, and the canvas script text are identical to the recorded values.
    - expect: No dialog appears and the table still has 10 rows.
  3. Focus the edit link in row 5 and press Enter.
    - expect: The URL still ends with '#edit' after keyboard activation.
    - expect: Button ids, labels, and the canvas script text remain unchanged (fragment navigation only).

#### 3.2. Delete links update the URL hash to #delete and leave all rows intact

**File:** `e2e/challenging-dom/delete-link-hash.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/challenging_dom and record the three button ids and the text of all ten body rows.
    - expect: Ten rows exist, row 1 begins with 'Iuvaret0' and row 10 begins with 'Iuvaret9'.
  2. Click the delete link in the last row (`table tbody tr:nth-child(10) a[href="#delete"]`).
    - expect: The page URL becomes https://the-internet.herokuapp.com/challenging_dom#delete.
    - expect: The table still has exactly 10 rows with the same text content as recorded (the row is not deleted).
    - expect: No reload occurs: all three button ids are identical to the recorded ids, and no dialog appears.
  3. Focus the delete link in row 2 and press Enter.
    - expect: The URL still ends with '#delete' and the table still has 10 rows.
    - expect: Button ids remain identical to the recorded ids, confirming only the URL fragment changed.
