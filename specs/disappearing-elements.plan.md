# Disappearing Elements Test Plan

## Application Overview

Test the Disappearing Elements page at https://the-internet.herokuapp.com/disappearing_elements. The page shows a level-3 heading 'Disappearing Elements', the paragraph 'This example demonstrates when elements on a page change by disappearing/reappearing on each page load.', a horizontal rule and an unordered list of navigation links rendered server-side (there is no client-side script that hides or shows elements). On every page load the server randomly decides whether to include a fifth 'Gallery' link: the four core links 'Home' (href '/'), 'About' (href '/about/'), 'Contact Us' (href '/contact-us/') and 'Portfolio' (href '/portfolio/') are ALWAYS present, in that order, and 'Gallery' (href '/gallery/') appears after them on roughly half of all responses (observed 45 of 100 requests; each load is an independent coin flip with no caching headers, no ETag and no Cache-Control, so reload and navigation always re-request and re-randomize). The list therefore always contains exactly 4 or 5 items with no duplicates. The four placeholder targets /about/, /contact-us/, /portfolio/ and /gallery/ are not implemented in this deployment and respond with HTTP 404 and a minimal body '<h1>Not Found</h1>'; the Home link ('/') loads the examples index normally. The page also has a 'Skip to content' link (#content), a home link '/', and footer links to Elemental Selenium and Sauce Labs. Playwright notes: because the Gallery link is nondeterministic, tests must not assert its presence or absence after a single load; instead loop page.reload() (or goto) up to a bounded number of attempts (e.g. 40) waiting for the desired state - the chance of missing a 50% state in 40 independent loads is negligible (< 1e-12) - or assert only the invariant core links. The list is part of the initial HTML response so no waits beyond the default load state are needed; use getByRole('link', { name: ... }) and locator('main ul li a') for counts. Each scenario assumes a fresh page load and is independent.

## Test Scenarios

### 1. Disappearing Elements

**Seed:** `e2e/seed.spec.ts`

#### 1.1. Initial page state

**File:** `e2e/disappearing-elements/disappearing-elements.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/disappearing_elements (baseURL + /disappearing_elements).
    - expect: Page title is 'The Internet'.
    - expect: Heading level 3 'Disappearing Elements' is visible.
    - expect: Paragraph 'This example demonstrates when elements on a page change by disappearing/reappearing on each page load.' is visible.
    - expect: The navigation list is visible and contains the four links 'Home', 'About', 'Contact Us' and 'Portfolio'.
    - expect: A 'Gallery' link is either visible or absent (it depends on the load); no other links appear in the list.
  2. Inspect the header and footer links.
    - expect: 'Skip to content' link targets '#content'.
    - expect: Home link 'The Internet: home' points to '/'.
    - expect: Footer links 'Elemental Selenium' and 'Sauce Labs' are visible.

#### 1.2. Navigation links have correct hrefs and order

**File:** `e2e/disappearing-elements/disappearing-elements.spec.ts`

**Steps:**
  1. Navigate to /disappearing_elements and collect the text and href of every link inside the main navigation list.
    - expect: The list has 4 or 5 links.
    - expect: The first four links are, in order: 'Home' -> '/', 'About' -> '/about/', 'Contact Us' -> '/contact-us/', 'Portfolio' -> '/portfolio/'.
    - expect: If a fifth link is present it is 'Gallery' -> '/gallery/'.
    - expect: No link has an empty href and no href is duplicated.
  2. Assert link visibility.
    - expect: 'Home', 'About', 'Contact Us' and 'Portfolio' are all visible and enabled.
    - expect: If 'Gallery' is present it is visible and enabled.

#### 1.3. Gallery link appears and disappears across reloads

**File:** `e2e/disappearing-elements/disappearing-elements.spec.ts`

**Steps:**
  1. Navigate to /disappearing_elements and record whether the 'Gallery' link is present.
    - expect: The page heading 'Disappearing Elements' is visible.
    - expect: The four core links are visible; 'Gallery' is either present or absent.
  2. Reload the page repeatedly (up to 40 reloads) until both states have been observed: at least one load with the 'Gallery' link visible AND at least one load without it.
    - expect: Both states are observed within the bound (each load independently includes Gallery with ~50% probability, so failure is practically impossible).
    - expect: On every load the four core links 'Home', 'About', 'Contact Us' and 'Portfolio' remain visible.
    - expect: The link count on each load is 4 (Gallery absent) or 5 (Gallery present) and never drops below 4.

#### 1.4. Repeated reloads never drop core links or duplicate items

**File:** `e2e/disappearing-elements/disappearing-elements.spec.ts`

**Steps:**
  1. Navigate to /disappearing_elements.
    - expect: Heading 'Disappearing Elements' is visible and the four core links are present.
  2. Reload the page 10 times, inspecting the navigation list after each reload.
    - expect: After every reload the four core links 'Home', 'About', 'Contact Us' and 'Portfolio' are visible with their correct hrefs.
    - expect: After every reload the list contains either 4 links (no Gallery) or 5 links (Gallery last).
    - expect: No duplicate links appear and link texts are unique on every load.

#### 1.5. Gallery link is clickable when present and navigates to its target

**File:** `e2e/disappearing-elements/disappearing-elements.spec.ts`

**Steps:**
  1. Navigate to /disappearing_elements and reload (up to 40 times) until the 'Gallery' link is visible.
    - expect: The 'Gallery' link is visible with href '/gallery/'.
    - expect: The four core links are visible alongside it.
  2. Click the 'Gallery' link and wait for the navigation.
    - expect: The URL becomes https://the-internet.herokuapp.com/gallery/.
    - expect: The response status for the document is 404 and a heading 'Not Found' is displayed (the placeholder page is not implemented in this deployment; the link itself navigates correctly).

#### 1.6. Home link navigates to the examples index

**File:** `e2e/disappearing-elements/disappearing-elements.spec.ts`

**Steps:**
  1. Navigate to /disappearing_elements.
    - expect: The 'Home' link with href '/' is visible in the navigation list.
  2. Click the 'Home' link in the navigation list and wait for navigation.
    - expect: The URL becomes https://the-internet.herokuapp.com/ (the app home page), which loads with HTTP 200.
    - expect: A list of available examples is visible (e.g. a link for 'Disappearing Elements' pointing to /disappearing_elements).
  3. Use the browser Back button.
    - expect: The browser returns to /disappearing_elements with heading 'Disappearing Elements' visible and the four core links present.

#### 1.7. Placeholder links About, Contact Us and Portfolio return 404 (negative)

**File:** `e2e/disappearing-elements/disappearing-elements.spec.ts`

**Steps:**
  1. Navigate to /disappearing_elements.
    - expect: Links 'About', 'Contact Us' and 'Portfolio' are visible.
  2. Check each of the targets /about/, /contact-us/ and /portfolio/ by navigating to them (or clicking the links one at a time and going back).
    - expect: Each target responds with HTTP status 404.
    - expect: Each resulting page shows the heading 'Not Found' (the original example page is not shown).
  3. Go back to /disappearing_elements after the last 404 page.
    - expect: The page loads again with heading 'Disappearing Elements' and the core navigation links visible.

#### 1.8. No extra or duplicate navigation items are ever rendered

**File:** `e2e/disappearing-elements/disappearing-elements.spec.ts`

**Steps:**
  1. Navigate to /disappearing_elements and collect all link texts inside the example's navigation list.
    - expect: Every item belongs to the allowed set {'Home', 'About', 'Contact Us', 'Portfolio', 'Gallery'}.
    - expect: The set contains all four core links; 'Gallery' may or may not be present.
  2. Reload the page 5 times and re-collect the navigation links each time.
    - expect: On every load no text outside the allowed set appears in the navigation list.
    - expect: On every load there are no duplicates among the link texts.
    - expect: On every load the core links remain visible and the heading 'Disappearing Elements' is shown.
