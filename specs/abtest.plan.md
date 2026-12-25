# A/B Testing Test Plan

## Application Overview

Test the A/B Testing page at https://the-internet.herokuapp.com/abtest. The server always renders one .example block whose initial HTML is an H3 'No A/B Test' and a paragraph beginning 'Also known as split testing. This is a way in which businesses are able to simultaneously test and learn from different versions...'. There are no links or buttons inside #content. The head loads /js/vendor/298279967.js (Optimizely), which assigns the visitor to experiment 298349752 and rewrites the H3 on the client. The two enabled variations are 298291000, which sets the H3 to 'A/B Test Control', and 298343790, which sets it to 'A/B Test Variation 1'; both replace the paragraph with the same text that omits 'from' ('...simultaneously test and learn different versions...'). The assignment is stored in the optimizelyBuckets cookie as URL-encoded JSON such as {"298349752":"298291000"}, together with optimizelyEndUserId, and is sticky for the browser context, so reloads and navigation keep the same heading. A fresh context gets a random 50/50 variant, so tests must accept either heading and must not assert a specific one or that both appear. The variant is applied asynchronously by the script, so tests should wait with expect.poll or a toHaveText regex for /A\/B Test (Control|Variation 1)/ instead of reading the heading immediately after goto. With JavaScript disabled (newContext({ javaScriptEnabled: false })) the baseline H3 'No A/B Test' and the 'learn from different versions' paragraph are shown; the same baseline is returned by a plain HTTP request. The URL /abtest/ returns HTTP 404 with the body 'Not Found', while /abtest?query=value serves the experiment normally. Page title is 'The Internet'. Shared chrome is the skip link to #content, the home link '/', and the footer links to Elemental Selenium and Sauce Labs.

## Test Scenarios

### 1. Baseline and variants

**Seed:** `e2e/seed.spec.ts`

#### 1.1. Baseline page without JavaScript

**File:** `e2e/abtest/no-javascript-baseline.spec.ts`

**Steps:**
  1. Create a new browser context with javaScriptEnabled: false and navigate to /abtest.
    - expect: The response status is 200 and the URL is https://the-internet.herokuapp.com/abtest.
    - expect: The page title is 'The Internet'.
    - expect: The only content heading is an H3 with text 'No A/B Test'.
    - expect: The paragraph contains 'Also known as split testing' and 'learn from different versions of a page'.
    - expect: There is exactly one .example block and no links or buttons inside #content.

#### 1.2. Loaded page shows one of the two A/B variants

**File:** `e2e/abtest/variant-content.spec.ts`

**Steps:**
  1. Navigate to /abtest and wait for the H3 to match /A\/B Test (Control|Variation 1)/.
    - expect: The page title is 'The Internet' and the URL is https://the-internet.herokuapp.com/abtest.
    - expect: Exactly one H3 is present and its text is either 'A/B Test Control' or 'A/B Test Variation 1'.
    - expect: The paragraph is exactly 'Also known as split testing. This is a way in which businesses are able to simultaneously test and learn different versions of a page to see which text and/or functionality works best towards a desired outcome (e.g. a user action such as a click-through).'
    - expect: The paragraph does not contain 'learn from different'.
    - expect: There are no links or buttons inside #content.
  2. Read the optimizelyBuckets cookie and decode it.
    - expect: The cookie exists and decodes to a JSON object with the key '298349752'.
    - expect: The mapped value is either '298291000' (Control) or '298343790' (Variation 1).
    - expect: The optimizelyEndUserId cookie is also present.

#### 1.3. Variant is stable across reloads

**File:** `e2e/abtest/variant-sticky-reload.spec.ts`

**Steps:**
  1. Navigate to /abtest, wait for a variant heading, and record the heading and the optimizelyBuckets cookie.
    - expect: The heading is one of the two variant headings.
    - expect: The bucket cookie maps experiment 298349752 to a variation id.
  2. Reload the page three times, checking the heading after each load.
    - expect: Every reload shows the same heading as the first load.
    - expect: The optimizelyBuckets value is unchanged after every reload.
    - expect: Only one H3 exists after each reload (the script does not duplicate content).

#### 1.4. Variant persists across navigation away and back

**File:** `e2e/abtest/variant-persists-navigation.spec.ts`

**Steps:**
  1. Navigate to /abtest, wait for a variant heading and record it.
    - expect: The heading is either 'A/B Test Control' or 'A/B Test Variation 1'.
  2. Click the home link (aria-label 'The Internet: home').
    - expect: The URL becomes https://the-internet.herokuapp.com/ and the H1 'Welcome to the-internet' is visible.
  3. Click the 'A/B Testing' example link on the index page.
    - expect: The URL is /abtest again.
    - expect: The heading equals the one recorded before navigating away.
    - expect: The optimizelyBuckets cookie still maps to the same variation id.

### 2. Edge cases and shared chrome

**Seed:** `e2e/seed.spec.ts`

#### 2.1. Trailing slash returns 404

**File:** `e2e/abtest/trailing-slash-404.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/abtest/ and capture the response.
    - expect: The response status is 404.
    - expect: The page body contains 'Not Found'.
    - expect: No .example block or A/B Test heading is rendered.
    - expect: The page title is empty or does not contain 'The Internet'.

#### 2.2. Query string does not disable the experiment

**File:** `e2e/abtest/query-string.spec.ts`

**Steps:**
  1. Navigate to /abtest?utm=test and wait for the H3 to match the variant pattern.
    - expect: The URL keeps the query string '?utm=test'.
    - expect: The page title is 'The Internet'.
    - expect: The H3 is either 'A/B Test Control' or 'A/B Test Variation 1'.
    - expect: The optimizelyBuckets cookie is present and maps to a variation id.

#### 2.3. Shared header, footer and skip link work

**File:** `e2e/abtest/shared-navigation.spec.ts`

**Steps:**
  1. Navigate to /abtest.
    - expect: The skip link with href '#content' and text 'Skip to content' is the first focusable element.
    - expect: The home link has href '/' and aria-label 'The Internet: home'.
    - expect: The footer has role 'contentinfo' with 'Elemental Selenium' and 'Sauce Labs' links pointing to https://elementalselenium.com/ and https://saucelabs.com/ with target '_blank'.
  2. Press Tab once and then Enter.
    - expect: The skip link becomes visible when focused.
    - expect: The URL ends with '/abtest#content' and the content region is scrolled into view.
  3. Click the home link.
    - expect: The browser navigates to https://the-internet.herokuapp.com/.
    - expect: The H1 'Welcome to the-internet' and the example list are visible.
