# Index Test Plan

## Application Overview

Test the index page at https://the-internet.herokuapp.com/, which is the directory of examples. The page title is 'The Internet' and the content has an H1 'Welcome to the-internet' and an H2 'Available Examples'. The examples are 76 li elements in the ul that follows the H2; every li has a title attribute, a data-description attribute and exactly one anchor link (for example the first item is 'A/B Testing' linking to /abtest). Above the list is #example-filter-box containing label[for=example-filter] 'Filter examples', a type=search input #example-filter (placeholder 'Type a name or a word from the description', autocomplete off, accessible name 'Filter examples' from the label) and p#example-filter-empty with text 'No examples match.' that starts with the hidden attribute. An inline script listens for the input event, lowercases the value, splits it on whitespace, and requires every word to be a substring of the item's textContent plus its data-description; matching items get hidden=false and non-matching items get hidden=true. An empty or whitespace-only query matches all 76 items, and the empty message is shown (hidden removed) only when zero items match. There is no URL or hash synchronization, the input is not inside a form, and pressing Enter does nothing. In Chromium, pressing Escape in a type=search input clears it natively, which fires input and restores all items; this is browser behavior, not page code. Filter state resets on reload. The shared chrome is: skip link a.skip-link[href='#content'] as the first focusable element, positioned off-screen at top -10em until :focus moves it to top 1em; home link a.home-link[href='/'] with aria-label 'The Internet: home'; an empty #flash-messages region labelled 'Messages' with aria-live polite; and footer #page-footer[role=contentinfo] with links to Elemental Selenium (https://elementalselenium.com/) and Sauce Labs (https://saucelabs.com/), both target=_blank. Activating the skip link sets the URL hash to #content, scrolls the content into view and leaves focus on body. Playwright notes: filter results can be asserted with locator('#content ul li:visible') or by counting li elements whose hidden property is false; the list always contains all 76 li elements in the DOM, hidden ones included; the empty message is asserted with toBeVisible()/toBeHidden(); the filter input is best located with getByRole('searchbox', { name: 'Filter examples' }).

## Test Scenarios

### 1. Page structure and shared navigation

**Seed:** `e2e/seed.spec.ts`

#### 1.1. Initial page structure and example list

**File:** `e2e/index/page-structure.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/ (baseURL + '/').
    - expect: Page title is 'The Internet'.
    - expect: Heading level 1 'Welcome to the-internet' and heading level 2 'Available Examples' are visible.
    - expect: The Filter examples label, the searchbox #example-filter and the H2 are visible above the list.
    - expect: The searchbox has type 'search', placeholder 'Type a name or a word from the description', autocomplete 'off' and an empty value.
    - expect: #example-filter-empty exists with text 'No examples match.' and is hidden.
  2. Count the example list items and inspect the first item.
    - expect: The ul following the H2 contains exactly 76 li elements.
    - expect: Every li contains exactly one anchor and has non-empty title and data-description attributes.
    - expect: The first li is 'A/B Testing' and its link href is '/abtest'.
    - expect: The list contains the 'Advanced Iframes', 'Advanced Shadow DOM' and 'Accessibility Issues' entries with links to /iframes_advanced, /shadowdom_advanced and /accessibility_issues.
  3. Inspect the shared header, skip link and footer.
    - expect: The first focusable element is the 'Skip to content' link with href '#content'.
    - expect: The home link has href '/' and aria-label 'The Internet: home'.
    - expect: The footer has role 'contentinfo' and contains 'Elemental Selenium' and 'Sauce Labs' links.
    - expect: Both footer links have target '_blank' and point to https://elementalselenium.com/ and https://saucelabs.com/.

#### 1.2. Skip link appears on focus and jumps to content

**File:** `e2e/index/skip-link.spec.ts`

**Steps:**
  1. Navigate to '/'.
    - expect: The skip link is present and positioned above the viewport (bounding box top is about -160px; CSS top is -10em), outside the visible viewport.
  2. Press Tab once from the top of the page.
    - expect: The skip link receives focus and becomes visible at the top of the viewport (top is 16px).
    - expect: The focused element is the anchor with text 'Skip to content'.
  3. Press Enter to activate the focused skip link.
    - expect: The URL ends with '/#content'.
    - expect: The page scrolls so that the content region is in view (scrollY is greater than 0).
    - expect: The H1 'Welcome to the-internet' is visible and the list is still rendered.

#### 1.3. Home link and footer links

**File:** `e2e/index/header-footer-links.spec.ts`

**Steps:**
  1. Navigate to '/'.
    - expect: The home link has href '/' and aria-label 'The Internet: home'.
    - expect: The footer with role 'contentinfo' is visible and contains links 'Elemental Selenium' and 'Sauce Labs'.
  2. Inspect the footer link attributes.
    - expect: The 'Elemental Selenium' link has href 'https://elementalselenium.com/' and target '_blank'.
    - expect: The 'Sauce Labs' link has href 'https://saucelabs.com/' and target '_blank'.
  3. Click the home link (aria-label 'The Internet: home').
    - expect: The browser stays at the site root https://the-internet.herokuapp.com/.
    - expect: The H1 'Welcome to the-internet' and the example list are still visible.

### 2. Client-side example filter

**Seed:** `e2e/seed.spec.ts`

#### 2.1. Filter by example name is case-insensitive

**File:** `e2e/index/filter-by-name.spec.ts`

**Steps:**
  1. Navigate to '/'.
    - expect: All 76 list items are visible and #example-filter-empty is hidden.
  2. Type 'dropdown' into the Filter examples searchbox.
    - expect: The input value is 'dropdown'.
    - expect: Exactly 3 list items are visible: 'Dropdown', 'Custom Dropdown' and 'Multiple Select Dropdown'.
    - expect: The other 73 list items are hidden but still present in the DOM.
    - expect: #example-filter-empty remains hidden.
  3. Replace the value with 'DROPDOWN'.
    - expect: The same 3 items are visible, proving matching is case-insensitive.
    - expect: All 76 li elements are still present in the DOM.

#### 2.2. Filter matches descriptions and literal substrings, not URLs

**File:** `e2e/index/filter-description-substring.spec.ts`

**Steps:**
  1. Navigate to '/' and type 'scanners' into the filter.
    - expect: Exactly one item is visible: 'Accessibility Issues'.
    - expect: It matches because its data-description contains 'scanners' even though its name does not.
  2. Replace the value with 'AXE'.
    - expect: The same single item 'Accessibility Issues' is visible (case-insensitive description match).
  3. Replace the value with 'a/b'.
    - expect: Exactly one item is visible: 'A/B Testing'.
    - expect: The slash is treated as a literal character, not as a regular expression.
  4. Replace the value with 'shadowdom'.
    - expect: No items are visible and #example-filter-empty is shown, because URL slugs and href values are not searched.
  5. Replace the value with 'shadow dom'.
    - expect: Exactly 3 items are visible: 'Advanced Iframes', 'Advanced Shadow DOM' and 'Shadow DOM' (the Advanced Iframes description also contains 'shadow DOM').

#### 2.3. Multi-word filter requires every word

**File:** `e2e/index/filter-multi-word.spec.ts`

**Steps:**
  1. Navigate to '/' and type 'file download'.
    - expect: Exactly 3 items are visible: 'File Download', 'Modern File Download' and 'Secure File Download'.
    - expect: #example-filter-empty is hidden.
  2. Replace the value with 'auth admin'.
    - expect: Exactly 2 items are visible: 'Basic Auth' and 'Digest Authentication'.
    - expect: Both match because their descriptions contain 'admin' as well as 'auth'.
  3. Replace the value with 'auth zzzz'.
    - expect: No items are visible because one word has no match (AND semantics).
    - expect: #example-filter-empty is visible with text 'No examples match.'.

#### 2.4. No matches shows the empty-state message

**File:** `e2e/index/filter-empty-state.spec.ts`

**Steps:**
  1. Navigate to '/' and type 'zzzz' into the filter.
    - expect: The input value is 'zzzz'.
    - expect: All 76 li elements are hidden and zero list items are visible.
    - expect: #example-filter-empty is visible and its text is exactly 'No examples match.'.
    - expect: The hidden attribute has been removed from #example-filter-empty.
  2. Replace the value with 'file'.
    - expect: Exactly 4 items are visible: 'File Download', 'File Upload', 'Modern File Download' and 'Secure File Download'.
    - expect: #example-filter-empty is hidden again.

#### 2.5. Clearing the filter restores all examples

**File:** `e2e/index/filter-clear.spec.ts`

**Steps:**
  1. Navigate to '/' and type 'zzzz' so the empty state is shown.
    - expect: Zero items are visible and #example-filter-empty is visible.
  2. Clear the input with fill('').
    - expect: The input value is empty.
    - expect: All 76 items are visible and #example-filter-empty is hidden.
  3. Type three spaces into the input.
    - expect: Whitespace-only input is treated as empty: all 76 items remain visible and the empty message stays hidden.
  4. Type 'zzzz' again, then press Escape while the input is focused.
    - expect: Chromium clears the search input natively: the value becomes empty.
    - expect: All 76 items are visible and #example-filter-empty is hidden.

#### 2.6. Filter does not submit and resets on reload

**File:** `e2e/index/filter-reload-enter.spec.ts`

**Steps:**
  1. Navigate to '/' and type 'auth' into the filter.
    - expect: Exactly 4 items are visible: 'Basic Auth', 'Digest Authentication', 'Form Authentication' and 'Secure File Download'.
  2. Press Enter in the filter input.
    - expect: The URL is still https://the-internet.herokuapp.com/ with no query string or hash.
    - expect: No navigation occurs and the same 4 items remain visible.
  3. Reload the page.
    - expect: The filter input is empty.
    - expect: All 76 items are visible and #example-filter-empty is hidden.

### 3. Filtered navigation

**Seed:** `e2e/seed.spec.ts`

#### 3.1. Open an example from the filtered list

**File:** `e2e/index/filtered-navigation.spec.ts`

**Steps:**
  1. Navigate to '/' and type 'A/B' into the filter.
    - expect: Exactly one item is visible: 'A/B Testing'.
  2. Click the visible 'A/B Testing' link.
    - expect: The URL becomes https://the-internet.herokuapp.com/abtest.
    - expect: The A/B Testing page loads and shows an H3 whose text is 'A/B Test Control' or 'A/B Test Variation 1' (or the baseline 'No A/B Test' if the experiment script is unavailable).
  3. Go back in the browser history.
    - expect: The URL is https://the-internet.herokuapp.com/.
    - expect: The H1 'Welcome to the-internet' and the 76-item example list are present.
