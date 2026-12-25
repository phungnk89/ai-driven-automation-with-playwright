# Subdirectories Test Plan

## Application Overview

Test the Subdirectories section at https://the-internet.herokuapp.com/subdirectories (slug: `subdirectories`). The section has three working pages: the root index `/subdirectories` and two child pages `/subdirectories/one` and `/subdirectories/two`. All three return HTTP 200, are titled "The Internet", and render inside `#content .example` using heading level 1 (there are no `h2`, `h3` or `h4` headings in `#content`), a "You are here:" label followed by a `<pre>` element containing the current path, and an ordered list `<ol>` of links where each link wraps its path in a `<pre>` element.

Live-verified content and DOM structure (`#content .example` direct children):
- `/subdirectories`: `h1` "Subdirectories"; paragraph "You are here:"; `<pre>` "/subdirectories" (the browser closes the `<p>` before the block-level `<pre>`, leaving an empty trailing `<p>`); `<ol>` with 2 `<li>` items: `<a href="/subdirectories/one"><pre>/subdirectories/one</pre></a>` and `<a href="/subdirectories/two"><pre>/subdirectories/two</pre></a>`. `#content pre` texts are ["/subdirectories", "/subdirectories/one", "/subdirectories/two"] and `#content ol li` texts are ["/subdirectories/one", "/subdirectories/two"]. The root page does not link to itself.
- `/subdirectories/one`: `h1` "Subdirectory One"; current path `<pre>` "/subdirectories/one"; `<ol>` with 2 links: `/subdirectories` (the section root) and `/subdirectories/two` (the sibling). `#content ol li` texts are ["/subdirectories", "/subdirectories/two"]. It does not link to itself.
- `/subdirectories/two`: `h1` "Subdirectory Two"; current path `<pre>` "/subdirectories/two"; `<ol>` with 2 links: `/subdirectories` and `/subdirectories/one`. `#content ol li` texts are ["/subdirectories", "/subdirectories/one"]. It does not link to itself.

In other words, every page in the section lists all other pages of the section (parent and sibling) as links, and shows its own path as plain `<pre>` text. Link `href` attributes are root-relative absolute paths ("/subdirectories/one", "/subdirectories", etc.).

Error handling (live-verified): paths that do not exactly match one of the three routes return HTTP 404 with a minimal platform "Not Found" page: the document title is empty, the body text is "Not Found", the page contains `h1` "Not Found", and none of the app chrome (`#content`, `.example`, footer links) is present. Observed 404s: `/subdirectories/one/` (trailing slash), `/subdirectories/two/` (trailing slash), `/subdirectories/` (trailing slash on root), `/subdirectories/one//` (double slash), `/subdirectories/three` (unknown child) and `/subdirectories/one/extra` (deeper nested path).

Site chrome and navigation: every section page has a skip link `a.skip-link[href="#content"]` ("Skip to content"), a header home link `a.home-link[href="/"]` with accessible name "The Internet: home" (no text), a footer GitHub link, and footer links "Elemental Selenium" (https://elementalselenium.com/) and "Sauce Labs" (https://saucelabs.com/), both with `target="_blank"`. The home page `/` shows headings level 2 "Welcome to the-internet" and "Available Examples" and includes a link "Subdirectories" with `href="/subdirectories"`. Browser back/forward (`page.goBack()` / `page.goForward()`) works across these multi-page routes.

Playwright notes: headings are `h1`, so use `getByRole('heading', { level: 1, name: 'Subdirectory One' })` (not level 3). Link texts come from `<pre>` content; locate section links with `page.locator('#content ol li a')` or `getByRole('link', { name: '/subdirectories/one' })`, and assert `href` attributes via `getAttribute('href')`. Current path is the first `#content pre` (direct child of `.example`, outside the `<ol>`). For direct navigation to a 404 route, `page.goto` resolves with a response whose `status()` is 404; assert on the response status and the visible "Not Found" heading/body text. Each scenario starts from a fresh page load.

## Test Scenarios

### 1. Root subdirectory page

**Seed:** `e2e/seed.spec.ts`

#### 1.1. Initial state of /subdirectories

**File:** `e2e/subdirectories/root-initial-state.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/subdirectories (baseURL + /subdirectories) and keep the main response.
    - expect: The response status is 200.
    - expect: Page title is "The Internet".
    - expect: Heading level 1 "Subdirectories" is visible.
    - expect: `#content` has no `h2`, `h3` or `h4` headings (only the `h1`).
    - expect: URL is https://the-internet.herokuapp.com/subdirectories with no query string.
  2. Inspect the "You are here" indicator and the ordered list.
    - expect: Text "You are here:" is visible inside `#content .example`.
    - expect: `#content pre` texts are exactly ["/subdirectories", "/subdirectories/one", "/subdirectories/two"].
    - expect: The first `#content pre` (current path, outside the list) has text "/subdirectories".
    - expect: `#content ol` count is 1 and `#content ol li` count is 2.
  3. Inspect site chrome.
    - expect: Skip link `a.skip-link` has `href="#content"`.
    - expect: Header home link `a.home-link` has `href="/"` and accessible name "The Internet: home".
    - expect: Footer links "Elemental Selenium" and "Sauce Labs" are visible and have `target="_blank"`.

#### 1.2. Root page links to both child directories with exact labels

**File:** `e2e/subdirectories/root-links.spec.ts`

**Steps:**
  1. Navigate to /subdirectories.
    - expect: Heading level 1 "Subdirectories" is visible.
  2. Inspect the ordered list links.
    - expect: `#content ol li a` count is 2.
    - expect: Link texts (trimmed) are ["/subdirectories/one", "/subdirectories/two"] in that order.
    - expect: `href` attributes are ["/subdirectories/one", "/subdirectories/two"].
    - expect: Resolved URLs are https://the-internet.herokuapp.com/subdirectories/one and https://the-internet.herokuapp.com/subdirectories/two.
    - expect: Each link contains a `<pre>` element with matching text ("/subdirectories/one" and "/subdirectories/two").
  3. Confirm no self link and no extra links are inside the content area.
    - expect: `#content ol li` texts (trimmed) are ["/subdirectories/one", "/subdirectories/two"].
    - expect: `#content a` count is 2 (no link to "/subdirectories" and no other links in `#content`).

### 2. Child subdirectory pages

**Seed:** `e2e/seed.spec.ts`

#### 2.1. /subdirectories/one shows its path and links to parent and sibling

**File:** `e2e/subdirectories/child-one-content.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/subdirectories/one and keep the main response.
    - expect: The response status is 200.
    - expect: Page title is "The Internet".
    - expect: URL is https://the-internet.herokuapp.com/subdirectories/one.
    - expect: Heading level 1 "Subdirectory One" is visible and is the only heading in `#content`.
  2. Inspect the "You are here" indicator.
    - expect: Text "You are here:" is visible.
    - expect: The first `#content pre` text is "/subdirectories/one".
  3. Inspect the ordered list of links.
    - expect: `#content ol li` texts (trimmed) are ["/subdirectories", "/subdirectories/two"] in that order.
    - expect: `#content ol li a` count is 2 with `href` attributes ["/subdirectories", "/subdirectories/two"].
    - expect: Link texts are "/subdirectories" and "/subdirectories/two", each wrapping a `<pre>`.
    - expect: No link to "/subdirectories/one" exists inside `#content`.

#### 2.2. /subdirectories/two shows its path and links to parent and sibling

**File:** `e2e/subdirectories/child-two-content.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/subdirectories/two and keep the main response.
    - expect: The response status is 200.
    - expect: Page title is "The Internet".
    - expect: URL is https://the-internet.herokuapp.com/subdirectories/two.
    - expect: Heading level 1 "Subdirectory Two" is visible and is the only heading in `#content`.
  2. Inspect the "You are here" indicator.
    - expect: Text "You are here:" is visible.
    - expect: The first `#content pre` text is "/subdirectories/two".
  3. Inspect the ordered list of links.
    - expect: `#content ol li` texts (trimmed) are ["/subdirectories", "/subdirectories/one"] in that order.
    - expect: `#content ol li a` count is 2 with `href` attributes ["/subdirectories", "/subdirectories/one"].
    - expect: Link texts are "/subdirectories" and "/subdirectories/one", each wrapping a `<pre>`.
    - expect: No link to "/subdirectories/two" exists inside `#content`.

#### 2.3. Navigating the full section via links

**File:** `e2e/subdirectories/navigation-via-links.spec.ts`

**Steps:**
  1. Navigate to /subdirectories.
    - expect: Heading level 1 "Subdirectories" is visible and the current path `<pre>` is "/subdirectories".
  2. Click the link with text "/subdirectories/one" and wait for navigation.
    - expect: URL becomes https://the-internet.herokuapp.com/subdirectories/one.
    - expect: Heading level 1 "Subdirectory One" is visible.
    - expect: Current path `<pre>` is "/subdirectories/one".
  3. On that page, click the link with text "/subdirectories/two".
    - expect: URL becomes https://the-internet.herokuapp.com/subdirectories/two.
    - expect: Heading level 1 "Subdirectory Two" is visible.
    - expect: Current path `<pre>` is "/subdirectories/two".
    - expect: The list links are "/subdirectories" and "/subdirectories/one".
  4. Click the link with text "/subdirectories".
    - expect: URL becomes https://the-internet.herokuapp.com/subdirectories.
    - expect: Heading level 1 "Subdirectories" is visible.
    - expect: Current path `<pre>` is "/subdirectories" and the list contains the 2 child links.
  5. Click the link with text "/subdirectories/two" from the root page.
    - expect: URL becomes https://the-internet.herokuapp.com/subdirectories/two and heading level 1 "Subdirectory Two" is visible.

### 3. Boundary and error handling

**Seed:** `e2e/seed.spec.ts`

#### 3.1. Trailing slash paths return 404 Not Found

**File:** `e2e/subdirectories/trailing-slash-404.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/subdirectories/one/ (trailing slash) and keep the response.
    - expect: The response status is 404.
    - expect: Heading level 1 "Not Found" is visible and the body text (trimmed) is "Not Found".
    - expect: Document title is empty.
    - expect: `#content` and `#page-footer` do not exist on the page (count 0).
    - expect: URL remains https://the-internet.herokuapp.com/subdirectories/one/.
  2. Navigate to https://the-internet.herokuapp.com/subdirectories/two/ and keep the response.
    - expect: The response status is 404.
    - expect: Heading level 1 "Not Found" is visible and body text is "Not Found".
    - expect: No app content (`#content` count 0) and no "Subdirectory Two" heading exists.
  3. Navigate to https://the-internet.herokuapp.com/subdirectories/ (trailing slash on the section root) and keep the response.
    - expect: The response status is 404.
    - expect: Heading level 1 "Not Found" is visible and body text is "Not Found".
    - expect: No "Subdirectories" heading is present.
  4. Navigate to https://the-internet.herokuapp.com/subdirectories/one// (double trailing slash) and keep the response.
    - expect: The response status is 404.
    - expect: Heading level 1 "Not Found" is visible and no "Subdirectory One" heading exists.

#### 3.2. Unknown child and deeper nested paths return 404 Not Found

**File:** `e2e/subdirectories/unknown-paths-404.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/subdirectories/three and keep the response.
    - expect: The response status is 404.
    - expect: Heading level 1 "Not Found" is visible and body text (trimmed) is "Not Found".
    - expect: Document title is empty.
    - expect: `#content` count is 0 and no footer links ("Elemental Selenium", "Sauce Labs") are present.
  2. Navigate to https://the-internet.herokuapp.com/subdirectories/one/extra and keep the response.
    - expect: The response status is 404.
    - expect: Heading level 1 "Not Found" is visible and body text is "Not Found".
    - expect: No "Subdirectory One" heading and no `#content` element are present.
  3. Navigate to https://the-internet.herokuapp.com/subdirectories/two/extra and keep the response.
    - expect: The response status is 404.
    - expect: Heading level 1 "Not Found" is visible and no "Subdirectory Two" heading exists.

#### 3.3. Header home link and browser history navigation within the section

**File:** `e2e/subdirectories/home-and-history-navigation.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/subdirectories/one.
    - expect: Heading level 1 "Subdirectory One" is visible.
  2. Click the header home link `a.home-link` (accessible name "The Internet: home").
    - expect: URL becomes https://the-internet.herokuapp.com/.
    - expect: Heading level 2 "Available Examples" is visible.
    - expect: A link with text "Subdirectories" and `href="/subdirectories"` is visible in the examples list.
  3. Click the "Subdirectories" link.
    - expect: URL becomes https://the-internet.herokuapp.com/subdirectories.
    - expect: Heading level 1 "Subdirectories" is visible and the current path `<pre>` is "/subdirectories".
  4. Call `page.goBack()`, then `page.goForward()`.
    - expect: After `goBack()` URL is https://the-internet.herokuapp.com/ and heading level 2 "Available Examples" is visible.
    - expect: After `goForward()` URL is https://the-internet.herokuapp.com/subdirectories and heading level 1 "Subdirectories" is visible with the 2 child links.
