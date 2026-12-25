# Hovers Test Plan

## Application Overview

Test the Hovers page at https://the-internet.herokuapp.com/hovers. Page title is 'The Internet', heading level 3 is 'Hovers', and the intro paragraph reads 'Hover over the image for additional information'. The .example block contains three sibling `div.figure` elements floated left (at 1280x720 each figure box is about 180x160 px at x=156, 336 and 516, y≈234; the inner `img` is 160x160). Every figure holds `<img src="/img/avatar-blank.jpg" alt="User Avatar">` and a hidden `.figcaption` containing an `h5` ('name: user1', 'name: user2', 'name: user3' respectively) and `<a href="/users/N">View profile</a>` (N = 1, 2, 3). The inline page CSS sets `.figcaption { display: none; }` and `.figure:hover .figcaption { display: block; }`, so the caption is revealed only while the pointer is anywhere inside that figure, including the 20 px right padding of the figure box and the caption area itself (hovering the image reveals it; moving the pointer down onto the caption or the View profile link keeps it open). All captions are `display: none` initially and after pointer leave; hovering one figure hides the previously hovered figure's caption, and a page reload always restores all captions to hidden. Because the links are inside a `display: none` caption before hover, `getByRole('link', { name: 'View profile' })` finds 0 links on load and exactly 1 link while that figure is hovered; programmatic `.focus()` on the hidden link or tabbing through the page does not reveal the caption. Clicking a revealed View profile link navigates in the same tab to `/users/N`, which returns HTTP 404 with a simple page whose heading level 1 is 'Not Found' (document title empty) — there is no actual user profile page for /users/1, /users/2 or /users/3. Header/footer include 'Skip to content' (#content), home link 'The Internet: home' ('/'), GitHub source image link, and footer links 'Elemental Selenium' and 'Sauce Labs'. Playwright notes: hover with `page.locator('.figure').nth(i).hover()` (or hover the `img` inside it), then use web-first assertions such as `expect(figure.locator('.figcaption')).toBeVisible()`; after moving the mouse away with `page.mouse.move(900, 500)` assert the caption is hidden; use `getByRole('link', { name: 'View profile' })` only after hover, and wait for the navigation/response when clicking it (expect status 404). Each scenario starts from a fresh page load and is independent.

## Test Scenarios

### 1. Figure hover interactions

**Seed:** `e2e/seed.spec.ts`

#### 1.1. Initial page state and figure structure

**File:** `e2e/hovers/initial-state.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/hovers (baseURL + /hovers).
    - expect: Page title is 'The Internet'.
    - expect: Heading level 3 'Hovers' is visible.
    - expect: The paragraph 'Hover over the image for additional information' is visible.
    - expect: Header 'Skip to content' (#content), home link 'The Internet: home' ('/') and footer links 'Elemental Selenium' and 'Sauce Labs' are present.
  2. Inspect the three `.figure` elements.
    - expect: Exactly three `.figure` elements are visible.
    - expect: Each figure contains an `img` with alt 'User Avatar' and src '/img/avatar-blank.jpg'.
    - expect: Each figure contains one `.figcaption` with an `h5` ('name: user1', 'name: user2', 'name: user3' in order) and one link 'View profile' with href '/users/1', '/users/2', '/users/3' respectively.
  3. Check caption visibility before any hover.
    - expect: All three `.figcaption` elements are hidden (computed display 'none').
    - expect: No 'name: userN' heading is visible.
    - expect: `getByRole('link', { name: 'View profile' })` matches 0 elements.
    - expect: Only the header/footer links ('Skip to content', home link, 'Elemental Selenium', 'Sauce Labs') are visible.

#### 1.2. Hovering a figure reveals its caption and profile link

**File:** `e2e/hovers/hover-reveals-caption.spec.ts`

**Steps:**
  1. Navigate to /hovers.
    - expect: The three figures are visible and all captions are hidden.
  2. Hover the first figure (`.figure` nth 0) or its image.
    - expect: The first figure's `.figcaption` becomes visible (computed display 'block').
    - expect: Heading level 5 'name: user1' inside the first caption is visible.
    - expect: The first figure's link 'View profile' (href '/users/1') is visible.
    - expect: `getByRole('link', { name: 'View profile' })` now matches exactly 1 visible link with text 'View profile'.
    - expect: The second and third figures' captions remain hidden.

#### 1.3. Hovering each figure reveals only the matching caption

**File:** `e2e/hovers/hover-each-figure.spec.ts`

**Steps:**
  1. Navigate to /hovers and hover `.figure` nth 0.
    - expect: Only the first caption is visible and shows 'name: user1' with link '/users/1'.
  2. Hover `.figure` nth 1.
    - expect: Only the second caption is visible and shows 'name: user2' with link '/users/2'.
    - expect: The first caption is hidden again.
    - expect: The third caption is hidden.
  3. Hover `.figure` nth 2.
    - expect: Only the third caption is visible and shows 'name: user3' with link '/users/3'.
    - expect: The first and second captions are hidden.
    - expect: Exactly one 'View profile' link is visible.

#### 1.4. Pointer inside the figure keeps the caption open and leaving hides it

**File:** `e2e/hovers/hover-boundary-leave.spec.ts`

**Steps:**
  1. Navigate to /hovers and hover the first figure.
    - expect: The first caption is visible.
  2. Move the pointer onto the caption area (e.g. center of `.figure` nth 0 `.figcaption`) and then onto its 'View profile' link.
    - expect: The first caption remains visible while the pointer is over the caption.
    - expect: The first caption remains visible while the pointer is over the 'View profile' link (the link stays hovered/clickable).
  3. Move the pointer to a neutral point outside all figures (e.g. `page.mouse.move(900, 500)`).
    - expect: All three captions are hidden again.
    - expect: `getByRole('link', { name: 'View profile' })` matches 0 elements.
  4. Move the pointer to the right-hand padding inside a figure box but outside the image (e.g. figure box x + width - 2, y + height - 2).
    - expect: That figure's caption becomes visible again (the `:hover` applies to the whole `.figure` box, not only the image).

#### 1.5. Captions are not revealed by keyboard focus and hidden links are not in the accessibility tree

**File:** `e2e/hovers/hover-keyboard-not-revealed.spec.ts`

**Steps:**
  1. Navigate to /hovers.
    - expect: All captions are hidden and no 'View profile' link is present in the accessibility tree (`getByRole('link', { name: 'View profile' })` count is 0).
  2. Press Tab repeatedly through the page's focusable elements (at least 6 times).
    - expect: No caption becomes visible at any point.
    - expect: The focused element is never a 'View profile' link.
  3. Programmatically focus the first figure's hidden 'View profile' link (`locator.focus()`).
    - expect: The first caption remains hidden (CSS `:hover` does not respond to focus).
    - expect: No caption is visible and `getByRole('link', { name: 'View profile' })` still matches 0 elements.
  4. Hover the first figure, then move the pointer away.
    - expect: After hover the 'View profile' link is exposed (count 1 while visible); after pointer leave it is hidden and count returns to 0.

### 2. Profile links and state reset

**Seed:** `e2e/seed.spec.ts`

#### 2.1. Clicking View profile navigates to the 404 Not Found page

**File:** `e2e/hovers/view-profile-navigates-404.spec.ts`

**Steps:**
  1. Navigate to /hovers.
    - expect: All captions are hidden.
  2. Hover the second figure (`.figure` nth 1).
    - expect: Caption 'name: user2' and link 'View profile' (href '/users/2') are visible.
  3. Click the visible 'View profile' link and wait for navigation.
    - expect: The navigation response status is 404.
    - expect: Page URL becomes https://the-internet.herokuapp.com/users/2.
    - expect: Heading level 1 'Not Found' is visible.
    - expect: The page body contains only the 'Not Found' message (not the Hovers content).

#### 2.2. Direct navigation to profile URLs returns 404

**File:** `e2e/hovers/profile-urls-404.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/users/1.
    - expect: Response status is 404.
    - expect: Heading level 1 'Not Found' is visible.
    - expect: Document title is empty and the page body text is 'Not Found'.
  2. Navigate to https://the-internet.herokuapp.com/users/2 and then https://the-internet.herokuapp.com/users/3.
    - expect: Each navigation returns HTTP 404.
    - expect: Each page shows heading level 1 'Not Found' and no caption/user profile content.
    - expect: Navigating back to /hovers restores the three figures with all captions hidden.

#### 2.3. Reload clears hover state

**File:** `e2e/hovers/reload-resets-hover.spec.ts`

**Steps:**
  1. Navigate to /hovers and hover the second figure.
    - expect: The second caption 'name: user2' is visible.
  2. Reload the page (`page.reload()`).
    - expect: Heading 'Hovers' and all three figures are visible.
    - expect: All three captions are hidden again.
    - expect: `getByRole('link', { name: 'View profile' })` matches 0 elements.
