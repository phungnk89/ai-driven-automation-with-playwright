# SPA Routing Test Plan

## Application Overview

Test the SPA Routing page at https://the-internet.herokuapp.com/spa. The document title is 'The Internet' and the heading is h3 'SPA Routing'. The page explains that links change the URL with the History API (`pushState`) and swap the view without loading a new page, and that Back/Forward and direct URL loads work. The navigation `nav#spa-nav` (aria-label 'SPA') contains three links with real hrefs and data-view attributes: Home (`href="/spa"`, `data-view="home"`, initially `aria-current="page"`), About (`href="/spa/about"`, `data-view="about"`), and Contact (`href="/spa/contact"`, `data-view="contact"`). The view container `#spa-view` has `aria-live="polite"` and the script renders exactly one `h4#view-title` plus one `p#view-text` for the current view: Home → title 'Home', text 'Welcome to the single-page app.'; About → title 'About', text 'This view was drawn by JavaScript.'; Contact → title 'Contact', text 'Write to us at contact@example.com.'. Paragraph `#page-loads` reads 'Page loaded once; views shown without a reload: N', starting at 0 on every full page load. Clicking a nav link prevents the default navigation; if the link's href equals the current `location.pathname` the handler returns immediately (no history entry, no counter increment, no re-render). Otherwise it calls `history.pushState({}, '', href)`, increments the navigation counter, renders the matching view, and moves `aria-current="page"` to the matching link. `#spa-nav a[aria-current="page"]` is styled font-weight 700 with no underline, while non-current links are font-weight 400 with underline. The browser's Back/Forward buttons fire `popstate`, which increments the same counter and renders the view for `location.pathname`; `viewFor` maps `/spa/about` and `/spa/contact` (optional trailing slash in the client regex) to About/Contact and anything else to Home. Observed client-side flow: fresh `/spa` shows Home with counter 0; click About → URL `/spa/about`, About view, counter 1, document not reloaded (a `window` marker survived and history.length increased by 1); click Contact → `/spa/contact`, Contact view, counter 2; Back → `/spa/about`, About view, counter 3; Back → `/spa`, Home view, counter 4; Forward → `/spa/about`, About view, counter 5. Direct server loads: `/spa` returns 200 and renders Home with counter 0 and Home `aria-current`; `/spa/about` returns 200 and renders About with counter 0 and About `aria-current`; `/spa/contact` returns 200 and renders Contact with counter 0 and Contact `aria-current`. `/spa/about/` (trailing slash) returns HTTP 404, and `/spa/unknown` returns HTTP 404; on 404 responses the SPA view elements (`#view-title`, `#view-text`, `#page-loads`, `#spa-view`) are absent. Reloading on `/spa/about` keeps URL and About view but resets the counter to 0. Keyboard activation works: focusing Contact and pressing Enter performs the same SPA navigation. Document title remains 'The Internet' and h3 remains 'SPA Routing' across all views; only one `h4` exists in `#content` at a time. Playwright notes: because pushState does not trigger a page load, do not wait for `load`; assert `toHaveURL()` and view text with auto-waiting `expect`. Use `page.locator('#spa-nav a[aria-current="page"]')` for the active link, or `getByRole('link', { name: 'About' })`; a `window.__marker` set via `page.evaluate` and the `#page-loads` counter can prove no full reload occurred. Capture response status on `page.goto()` for direct-load checks. Each scenario starts from a fresh page load.

## Test Scenarios

### 1. SPA Routing

**Seed:** `e2e/seed.spec.ts`

#### 1.1. Initial SPA page state

**File:** `e2e/spa/spa-initial-state.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/spa (fresh load).
    - expect: Response status is 200 and page title is 'The Internet'.
    - expect: Heading 'SPA Routing' is visible.
  2. Inspect the SPA navigation.
    - expect: `#spa-nav` has aria-label 'SPA'.
    - expect: It contains exactly three links: Home with href '/spa' and data-view 'home', About with href '/spa/about' and data-view 'about', Contact with href '/spa/contact' and data-view 'contact'.
    - expect: Home has `aria-current="page"`; About and Contact do not have `aria-current`.
  3. Inspect the rendered view and counters.
    - expect: `#spa-view` has `aria-live="polite"`.
    - expect: `#view-title` reads 'Home' and `#view-text` reads 'Welcome to the single-page app.'.
    - expect: There is exactly one `h4` inside `#content`.
    - expect: `#page-loads` reads 'Page loaded once; views shown without a reload: 0'.

#### 1.2. Clicking About swaps the view without a full page reload

**File:** `e2e/spa/spa-click-about-client-side.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/spa and set a window marker (`window.__marker = 'alive'`).
    - expect: URL is https://the-internet.herokuapp.com/spa and `#view-title` reads 'Home'.
  2. Click the 'About' link in `#spa-nav`.
    - expect: URL becomes https://the-internet.herokuapp.com/spa/about.
    - expect: `#view-title` reads 'About' and `#view-text` reads 'This view was drawn by JavaScript.'.
    - expect: `#page-loads` reads 'Page loaded once; views shown without a reload: 1'.
    - expect: `window.__marker` is still 'alive' (no page reload occurred).
    - expect: `#spa-nav a[aria-current="page"]` is About only; Home loses `aria-current`.
    - expect: Exactly one `h4` exists in `#content`.

#### 1.3. Navigating Contact then Home updates view and counter

**File:** `e2e/spa/spa-contact-then-home.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/spa.
    - expect: `#view-title` reads 'Home' and `#page-loads` ends with ': 0'.
  2. Click 'Contact'.
    - expect: URL is https://the-internet.herokuapp.com/spa/contact.
    - expect: `#view-title` reads 'Contact' and `#view-text` reads 'Write to us at contact@example.com.'.
    - expect: `#page-loads` reads 'Page loaded once; views shown without a reload: 1'.
    - expect: Contact has `aria-current="page"` and Home does not.
  3. Click 'Home'.
    - expect: URL returns to https://the-internet.herokuapp.com/spa.
    - expect: `#view-title` reads 'Home' and `#view-text` reads 'Welcome to the single-page app.'.
    - expect: `#page-loads` reads 'Page loaded once; views shown without a reload: 2'.
    - expect: Home has `aria-current="page"` and Contact does not.
    - expect: Exactly one `h4` exists in `#content`.

#### 1.4. Clicking the already-active link is a no-op

**File:** `e2e/spa/spa-active-link-noop.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/spa, record `history.length`, and set `window.__marker = 'alive'`.
    - expect: Home is the active view and `#page-loads` ends with ': 0'.
    - expect: `history.length` is H.
  2. Click the active 'Home' link.
    - expect: URL remains https://the-internet.herokuapp.com/spa.
    - expect: `#view-title` remains 'Home' and `#page-loads` remains 'Page loaded once; views shown without a reload: 0'.
    - expect: `history.length` remains H and `window.__marker` is 'alive'.
  3. Click 'About', then click 'About' again.
    - expect: After the first click URL is /spa/about, `#view-title` is 'About', `#page-loads` ends with ': 1', and `history.length` is H+1.
    - expect: After clicking About again, URL remains /spa/about, `#view-title` remains 'About', `#page-loads` still ends with ': 1', `history.length` remains H+1, and `window.__marker` is 'alive'.

#### 1.5. Browser Back and Forward traverse SPA views and increment the counter

**File:** `e2e/spa/spa-back-forward.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/spa, then click 'About' and 'Contact'.
    - expect: URL is /spa/contact, `#view-title` reads 'Contact', and `#page-loads` reads 'Page loaded once; views shown without a reload: 2'.
  2. Call `page.goBack()`.
    - expect: URL becomes https://the-internet.herokuapp.com/spa/about.
    - expect: `#view-title` reads 'About' and `#view-text` reads 'This view was drawn by JavaScript.'.
    - expect: `#page-loads` reads 'Page loaded once; views shown without a reload: 3'.
    - expect: About has `aria-current="page"` and Contact does not.
  3. Call `page.goBack()` again.
    - expect: URL becomes https://the-internet.herokuapp.com/spa.
    - expect: `#view-title` reads 'Home' and `#page-loads` reads 'Page loaded once; views shown without a reload: 4'.
    - expect: Home has `aria-current="page"`.
  4. Call `page.goForward()`.
    - expect: URL becomes https://the-internet.herokuapp.com/spa/about.
    - expect: `#view-title` reads 'About' and `#page-loads` reads 'Page loaded once; views shown without a reload: 5'.
    - expect: About has `aria-current="page"`.
    - expect: Exactly one `h4` exists in `#content`.

#### 1.6. Direct loading each SPA route renders the matching view

**File:** `e2e/spa/spa-direct-load-routes.spec.ts`

**Steps:**
  1. Navigate directly to https://the-internet.herokuapp.com/spa/about.
    - expect: Response status is 200 and page title is 'The Internet'.
    - expect: URL is https://the-internet.herokuapp.com/spa/about.
    - expect: Heading 'SPA Routing' is visible.
    - expect: `#view-title` reads 'About' and `#view-text` reads 'This view was drawn by JavaScript.'.
    - expect: `#page-loads` reads 'Page loaded once; views shown without a reload: 0'.
    - expect: About has `aria-current="page"`.
  2. Navigate directly to https://the-internet.herokuapp.com/spa/contact.
    - expect: Response status is 200.
    - expect: `#view-title` reads 'Contact' and `#view-text` reads 'Write to us at contact@example.com.'.
    - expect: `#page-loads` ends with ': 0' and Contact has `aria-current="page"`.
  3. Navigate directly to https://the-internet.herokuapp.com/spa.
    - expect: Response status is 200.
    - expect: `#view-title` reads 'Home' and `#view-text` reads 'Welcome to the single-page app.'.
    - expect: `#page-loads` ends with ': 0' and Home has `aria-current="page"`.

#### 1.7. Unknown and trailing-slash SPA paths return 404 without the SPA view

**File:** `e2e/spa/spa-unknown-routes-404.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/spa/unknown.
    - expect: Response status is 404.
    - expect: URL stays https://the-internet.herokuapp.com/spa/unknown.
    - expect: `#spa-view`, `#view-title`, `#view-text`, and `#page-loads` are absent (count 0).
  2. Navigate to https://the-internet.herokuapp.com/spa/about/ (trailing slash).
    - expect: Response status is 404.
    - expect: URL stays https://the-internet.herokuapp.com/spa/about/.
    - expect: `#view-title` and `#spa-view` are absent.
  3. Navigate to https://the-internet.herokuapp.com/spa.
    - expect: Response status is 200 and heading 'SPA Routing' is visible.
    - expect: `#view-title` reads 'Home' and `#page-loads` ends with ': 0', confirming the SPA itself still loads.

#### 1.8. Keyboard activation and active-link styling

**File:** `e2e/spa/spa-keyboard-and-active-styling.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/spa and inspect link styles and ARIA.
    - expect: `#spa-view` has `aria-live="polite"` and `#spa-nav` has aria-label 'SPA'.
    - expect: The active link Home has computed font-weight '700' and text-decoration-line 'none'.
    - expect: Non-active links About and Contact have computed font-weight '400' and text-decoration-line 'underline'.
  2. Focus the 'Contact' link with `locator.focus()` and press Enter.
    - expect: URL becomes https://the-internet.herokuapp.com/spa/contact.
    - expect: `#view-title` reads 'Contact' and `#view-text` reads 'Write to us at contact@example.com.'.
    - expect: `#page-loads` reads 'Page loaded once; views shown without a reload: 1'.
    - expect: Contact now has `aria-current="page"`, Home no longer has `aria-current`, and exactly one `h4` exists in `#content`.
    - expect: Heading 'SPA Routing' and document title 'The Internet' remain unchanged.

#### 1.9. Reloading an SPA route keeps the view but resets the counter

**File:** `e2e/spa/spa-reload-resets-counter.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/spa and click 'About'.
    - expect: URL is https://the-internet.herokuapp.com/spa/about.
    - expect: `#view-title` reads 'About' and `#page-loads` reads 'Page loaded once; views shown without a reload: 1'.
  2. Reload the page.
    - expect: URL remains https://the-internet.herokuapp.com/spa/about.
    - expect: Page title is 'The Internet' and heading 'SPA Routing' is visible.
    - expect: `#view-title` reads 'About' and `#view-text` reads 'This view was drawn by JavaScript.' (server renders the route directly).
    - expect: `#page-loads` reads 'Page loaded once; views shown without a reload: 0'.
    - expect: About still has `aria-current="page"`.
