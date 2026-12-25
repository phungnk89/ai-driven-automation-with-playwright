# Dynamic Content Test Plan

## Application Overview

Test the Dynamic Content page at https://the-internet.herokuapp.com/dynamic_content. The page is titled 'The Internet' and shows an h3 heading 'Dynamic Content', two intro paragraphs, an inline code snippet '?with_content=static' with a 'click here' link to /dynamic_content?with_content=static, and a separator. Below a .example container there are exactly 3 content rows (direct .row children of an inner #content.large-10 wrapper; note the page contains two elements with id='content', an outer main wrapper and the inner row container). Each row has a .large-2 column with an <img> whose src is /img/avatars/Original-Facebook-Geek-Profile-Avatar-<n>.jpg (images are 82x82 CSS px, have no alt attribute, and load successfully; observed avatars 1,2,3,5,6, all HTTP 200; avatars 4,8,9,10 return 404 and are never used) and a .large-10 column with a random lorem-ipsum paragraph. On every normal request the image and text of all three rows are regenerated: two consecutive plain loads differ in text and/or images. The query parameter with_content=static freezes rows 1 and 2 only: row 1 is always Avatar-1 with text starting 'Accusantium eius ut architecto neque vel...' and row 2 is always Avatar-2 with text starting 'Omnis fugiat porro vero quas tempora...', while row 3 still changes on every request. The comparison is exact and case-sensitive ('STATIC' is ignored), an empty value is ignored, extra parameters are tolerated in any order (?with_content=static&foo=bar and ?foo=bar&with_content=static both use static mode), and when the parameter is repeated the last value wins (?with_content=static&with_content=other is dynamic). There is no client-side JavaScript state and the page has no interactive elements besides links; every scenario starts from a fresh navigation and should compare rows by position using locators scoped to the content rows, or by using Playwright page.reload()/page.goto() and asserting text lengths/non-empty content and image naturalWidth. Header/footer include 'Skip to content' (#content), 'The Internet: home' ('/'), and footer links 'Elemental Selenium' and 'Sauce Labs'. Tests must not hardcode random dynamic texts; only the two verified static row prefixes are deterministic. Use toContainText on the first row text rather than full equality if the server copy changes. Scenarios are independent and start from a fresh page load; sample multiple reloads to prove dynamism.

## Test Scenarios

### 1. Dynamic content behavior

**Seed:** `e2e/seed.spec.ts`

#### 1.1. Initial page structure and three content rows

**File:** `e2e/dynamic-content/initial-state.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/dynamic_content.
    - expect: Page title is 'The Internet'.
    - expect: Heading 'Dynamic Content' (h3) is visible.
    - expect: Intro text mentions loading new text and images on each refresh.
    - expect: Inline code '?with_content=static' and link 'click here' pointing to /dynamic_content?with_content=static are visible.
    - expect: Header link 'The Internet: home' and footer links 'Elemental Selenium' and 'Sauce Labs' are visible.
  2. Inspect the content rows inside the .example container.
    - expect: Exactly 3 content rows are rendered, each containing one image column and one text column.
    - expect: Every row's image src matches /img/avatars/Original-Facebook-Geek-Profile-Avatar-\d+\.jpg.
    - expect: Every image finishes loading (complete is true and naturalWidth > 0) and is rendered at approximately 82x82 CSS pixels.
    - expect: Every row's paragraph is non-empty (at least 100 characters).

#### 1.2. Plain reload refreshes images and text

**File:** `e2e/dynamic-content/reload-refreshes.spec.ts`

**Steps:**
  1. Navigate to /dynamic_content and record the 3 rows' image src and text.
    - expect: 3 rows are visible with non-empty text and loaded images.
  2. Reload the page once.
    - expect: Heading 'Dynamic Content' is still visible and there are still exactly 3 rows.
    - expect: At least one row's text or image src differs from the recorded snapshot.
  3. Reload the page a second time.
    - expect: Content differs from at least one of the previous loads.
    - expect: Row count remains 3 and all images still load with naturalWidth > 0.

#### 1.3. Static mode freezes rows 1 and 2 while row 3 remains dynamic

**File:** `e2e/dynamic-content/static-mode-rows.spec.ts`

**Steps:**
  1. Navigate to /dynamic_content?with_content=static.
    - expect: Heading 'Dynamic Content' and 3 content rows are visible.
    - expect: Row 1 image is Original-Facebook-Geek-Profile-Avatar-1.jpg and its text starts with 'Accusantium eius ut architecto neque vel'.
    - expect: Row 2 image is Original-Facebook-Geek-Profile-Avatar-2.jpg and its text starts with 'Omnis fugiat porro vero quas tempora'.
    - expect: Row 3 has a non-empty paragraph and a loaded avatar image.
  2. Reload the page twice, recording rows after each load.
    - expect: Row 1 text and image are identical across all loads.
    - expect: Row 2 text and image are identical across all loads.
    - expect: Row 3 still shows non-empty text and a loaded image, and its text or image changes across at least one reload (it is not frozen by static mode).

#### 1.4. 'click here' link opens static mode

**File:** `e2e/dynamic-content/static-link-navigation.spec.ts`

**Steps:**
  1. Navigate to /dynamic_content and click the 'click here' link.
    - expect: URL becomes https://the-internet.herokuapp.com/dynamic_content?with_content=static.
    - expect: Heading 'Dynamic Content' remains visible and 3 content rows are rendered.
    - expect: Row 1 shows Avatar-1 with text starting 'Accusantium eius ut architecto neque vel'.
    - expect: Row 2 shows Avatar-2 with text starting 'Omnis fugiat porro vero quas tempora'.
  2. Reload the static URL.
    - expect: Rows 1 and 2 keep the same fixed images and text after reload.
    - expect: Row 3 remains present with non-empty text and a loaded image.

#### 1.5. Extra query parameters are tolerated in static mode

**File:** `e2e/dynamic-content/static-extra-params.spec.ts`

**Steps:**
  1. Navigate to /dynamic_content?with_content=static&foo=bar.
    - expect: Page renders the 'Dynamic Content' heading and 3 rows.
    - expect: Row 1 is Avatar-1 with text starting 'Accusantium eius ut architecto neque vel'.
    - expect: Row 2 is Avatar-2 with text starting 'Omnis fugiat porro vero quas tempora'.
  2. Navigate to /dynamic_content?foo=bar&with_content=static.
    - expect: Static mode still applies regardless of parameter order: row 1 and row 2 show the same fixed images and texts.
    - expect: No error page or redirect occurs; page title remains 'The Internet'.

#### 1.6. Case-sensitive, empty and repeated parameters fall back to dynamic mode

**File:** `e2e/dynamic-content/static-param-edge-cases.spec.ts`

**Steps:**
  1. Navigate to /dynamic_content?with_content=STATIC and reload once, recording row 1 text and image.
    - expect: Uppercase STATIC is ignored: row 1 is not fixed to the static Avatar-1/'Accusantium...' content, and its text or image changes across the two loads (or is at least not the static content).
  2. Navigate to /dynamic_content?with_content= and reload once.
    - expect: Empty parameter value is ignored and content is dynamic across loads.
    - expect: No validation error or error page is shown; 3 rows are rendered.
  3. Navigate to /dynamic_content?with_content=static&with_content=other and reload once.
    - expect: The last value 'other' wins, so static mode is not applied: row 1 does not show the fixed static content and content changes across loads.

#### 1.7. Repeated reloads keep structure and images stable

**File:** `e2e/dynamic-content/repeated-reloads.spec.ts`

**Steps:**
  1. Navigate to /dynamic_content and reload the page 5 times.
    - expect: Every load shows exactly one h3 heading 'Dynamic Content' and exactly 3 content rows.
    - expect: Every row on every load has non-empty text and an image that completes loading with naturalWidth > 0.
    - expect: The intro text and 'click here' link remain present on every load.

#### 1.8. Header, skip link and footer navigation

**File:** `e2e/dynamic-content/page-links.spec.ts`

**Steps:**
  1. Navigate to /dynamic_content and inspect page links.
    - expect: 'Skip to content' link targets '#content'.
    - expect: Header link 'The Internet: home' points to '/'.
    - expect: Footer links 'Elemental Selenium' and 'Sauce Labs' are visible.
  2. Click the 'The Internet: home' link.
    - expect: URL becomes https://the-internet.herokuapp.com/.
    - expect: The list of examples is visible, including a 'Dynamic Content' link pointing to /dynamic_content.
  3. Go back to the previous page.
    - expect: Page returns to /dynamic_content with heading 'Dynamic Content' and 3 content rows.
