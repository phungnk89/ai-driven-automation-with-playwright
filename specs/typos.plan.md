# Typos Test Plan

## Application Overview

Test the Typos page at https://the-internet.herokuapp.com/typos. The page is server-rendered (no page-specific JavaScript; it only includes the shared jQuery/Foundation scripts) and has page title "The Internet", heading level 3 "Typos", and exactly two paragraphs inside `#content .example`: a fixed first paragraph reading "This example demonstrates a typo being introduced. It does it randomly on each page load." and a second paragraph that is randomly rendered in one of two exact forms: the clean sentence "Sometimes you'll see a typo, other times you won't." or the typo variant "Sometimes you'll see a typo, other times you won,t." (the apostrophe in "won't" is replaced by a comma). The server picks the variant randomly per request (observed roughly 50/50: 22 typo / 18 clean across 40 navigations and 43 typo / 57 clean across 100 raw HTTP GETs; both variants were also confirmed in raw server HTML and with JavaScript disabled). There is no UI control, URL parameter or client-side change to force a variant; reloading or re-requesting the page yields an independent random choice, so a single load must never be asserted to be specifically typo or clean. To test both variants deterministically, reload the page repeatedly in a loop (e.g. up to 40 loads, stopping as soon as both variants have been observed) and assert that both appeared; the chance of missing one variant in 40 independent loads is negligible (~2 * 2^-40). The second paragraph has no id/class; locate it as the second `p` under `#content .example` (`page.locator('#content .example p').nth(1)`). Its HTML contains leading/trailing newlines and indentation around the sentence, so normalize with `innerText().trim()` (trimmed `innerText` equals the sentence exactly). Both variants have identical length and differ only at the character after "won" (apostrophe vs comma). Heading and first paragraph never change across reloads. The page chrome includes a "Skip to content" link (#content), a home link "/" (aria-label "The Internet: home") leading to the examples index which contains a "Typos" link to /typos, footer links "Elemental Selenium" (https://elementalselenium.com/) and "Sauce Labs" (https://saucelabs.com/), and an unused `#flash-messages` region. Each scenario starts from a fresh page load.

## Test Scenarios

### 1. Page content and typo variants

**Seed:** `e2e/seed.spec.ts`

#### 1.1. Initial page structure and fixed text

**File:** `e2e/typos/initial-page-structure.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/typos.
    - expect: Page title is "The Internet".
    - expect: Heading level 3 "Typos" is visible.
    - expect: `#content .example` contains exactly two `p` elements.
  2. Read the first paragraph (`#content .example p` first).
    - expect: Its trimmed text is exactly "This example demonstrates a typo being introduced. It does it randomly on each page load.".
  3. Inspect the page chrome.
    - expect: The "Skip to content" link targets "#content".
    - expect: The home link has href "/" and aria-label "The Internet: home".
    - expect: Footer links "Elemental Selenium" and "Sauce Labs" are visible with hrefs "https://elementalselenium.com/" and "https://saucelabs.com/".
    - expect: `#content .example p` second exists and is visible.

#### 1.2. Second paragraph displays one of two known variants

**File:** `e2e/typos/second-paragraph-variants.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/typos.
    - expect: Heading level 3 "Typos" is visible and `#content .example p` has count 2.
  2. Read the trimmed innerText of the second paragraph (`#content .example p` nth(1)).
    - expect: The text matches exactly one of these two constants: "Sometimes you'll see a typo, other times you won't." or "Sometimes you'll see a typo, other times you won,t.".
    - expect: The text matches the regular expression /^Sometimes you'll see a typo, other times you won(?:'|,)t\.$/.
    - expect: The text starts with "Sometimes you'll see a typo, other times you won" and ends with "t.".
    - expect: Both "won't" and "won,t" never appear in the same load (exactly one of "'" or "," follows "won").

#### 1.3. Variants differ only at the apostrophe character

**File:** `e2e/typos/variants-diff-only-apostrophe.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/typos and capture the trimmed text of the second paragraph.
    - expect: The captured text is one of the two known variants.
  2. Compute the common prefix up to and including "won" and inspect the following character.
    - expect: The text starts with "Sometimes you'll see a typo, other times you won".
    - expect: The character immediately after "won" is either "'" (clean) or "," (typo).
    - expect: The remainder after that character is exactly "t.".
    - expect: The captured text has the same length as "Sometimes you'll see a typo, other times you won't." (51 characters).
  3. Verify the apostrophe in the first clause is unchanged in both variants.
    - expect: The text contains "you'll" (apostrophe) in both the clean and typo forms.
    - expect: Only one of the two candidate strings matches the captured text.

#### 1.4. Repeated reloads produce both typo and clean variants

**File:** `e2e/typos/reloads-produce-both-variants.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/typos and initialize an empty set of observed variants.
    - expect: Heading "Typos" is visible.
  2. Record the variant of the second paragraph (trimmed innerText equals clean or typo constant), then reload the page and repeat, for up to 40 loads in total, stopping early once both "clean" and "typo" have been observed.
    - expect: Every recorded load matches one of the two exact variants (no other text appears).
    - expect: The number of loads required to see both variants is at most 40.
  3. Verify the collected set of variants.
    - expect: "clean" ("Sometimes you'll see a typo, other times you won't.") was observed at least once.
    - expect: "typo" ("Sometimes you'll see a typo, other times you won,t.") was observed at least once.

#### 1.5. Heading and first paragraph remain stable across reloads

**File:** `e2e/typos/fixed-content-stable.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/typos and reload the page five times.
    - expect: After every load, heading level 3 text is exactly "Typos".
    - expect: After every load, the first paragraph text is exactly "This example demonstrates a typo being introduced. It does it randomly on each page load.".
    - expect: After every load, `#content .example p` count is exactly 2.
  2. On the final load, inspect both paragraph texts together.
    - expect: The first paragraph does not contain "won,t" or "won't" (it is unchanged).
    - expect: Only the second paragraph carries the optional typo, and its trimmed text still matches one of the two known variants.
    - expect: Footer links remain visible on the loaded page.

#### 1.6. Page is server-rendered and works with JavaScript disabled

**File:** `e2e/typos/server-rendered-no-js.spec.ts`

**Steps:**
  1. Open a fresh browser context with JavaScript disabled and navigate to https://the-internet.herokuapp.com/typos.
    - expect: Page loads with heading level 3 "Typos" visible.
    - expect: `#content .example p` count is 2.
    - expect: The first paragraph text is exactly "This example demonstrates a typo being introduced. It does it randomly on each page load.".
  2. Read the second paragraph (trimmed innerText).
    - expect: It matches one of the two exact variants (clean or typo).
    - expect: The sentence is fully rendered without any client-side script execution.

#### 1.7. Page navigation and footer links

**File:** `e2e/typos/page-navigation-links.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/typos.
    - expect: "Skip to content" link targets "#content".
    - expect: Header home link has href "/".
    - expect: Footer links "Elemental Selenium" and "Sauce Labs" are visible.
  2. Click the header home link and wait for navigation.
    - expect: URL becomes https://the-internet.herokuapp.com/.
    - expect: The examples index shows a "Typos" link pointing to "/typos".
  3. Navigate back to the previous page.
    - expect: Page returns to https://the-internet.herokuapp.com/typos with heading "Typos" and the two paragraphs visible.
