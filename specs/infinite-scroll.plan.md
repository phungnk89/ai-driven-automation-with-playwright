# Infinite Scroll Test Plan

## Application Overview

Test the Infinite Scroll page at https://the-internet.herokuapp.com/infinite_scroll. Page title is 'The Internet', heading level 3 is 'Infinite Scroll'. The `.example` block contains a `.row > .scroll` container (initially holding `<a href='/infinite_scroll/1'>next page</a>`) and loads `/js/vendor/jquery.jscroll.min.js`, which is initialized with `$('.scroll').jscroll()`. Live behavior at the default 1280x720 viewport: jscroll replaces the container's content with a single `div.jscroll-inner` that holds one `div.jscroll-added` per loaded page. During the initial load the script automatically requests `/infinite_scroll/1` and then `/infinite_scroll/2` (because the first fragment is shorter than the viewport), so after roughly 300 ms the settled baseline is 2 `.jscroll-added` rows, document scrollHeight ≈1091–1107 px, and a hidden `<div class="jscroll-next-parent" style="display: none;"><a href="/infinite_scroll/3">next page</a></div>` appended inside the last row. The raw HTML only references `/infinite_scroll/1`; do not assert that initial link without waiting, because jscroll replaces it immediately. Each `.jscroll-added` row is a `<br>` followed by roughly 2000 characters of random lorem text (first row ≈416 px tall, later rows observed at 400 or 416 px), and the last row ends with the hidden next-page link whose `href` is always `/infinite_scroll/{nextPageNumber}` (baseline `/infinite_scroll/3`). Scrolling to the bottom of the window (`window.scrollTo(0, document.documentElement.scrollHeight)` or `page.mouse.wheel(0, 3000)`) makes jscroll fetch exactly one more fragment (`/infinite_scroll/3`, then `/4`, `/5`, …), append exactly one `.jscroll-added` row, and advance the hidden next link by one (`/infinite_scroll/4`, then `/5`, ...). Each appended row increases document scrollHeight by roughly 400–416 px; after load the scroll position stays at the previous maximum (`scrollHeight - innerHeight` before the append), so the user must scroll again to trigger the next load. Partial scrolling (e.g. `window.scrollTo(0, 100)`) triggers no request and no new row. Two rapid bottom-scrolls while a load is already in flight coalesce into a single added row and a single request (observed: 6 → 7 rows, one request for `/infinite_scroll/7`, next href `/infinite_scroll/8`). The hidden next link is not visible (`isVisible()` false), its wrapper has computed `display: none`, and it is absent from the accessibility tree (`getByRole('link', { name: 'next page' })` count 0); visible links on the page are only 'Skip to content', home, 'Elemental Selenium' and 'Sauce Labs'. A page reload resets to the settled baseline (2 rows, scrollY 0, next href `/infinite_scroll/3`). Requests to `/infinite_scroll/1` and `/infinite_scroll/2` are also the direct fragment URLs: navigating directly to them returns HTTP 200 `text/html;charset=utf-8` but only a bare fragment (`<br>` + lorem text + `<a href='/infinite_scroll/N+1'>next page</a>`), with empty title, no heading, no `.scroll` container, no CSS/layout wrapper, and page numbers keep incrementing (e.g. `/infinite_scroll/15` still has a next link to `/16`), so there is no observable end page. Page header/footer links are present on the main page ('Skip to content' #content, home link '/', footer 'Elemental Selenium' and 'Sauce Labs'). Playwright notes: wait for the settled baseline with `await expect(page.locator('.jscroll-added')).toHaveCount(2)` and/or `await expect(page.locator('.jscroll-next-parent a')).toHaveAttribute('href', '/infinite_scroll/3')` before measuring; after each scroll use `expect(locator).toHaveCount(n)` or `expect.poll` rather than fixed sleeps where possible; track requests with `page.on('request')` filtering `/infinite_scroll/`; read the hidden next link via `.jscroll-next-parent a` (CSS/DOM), never role-based locators; assert row text by length/pattern (e.g. >1000 chars) not exact lorem words because fragments are randomized per request. Each scenario starts from a fresh navigation at 1280x720 and is independent.

## Test Scenarios

### 1. Scroll-triggered loading

**Seed:** `e2e/seed.spec.ts`

#### 1.1. Initial page state and auto-loaded baseline

**File:** `e2e/infinite-scroll/initial-state.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/infinite_scroll (baseURL + /infinite_scroll) at 1280x720.
    - expect: Page title is 'The Internet'.
    - expect: Heading level 3 'Infinite Scroll' is visible.
    - expect: Header 'Skip to content' (#content), home link ('/'), and footer links 'Elemental Selenium' and 'Sauce Labs' are present.
  2. Wait for the initial jscroll auto-load to settle (`.jscroll-added` count 2 and hidden next link href '/infinite_scroll/3').
    - expect: `.scroll` contains exactly one `.jscroll-inner` wrapper.
    - expect: Exactly two `.jscroll-added` rows exist inside `.jscroll-inner`.
    - expect: Each row starts with a `<br>` and has text content longer than 1000 characters.
    - expect: Document scrollHeight is greater than the 720 px viewport height (observed about 1091–1107 px) and window.scrollY is 0.
  3. Inspect the hidden next-page link.
    - expect: `.jscroll-next-parent` exists inside the last `.jscroll-added` row with inline style 'display: none;' and computed display 'none'.
    - expect: Its child link has text 'next page' and href '/infinite_scroll/3'.
    - expect: The link is not visible and `getByRole('link', { name: 'next page' })` matches 0 elements.

#### 1.2. Scrolling to the bottom appends one row and loads the next page

**File:** `e2e/infinite-scroll/bottom-scroll-appends-row.spec.ts`

**Steps:**
  1. Navigate to /infinite_scroll and wait for the settled baseline (2 `.jscroll-added` rows, next href '/infinite_scroll/3').
    - expect: Baseline rows = 2 and next href = '/infinite_scroll/3'.
  2. Attach a request listener for URLs containing '/infinite_scroll/' and scroll to the bottom with `window.scrollTo(0, document.documentElement.scrollHeight)`.
    - expect: jscroll requests exactly '/infinite_scroll/3'.
    - expect: `.jscroll-added` count becomes 3.
    - expect: The hidden next link href becomes '/infinite_scroll/4'.
    - expect: The new last row has text longer than 1000 characters and begins with a `<br>`.
    - expect: Document scrollHeight grows by roughly 400–416 px relative to the baseline (observed 1107 → 1507).
    - expect: Page URL stays https://the-internet.herokuapp.com/infinite_scroll with no page navigation or hash change.

#### 1.3. Repeated bottom scrolls append one sequential row each time

**File:** `e2e/infinite-scroll/repeated-scrolls.spec.ts`

**Steps:**
  1. Navigate to /infinite_scroll and wait for the settled baseline (2 rows, next href '/infinite_scroll/3').
    - expect: Baseline rows = 2.
  2. For three consecutive rounds: record the current scrollHeight, scroll to the bottom, wait for the row count to increase by one.
    - expect: After round 1: 3 rows, next href '/infinite_scroll/4', scrollHeight increased by about 400 px.
    - expect: After round 2: 4 rows, next href '/infinite_scroll/5', scrollHeight increased by about 400–416 px.
    - expect: After round 3: 5 rows, next href '/infinite_scroll/6', scrollHeight increased by about 400–416 px.
    - expect: Each round triggers exactly one request, for '/infinite_scroll/3', '/infinite_scroll/4' and '/infinite_scroll/5' respectively.
    - expect: The heading 'Infinite Scroll' and footer remain in the DOM, and the page URL remains /infinite_scroll.

#### 1.4. Mouse wheel scrolling to the bottom triggers a load

**File:** `e2e/infinite-scroll/mouse-wheel-load.spec.ts`

**Steps:**
  1. Navigate to /infinite_scroll and wait for the settled baseline (2 rows).
    - expect: window.scrollY is 0 and next href is '/infinite_scroll/3'.
  2. Move the mouse over the page content (e.g. 640, 400) and call `page.mouse.wheel(0, 3000)`.
    - expect: window.scrollY becomes greater than 0.
    - expect: `.jscroll-added` count becomes 3.
    - expect: The hidden next link href becomes '/infinite_scroll/4'.
    - expect: A request for '/infinite_scroll/3' is observed.

#### 1.5. Partial scrolling does not load more content

**File:** `e2e/infinite-scroll/partial-scroll-no-load.spec.ts`

**Steps:**
  1. Navigate to /infinite_scroll and wait for the settled baseline (2 rows, next href '/infinite_scroll/3').
    - expect: `.jscroll-added` count is 2.
  2. Attach a request listener for '/infinite_scroll/' and scroll partway down, e.g. `window.scrollTo(0, 100)`, then wait ~1 second.
    - expect: window.scrollY is 100.
    - expect: `.jscroll-added` count remains 2.
    - expect: The hidden next link href remains '/infinite_scroll/3'.
    - expect: No new '/infinite_scroll/' request is made.
  3. Now scroll to the bottom (`window.scrollTo(0, document.documentElement.scrollHeight)`).
    - expect: `.jscroll-added` count becomes 3 and next href becomes '/infinite_scroll/4'.

#### 1.6. Rapid repeated bottom scrolls coalesce into one load

**File:** `e2e/infinite-scroll/rapid-scroll-coalesce.spec.ts`

**Steps:**
  1. Navigate to /infinite_scroll and wait for the settled baseline (2 rows, next href '/infinite_scroll/3').
    - expect: `.jscroll-added` count is 2.
  2. Scroll to the bottom, wait ~100 ms, then scroll to the bottom again while the first load is in flight, and wait for the network to settle.
    - expect: Exactly one new row is appended: `.jscroll-added` count becomes 3 (not 4).
    - expect: Exactly one request for '/infinite_scroll/3' is observed.
    - expect: The hidden next link href becomes '/infinite_scroll/4'.
  3. Wait briefly and scroll to the bottom once more.
    - expect: `.jscroll-added` count becomes 4 and next href becomes '/infinite_scroll/5' (loading resumes normally).

#### 1.7. Reload resets loaded rows and scroll position

**File:** `e2e/infinite-scroll/reload-resets.spec.ts`

**Steps:**
  1. Navigate to /infinite_scroll and wait for the settled baseline (2 rows).
    - expect: window.scrollY is 0 and `.jscroll-added` count is 2.
  2. Scroll to the bottom and wait for the row count to become 3.
    - expect: 3 rows exist and window.scrollY is greater than 0.
  3. Reload the page (`page.reload()`) and wait for the baseline to settle again.
    - expect: `.jscroll-added` count returns to 2.
    - expect: The hidden next link href is '/infinite_scroll/3'.
    - expect: window.scrollY is 0.
    - expect: Document scrollHeight returns to the baseline range (~1091–1107 px).

### 2. Hidden link and direct fragment URLs

**Seed:** `e2e/seed.spec.ts`

#### 2.1. Hidden next-page link is not actionable through roles

**File:** `e2e/infinite-scroll/hidden-next-link.spec.ts`

**Steps:**
  1. Navigate to /infinite_scroll and wait for the settled baseline. Inspect `.jscroll-next-parent`.
    - expect: Its computed display is 'none' and it has the inline style 'display: none;'.
    - expect: `page.locator('.jscroll-next-parent a').isVisible()` is false.
    - expect: `getByRole('link', { name: 'next page' })` matches 0 elements.
    - expect: The only accessible links are 'Skip to content', the home link, 'Elemental Selenium' and 'Sauce Labs'.
  2. Scroll to the bottom and wait for 3 rows. Inspect the hidden link again.
    - expect: `.jscroll-next-parent` still has display 'none' and href '/infinite_scroll/4'.
    - expect: `getByRole('link', { name: 'next page' })` still matches 0 elements.

#### 2.2. Direct fragment URLs render bare next-page fragments

**File:** `e2e/infinite-scroll/direct-fragment-urls.spec.ts`

**Steps:**
  1. Navigate directly to https://the-internet.herokuapp.com/infinite_scroll/1.
    - expect: Response status is 200 with content-type 'text/html;charset=utf-8'.
    - expect: Page URL is https://the-internet.herokuapp.com/infinite_scroll/1 and document title is empty (not 'The Internet').
    - expect: No heading (h3), no `.scroll` container and no `.jscroll-inner` exists.
    - expect: The body contains a `<br>` followed by lorem text (body text longer than 1000 characters) and exactly one link, 'next page', with href '/infinite_scroll/2'.
  2. Navigate directly to https://the-internet.herokuapp.com/infinite_scroll/2.
    - expect: Response status is 200, document title is empty, and no `.scroll` container exists.
    - expect: The single link 'next page' has href '/infinite_scroll/3'.
  3. Request https://the-internet.herokuapp.com/infinite_scroll/15 via the browser context request API.
    - expect: Status is 200 and the returned HTML still ends with a link to '/infinite_scroll/16' (fragments keep incrementing; no terminal page is reached in normal use).
