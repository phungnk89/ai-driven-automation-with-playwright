# Responsive Layout Test Plan

## Application Overview

Test the Responsive Layout page at https://the-internet.herokuapp.com/responsive. The document title is 'The Internet' and the heading is h3 'Responsive Layout'. The page contains an inline `<style>` block with a single media query `@media (max-width: 640px)` (the breakpoint is inclusive at 640px; 641px is desktop). Above 640px: `#menu-toggle` is `display: none`, `#site-nav` is `display: block`, `#cards` uses a three-column grid (`repeat(3, 1fr)`), and `#layout-name::after` has content "desktop". At widths of 640px and below: `#menu-toggle` is `display: block`, `#site-nav` is `display: none` (becoming `display: block` only when it has class `open`), the nav list stacks in a column, `#cards` becomes a single column (`1fr`), and `#layout-name::after` has content "mobile". Observed boundary checks at 640px gave toggle block/nav none/single column/"mobile" and at 641px gave toggle none/nav block/three columns/"desktop"; at 320, 375, 480, 600, 640, 641, 768, 1024, and 1280px the document scroll width equaled the viewport width (no horizontal overflow). The header `#site-header` contains `.brand` text 'Example Shop', button `#menu-toggle` (type button, text '☰ Menu', aria-label 'Menu', aria-controls 'site-nav', initial aria-expanded 'false'), and nav `#site-nav` (aria-label 'Example shop') with four links: Home (`#home`), Products (`#products`), Pricing (`#pricing`), Contact (`#contact`). The layout indicator is `<span id="layout-name"></span>` whose text content is empty; "desktop"/"mobile" exists only in the CSS `::after` pseudo-element, so assert it with `locator.evaluate(el => getComputedStyle(el, '::after').content)` (returns '"desktop"' or '"mobile"'), not `toHaveText`. Paragraph `#nav-result` initially reads 'No menu item clicked'. Clicking any nav link calls `preventDefault()` and sets `#nav-result` to 'You clicked <link text>' (Home, Products, Pricing, Contact), removes the `open` class from `#site-nav`, and sets `#menu-toggle` aria-expanded to 'false'; the URL stays https://the-internet.herokuapp.com/responsive with no hash appended. On mobile, clicking `#menu-toggle` toggles `#site-nav.open` and aria-expanded between 'false' and 'true'; keyboard Enter on the focused toggle opens the menu as well. On desktop the toggle is hidden while the nav is visible and clickable directly. Observed edge behavior: if the menu is opened at 375px and the viewport is resized to 1280px, the toggle becomes hidden and the nav is visible but retains class `open` and aria-expanded 'true'; resizing back to 375px leaves the menu open. Reloading resets `#nav-result` to 'No menu item clicked', resets the menu to closed (aria-expanded 'false', nav hidden at mobile), and re-evaluates layout for the current viewport. The three cards are `#card-1` (heading 'Fast', text 'Pages load quickly.'), `#card-2` (heading 'Simple', text 'Nothing to set up.'), and `#card-3` (heading 'Cheap', text 'Free to try.'). On desktop all three cards share the same top y and sit left-to-right; on mobile they stack vertically in source order (top y values 496/626/756 at 320px and 445/575/705 at 600px). Playwright notes: set widths with `page.setViewportSize({ width, height })` and let layout settle before measuring; use `toBeVisible()`/`toBeHidden()` for toggle and nav, `getAttribute('aria-expanded')` for toggle state, `getComputedStyle(el).gridTemplateColumns` or card bounding boxes for column checks, and pseudo-element evaluation for `#layout-name`. Each scenario starts from a fresh page load.

## Test Scenarios

### 1. Responsive Layout

**Seed:** `e2e/seed.spec.ts`

#### 1.1. Desktop layout at 1280px

**File:** `e2e/responsive/responsive-desktop-initial.spec.ts`

**Steps:**
  1. Set viewport to 1280x800, then navigate to https://the-internet.herokuapp.com/responsive.
    - expect: Page title is 'The Internet'.
    - expect: Heading 'Responsive Layout' is visible.
    - expect: Brand text 'Example Shop' is visible.
  2. Check header controls and layout indicator.
    - expect: `#menu-toggle` is hidden.
    - expect: `#site-nav` is visible and contains links Home, Products, Pricing, Contact with hrefs `#home`, `#products`, `#pricing`, `#contact`.
    - expect: Computed `::after` content of `#layout-name` is '"desktop"'.
  3. Check the cards and initial result text.
    - expect: `#nav-result` reads 'No menu item clicked'.
    - expect: `#cards` uses a three-column grid and shows cards Fast/'Pages load quickly.', Simple/'Nothing to set up.', Cheap/'Free to try.'.
    - expect: The three cards have the same top coordinate and are ordered left to right.
    - expect: `document.documentElement.scrollWidth` is less than or equal to `window.innerWidth` (no horizontal overflow).

#### 1.2. Mobile layout at 375px

**File:** `e2e/responsive/responsive-mobile-initial.spec.ts`

**Steps:**
  1. Set viewport to 375x800, then navigate to https://the-internet.herokuapp.com/responsive.
    - expect: Heading 'Responsive Layout' is visible.
    - expect: Computed `::after` content of `#layout-name` is '"mobile"'.
  2. Check mobile navigation controls.
    - expect: `#menu-toggle` is visible with text '☰ Menu', aria-label 'Menu', aria-controls 'site-nav', and aria-expanded 'false'.
    - expect: `#site-nav` is hidden and does not have class `open`.
    - expect: The nav links Home, Products, Pricing, Contact exist in the DOM but are not visible.
  3. Check stacked cards and overflow.
    - expect: `#cards` computes to a single-column grid.
    - expect: The three cards appear in source order with increasing top coordinates (stacked vertically).
    - expect: `document.documentElement.scrollWidth` is less than or equal to `window.innerWidth`.
    - expect: `#nav-result` reads 'No menu item clicked'.

#### 1.3. Breakpoint boundary at 640px and 641px

**File:** `e2e/responsive/responsive-breakpoint-boundary.spec.ts`

**Steps:**
  1. Set viewport to 640x800 and navigate to https://the-internet.herokuapp.com/responsive.
    - expect: `#menu-toggle` is visible (computed display 'block').
    - expect: `#site-nav` is hidden (computed display 'none').
    - expect: Computed `::after` content of `#layout-name` is '"mobile"'.
    - expect: `#cards` has a single column (gridTemplateColumns resolves to one track) and the three cards have different top coordinates.
  2. Resize the viewport to 641x800 and wait for layout.
    - expect: `#menu-toggle` becomes hidden (computed display 'none').
    - expect: `#site-nav` becomes visible (computed display 'block').
    - expect: Computed `::after` content of `#layout-name` becomes '"desktop"'.
    - expect: `#cards` resolves to three columns and all three cards share the same top coordinate.
  3. Resize back to 640x800.
    - expect: The layout returns to mobile: toggle visible, nav hidden, layout pseudo-content '"mobile"', single-column cards.

#### 1.4. Mobile menu toggle opens and closes the navigation

**File:** `e2e/responsive/responsive-mobile-menu-toggle.spec.ts`

**Steps:**
  1. Set viewport to 375x800, navigate to https://the-internet.herokuapp.com/responsive, and verify initial state.
    - expect: `#menu-toggle` is visible with aria-expanded 'false'; `#site-nav` is hidden with no `open` class.
  2. Click `#menu-toggle`.
    - expect: `#site-nav` becomes visible and has class `open`.
    - expect: `#menu-toggle` aria-expanded becomes 'true'.
    - expect: The four nav links become visible.
  3. Click `#menu-toggle` again.
    - expect: `#site-nav` becomes hidden and loses class `open`.
    - expect: `#menu-toggle` aria-expanded becomes 'false'.
  4. Repeat open and close once more to confirm toggling remains stable.
    - expect: Each click alternates visibility of `#site-nav` and aria-expanded of `#menu-toggle`.
  5. Focus `#menu-toggle` and press Enter on the keyboard.
    - expect: `#site-nav` opens (visible, class `open`, aria-expanded 'true').

#### 1.5. Mobile nav link click updates result and closes the menu

**File:** `e2e/responsive/responsive-mobile-nav-click.spec.ts`

**Steps:**
  1. Set viewport to 375x800, navigate to https://the-internet.herokuapp.com/responsive, and click `#menu-toggle`.
    - expect: `#site-nav` is visible with class `open` and aria-expanded 'true'.
    - expect: `#nav-result` reads 'No menu item clicked'.
  2. Click the 'Products' link.
    - expect: `#nav-result` reads 'You clicked Products'.
    - expect: URL remains https://the-internet.herokuapp.com/responsive (no hash appended).
    - expect: `#site-nav` becomes hidden and loses class `open`.
    - expect: `#menu-toggle` aria-expanded becomes 'false'.
  3. Open the menu again and click each remaining link in turn: Home, Pricing, Contact.
    - expect: After each click `#nav-result` reads 'You clicked Home', 'You clicked Pricing', and 'You clicked Contact' respectively.
    - expect: After each click the URL stays https://the-internet.herokuapp.com/responsive and the menu closes (aria-expanded 'false', nav hidden).

#### 1.6. Desktop nav links update result without navigation

**File:** `e2e/responsive/responsive-desktop-nav-click.spec.ts`

**Steps:**
  1. Set viewport to 1280x800 and navigate to https://the-internet.herokuapp.com/responsive.
    - expect: `#menu-toggle` is hidden and `#site-nav` is visible.
    - expect: `#nav-result` reads 'No menu item clicked'.
  2. Click each nav link in turn: Home, Products, Pricing, Contact.
    - expect: After Home click, `#nav-result` reads 'You clicked Home'.
    - expect: After Products click, `#nav-result` reads 'You clicked Products'.
    - expect: After Pricing click, `#nav-result` reads 'You clicked Pricing'.
    - expect: After Contact click, `#nav-result` reads 'You clicked Contact'.
  3. Verify navigation side effects after the clicks.
    - expect: URL remains https://the-internet.herokuapp.com/responsive with no hash fragment.
    - expect: `#site-nav` remains visible throughout.

#### 1.7. Across multiple viewport widths, layout switches only at 640px

**File:** `e2e/responsive/responsive-widths-matrix.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/responsive at 1280x800.
    - expect: Heading 'Responsive Layout' is visible.
  2. For each width in [320, 375, 480, 600, 640], resize the viewport and wait for layout.
    - expect: At every width, `#menu-toggle` is visible and `#site-nav` is hidden.
    - expect: Computed `::after` content of `#layout-name` is '"mobile"'.
    - expect: `#cards` has a single grid column and the three cards are stacked (distinct top coordinates).
    - expect: `document.documentElement.scrollWidth` is less than or equal to `window.innerWidth`.
  3. For each width in [641, 768, 1024, 1280], resize the viewport and wait for layout.
    - expect: At every width, `#menu-toggle` is hidden and `#site-nav` is visible.
    - expect: Computed `::after` content of `#layout-name` is '"desktop"'.
    - expect: `#cards` resolves to three grid columns and all three cards share the same top coordinate.
    - expect: `document.documentElement.scrollWidth` is less than or equal to `window.innerWidth`.

#### 1.8. Reload resets navigation result and menu state

**File:** `e2e/responsive/responsive-reload-reset.spec.ts`

**Steps:**
  1. Set viewport to 375x800, navigate to https://the-internet.herokuapp.com/responsive, open the menu, and click 'Pricing'.
    - expect: `#nav-result` reads 'You clicked Pricing'.
    - expect: Menu is closed: `#site-nav` hidden, `#menu-toggle` aria-expanded 'false'.
  2. Reload the page.
    - expect: `#nav-result` is reset to 'No menu item clicked'.
    - expect: `#menu-toggle` aria-expanded is 'false' and `#site-nav` is hidden without class `open`.
    - expect: Computed `::after` content of `#layout-name` is '"mobile"' and `#cards` is single-column.
  3. Resize the viewport to 1280x800 and reload the page.
    - expect: After reload at 1280px, `#nav-result` is 'No menu item clicked'.
    - expect: `#menu-toggle` is hidden, `#site-nav` is visible, and `#layout-name` pseudo-content is '"desktop"'.
    - expect: `#cards` is three-column.

#### 1.9. Resizing with the mobile menu open preserves the open state

**File:** `e2e/responsive/responsive-resize-open-menu.spec.ts`

**Steps:**
  1. Set viewport to 375x800, navigate to https://the-internet.herokuapp.com/responsive, and click `#menu-toggle`.
    - expect: `#site-nav` is visible with class `open`; `#menu-toggle` aria-expanded is 'true'.
  2. Resize the viewport to 1280x800 and wait for layout.
    - expect: `#menu-toggle` becomes hidden.
    - expect: `#site-nav` remains visible (desktop navigation) and computed `::after` content of `#layout-name` is '"desktop"'.
    - expect: `#site-nav` still has class `open` and `#menu-toggle` aria-expanded remains 'true' (no JS resize handler resets the state).
    - expect: `#cards` becomes three-column.
  3. Resize the viewport back to 375x800.
    - expect: `#menu-toggle` is visible again with aria-expanded 'true'.
    - expect: `#site-nav` is visible because it still has class `open`.
    - expect: Computed `::after` content of `#layout-name` returns to '"mobile"'.
