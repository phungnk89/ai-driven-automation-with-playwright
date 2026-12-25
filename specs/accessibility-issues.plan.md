# Accessibility Issues Test Plan

## Application Overview

Test https://the-internet.herokuapp.com/accessibility_issues, which serves a deliberately broken page by default and a fixed page only when the query string is exactly ?fixed=true. The parameter is case-sensitive and strict: fixed=false, fixed=1, fixed=0, fixed=TRUE, fixed=yes, a bare fixed parameter and unrelated parameters all render the broken variant. Both variants share the page title 'The Internet', the H3 'Accessibility Issues', the #known-issues table (three headers: axe rule, Element, Problem; eight rows with data-rule values image-alt, label, select-name, button-name, link-name, color-contrast, aria-roles and heading-order) and a #mode paragraph containing the toggle link. Broken variant: #mode says 'This page has accessibility issues on purpose, for testing scanners such as axe. Show the fixed page.' and links to /accessibility_issues?fixed=true; #widgets contains img#profile-image with no alt, input#search-input with no label or ARIA name, select#size-select with options Small and Large and no name, icon-only button#icon-button with no accessible name, icon-only link#icon-link to /accessibility_issues with no name, p#faint-text with inline color rgb(204, 204, 204) and text 'This text is hard to read.', div#bad-role with the misspelled role 'buton' and tabindex 0 containing 'A div acting as a button', and h6#skipped-heading 'A heading that skips levels'. Fixed variant: #mode says 'All issues on this page are fixed. Show the page with issues.' and links to /accessibility_issues; img#profile-image has alt 'Profile photo'; label[for=search-input] 'Search' and label[for=size-select] 'Size' are associated; button#icon-button has aria-label 'Settings' and its icon has aria-hidden true; link#icon-link has aria-label 'Home', href /accessibility_issues?fixed=true and aria-hidden icon; p#faint-text uses rgb(89, 89, 89) and text 'This text is easy to read.'; div#bad-role has role 'button'; and h4#skipped-heading says 'A heading at the right level'. In the accessibility tree the broken image is not exposed as an image, the broken textbox and combobox have no accessible name, the icon button and link are named only by their private-use font glyph, and the bad-role div is a generic; in the fixed variant Playwright role locators find img 'Profile photo', textbox 'Search', combobox 'Size', button 'Settings', link 'Home' and button 'A div acting as a button'. The search field accepts text and the select changes value in both variants, but the icon button and the bad-role div are inert (click, Enter and Space do nothing), and the icon link simply reloads the current variant. The toggle link and browser history switch between variants, and reload keeps the variant selected by the URL. The trailing-slash URL /accessibility_issues/ returns HTTP 404 with body 'Not Found'. Shared chrome is the skip link, home link and footer.

## Test Scenarios

### 1. Broken variant (default)

**Seed:** `e2e/seed.spec.ts`

#### 1.1. Initial broken page and known-issues table

**File:** `e2e/accessibility-issues/accessibility-issues.spec.ts`

**Steps:**
  1. Navigate to /accessibility_issues.
    - expect: The page title is 'The Internet' and the URL is https://the-internet.herokuapp.com/accessibility_issues.
    - expect: The content heading is an H3 'Accessibility Issues'.
    - expect: #mode reads 'This page has accessibility issues on purpose, for testing scanners such as axe. Show the fixed page.'
    - expect: The #mode link has text 'Show the fixed page' and href '/accessibility_issues?fixed=true'.
  2. Inspect the #known-issues table.
    - expect: The table has headers 'axe rule', 'Element' and 'Problem'.
    - expect: The tbody has exactly 8 rows.
    - expect: The data-rule values in order are image-alt, label, select-name, button-name, link-name, color-contrast, aria-roles, heading-order.
    - expect: The row for image-alt references '#profile-image' and 'Image without alt text'.
  3. Inspect the heading sequence in #content.
    - expect: The headings are H3 'Accessibility Issues' followed by H6 'A heading that skips levels'.
    - expect: There is no H4 or H5 in the content, so the heading level jumps from 3 to 6.

#### 1.2. Broken widgets expose the documented accessibility defects

**File:** `e2e/accessibility-issues/accessibility-issues.spec.ts`

**Steps:**
  1. Navigate to /accessibility_issues and inspect each widget in #widgets.
    - expect: #profile-image has no alt attribute.
    - expect: #search-input has no associated label and no aria-label or aria-labelledby.
    - expect: #size-select has no associated label and no aria-label or aria-labelledby.
    - expect: #icon-button has no text content other than the icon glyph and no aria-label.
    - expect: #icon-link has no text content other than the icon glyph, no aria-label and href '/accessibility_issues'.
    - expect: #faint-text has computed color rgb(204, 204, 204) and text 'This text is hard to read.'.
    - expect: #bad-role has role 'buton' (misspelled) and tabindex '0'.
    - expect: #skipped-heading is an H6 with text 'A heading that skips levels'.
  2. Probe the accessibility tree with Playwright role locators.
    - expect: getByRole('img', { name: 'Profile photo' }) matches 0 elements (the image has no alt, so it is not exposed as an image).
    - expect: getByRole('textbox', { name: 'Search' }) matches 0 elements.
    - expect: getByRole('combobox', { name: 'Size' }) matches 0 elements.
    - expect: getByRole('button', { name: 'Settings' }) matches 0 elements.
    - expect: getByRole('link', { name: 'Home' }) matches 0 elements.
    - expect: getByRole('button', { name: 'A div acting as a button' }) matches 0 elements.

#### 1.3. Broken widgets remain functional but inert controls do nothing

**File:** `e2e/accessibility-issues/accessibility-issues.spec.ts`

**Steps:**
  1. Navigate to /accessibility_issues and type 'hello' into #search-input.
    - expect: The input value becomes 'hello'.
  2. Select the 'Large' option in #size-select.
    - expect: The select value becomes 'Large'.
  3. Click #icon-button.
    - expect: The URL remains https://the-internet.herokuapp.com/accessibility_issues.
    - expect: No navigation, dialog or page change occurs.
    - expect: The button receives focus.
  4. Click #icon-link.
    - expect: The browser navigates to /accessibility_issues (the same URL).
    - expect: The page still renders the broken variant with #profile-image alt absent.
  5. Click #bad-role, then press Enter and Space while it is focused.
    - expect: The URL remains unchanged.
    - expect: No action or navigation occurs.
    - expect: The role attribute is still 'buton' and focus stays on the div.

### 2. Fixed variant (?fixed=true)

**Seed:** `e2e/seed.spec.ts`

#### 2.1. Fixed page structure and known-issues table

**File:** `e2e/accessibility-issues/accessibility-issues.spec.ts`

**Steps:**
  1. Navigate to /accessibility_issues?fixed=true.
    - expect: The page title is 'The Internet' and the URL keeps '?fixed=true'.
    - expect: The content heading is an H3 'Accessibility Issues'.
    - expect: #mode reads 'All issues on this page are fixed. Show the page with issues.'
    - expect: The #mode link has text 'Show the page with issues' and href '/accessibility_issues'.
  2. Inspect the #known-issues table and heading sequence.
    - expect: The table still has the same 3 headers and 8 data-rule rows as the broken variant.
    - expect: The content headings are H3 'Accessibility Issues' followed by H4 'A heading at the right level'.
    - expect: No H6 heading remains in #content.

#### 2.2. Fixed widgets expose accessible names

**File:** `e2e/accessibility-issues/accessibility-issues.spec.ts`

**Steps:**
  1. Navigate to /accessibility_issues?fixed=true and inspect the widget attributes.
    - expect: #profile-image has alt 'Profile photo'.
    - expect: label[for=search-input] has text 'Search' and label[for=size-select] has text 'Size'.
    - expect: #icon-button has aria-label 'Settings' and its icon element has aria-hidden 'true'.
    - expect: #icon-link has aria-label 'Home', href '/accessibility_issues?fixed=true' and an aria-hidden icon.
    - expect: #bad-role has role 'button'.
    - expect: #skipped-heading is an H4 with text 'A heading at the right level'.
    - expect: #faint-text has computed color rgb(89, 89, 89) and text 'This text is easy to read.'.
  2. Probe the accessibility tree with Playwright role locators.
    - expect: getByRole('img', { name: 'Profile photo' }) matches 1 element.
    - expect: getByRole('textbox', { name: 'Search' }) matches 1 element.
    - expect: getByRole('combobox', { name: 'Size' }) matches 1 element.
    - expect: getByRole('button', { name: 'Settings' }) matches 1 element.
    - expect: getByRole('link', { name: 'Home' }) matches 1 element.
    - expect: getByRole('button', { name: 'A div acting as a button' }) matches 1 element.

### 3. Variant switching and edge cases

**Seed:** `e2e/seed.spec.ts`

#### 3.1. Toggle links switch between broken and fixed variants

**File:** `e2e/accessibility-issues/accessibility-issues.spec.ts`

**Steps:**
  1. Navigate to /accessibility_issues and click the 'Show the fixed page' link.
    - expect: The URL becomes /accessibility_issues?fixed=true.
    - expect: #mode text changes to 'All issues on this page are fixed. Show the page with issues.'
    - expect: #profile-image alt becomes 'Profile photo' and #bad-role role becomes 'button'.
  2. Click the 'Show the page with issues' link on the fixed page.
    - expect: The URL becomes /accessibility_issues.
    - expect: #mode text changes back to the broken description.
    - expect: #profile-image has no alt and #bad-role role is 'buton' again.

#### 3.2. Only the exact fixed=true parameter enables the fixed variant

**File:** `e2e/accessibility-issues/accessibility-issues.spec.ts`

**Steps:**
  1. Navigate to each of /accessibility_issues?fixed=false, ?fixed=1, ?fixed=0, ?fixed=TRUE, ?fixed=yes, ?fixed and ?other=1.
    - expect: Every one of these URLs renders the broken variant.
    - expect: #mode contains 'This page has accessibility issues on purpose'.
    - expect: #profile-image has no alt, #bad-role role is 'buton', #skipped-heading is an H6, and the #mode link points to /accessibility_issues?fixed=true.
  2. Navigate to /accessibility_issues?fixed=true.
    - expect: The fixed variant is rendered.
    - expect: #mode contains 'All issues on this page are fixed' and #profile-image alt is 'Profile photo'.

#### 3.3. Trailing slash returns 404

**File:** `e2e/accessibility-issues/accessibility-issues.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/accessibility_issues/ and capture the response.
    - expect: The response status is 404.
    - expect: The body contains 'Not Found'.
    - expect: No 'Accessibility Issues' heading or #known-issues table is rendered.

#### 3.4. Reload and history preserve the selected variant

**File:** `e2e/accessibility-issues/accessibility-issues.spec.ts`

**Steps:**
  1. Navigate to /accessibility_issues?fixed=true and reload.
    - expect: After the reload the fixed variant is still shown.
    - expect: #profile-image alt is still 'Profile photo' and #mode still reports the fixed page.
  2. Navigate to /accessibility_issues, click the toggle link, then use browser back and forward.
    - expect: After back, the URL is /accessibility_issues and the broken variant is shown (no alt on #profile-image).
    - expect: After forward, the URL is /accessibility_issues?fixed=true and the fixed variant is shown (alt 'Profile photo').
