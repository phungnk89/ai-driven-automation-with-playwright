# Floating Menu Test Plan

## Application Overview

Test the Floating Menu page at https://the-internet.herokuapp.com/floating_menu. Page title is 'The Internet'. The main .example block contains h3 'Floating Menu', then <div id='menu' style='top: 0px;'> with <ul> of four <li><a> items: Home -> #home, News -> #news, Contact -> #contact, About -> #about. None of those four target ids exist anywhere on the page (only ids are flash-messages, content, menu and page-footer), so menu link clicks only change the URL hash and do not scroll to a section. The page body contains a long .row with a .scroll column holding 10 lorem paragraphs (document scrollHeight ~5405 px at 1280x720; max scrollY ~4685). Menu CSS: #menu { z-index: 100; position: absolute; left: 30%; }, #menu ul { list-style:none; margin:0; padding:0; }, #menu li { float:left; padding:5px; }, #menu li a { z-index:100; background:#fff; display:block; height:2em; line-height:2em; width:6em; border:1px solid #ddd; color:#0d2474; text-decoration:none; text-align:center; }. At 1280x720 desktop before scrolling the menu box is ~424x42 px with x≈440, top≈99 px (below the heading), style top='0px'; each link is ~96x32 px. Inline script runs $('#menu').stickyfloat({ duration: 1 }); using /js/vendor/stickyfloat.js. Stickyfloat computes startOffset/offsetY from the menu's parent (.example, padding 0, offsetTop 37) and on scroll (requestAnimationFrame handler on window scroll) sets an inline top on #menu so the menu stays pinned near the viewport top. Live measurements at 1280x720: after any scroll (200, 500, 1000, 2000, 3000, 4000, or max bottom 4685) the menu's bounding rect top is a constant 70 px from the viewport top (style top ≈ scrollY - 29.4 px, e.g. 170.6px at scrollY 200, 4655.6px at scrollY 4685) and x stays 440; lockBottom never triggers in the available scroll range because the parent bottom stays below the menu. Scrolling back to 0 resets style top to '0px' and the menu rect returns to top≈99 px. At 800x600 viewport after resize the menu repositions horizontally to x≈240 (left 30%), remains 424x42, stays pinned at y≈70 when scrolled (e.g. scrollY 2500) and stays fully in the viewport with no horizontal overflow. At a narrow 375x667 viewport the absolute shrink-to-fit menu becomes ~261x84 px (2 rows of 2 links, x≈113, y≈99 initial and y≈71 after scrolling to ~1498); all four links stay fully visible (right edge ~320 < 375) with scrollWidth equal to 375 (no horizontal overflow). Clicking a menu link while scrolled (e.g. scrollY 1225, click News then Contact then About) changes location.hash to #news/#contact/#about and keeps scrollY at 1225 and the menu at y≈70; there is no page reload or scroll jump. Keyboard activation works the same: focusing #menu a[href='#about'] and pressing Enter sets hash #about and preserves scroll position. Header/footer include 'Skip to content' (#content - the only existing in-page target), home link '/', GitHub source link, and footer 'Elemental Selenium' and 'Sauce Labs'. Playwright notes: after page.evaluate(() => window.scrollTo(0, y)) wait a couple of animation frames or use expect.poll on the menu's boundingBox/inline style top because stickyfloat repositions in requestAnimationFrame; page.mouse.wheel(0, 1200) also scrolls (ended at scrollY≈1225 in live test); prefer expect(locator).toBeInViewport() plus boundingBox() checks rather than hardcoding scroll offsets. Each scenario starts from a fresh navigation at the default 1280x720 viewport unless the scenario explicitly changes viewport size; scenarios are independent and can run in any order.

## Test Scenarios

### 1. Floating menu behavior

**Seed:** `e2e/seed.spec.ts`

#### 1.1. Initial page layout and menu structure

**File:** `e2e/floating-menu/initial-state.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/floating_menu.
    - expect: Page title is 'The Internet' and heading 'Floating Menu' is visible.
    - expect: Paragraph content (10 long lorem paragraphs) is present below the heading.
    - expect: Header home link, skip link and footer links 'Elemental Selenium' and 'Sauce Labs' are visible.
  2. Inspect #menu and its links.
    - expect: #menu is visible and contains exactly four links in order: Home (#home), News (#news), Contact (#contact), About (#about).
    - expect: Computed style of #menu shows position absolute, left 30%, z-index 100.
    - expect: Each link is visible with white background, ~96x32 px size and all four links are fully inside the viewport.
    - expect: At 1280x720 the #menu box top is about 99 px and its inline style top is '0px'.
    - expect: No elements with ids home, news, contact or about exist in the document.

#### 1.2. Menu stays pinned near viewport top while scrolling down

**File:** `e2e/floating-menu/sticky-on-scroll.spec.ts`

**Steps:**
  1. Navigate to /floating_menu and record the menu bounding box at scrollY 0.
    - expect: #menu is in viewport with top about 99 px at 1280x720.
  2. Scroll to y=500 (window.scrollTo(0, 500)) and wait for stickyfloat to reposition.
    - expect: window.scrollY is 500.
    - expect: #menu remains visible (toBeInViewport) and each link remains fully visible.
    - expect: Menu bounding box top is now about 70 px from the viewport top (not 99-500).
    - expect: #menu inline style top is about 470.6 px (scrollY - ~29.4).
  3. Scroll to y=2000 and then y=4000, waiting briefly after each.
    - expect: Menu top stays about 70 px from the viewport top at both positions.
    - expect: Menu x position stays about 440 px and heading 'Floating Menu' is scrolled out of view.
    - expect: All four menu links remain clickable and visible.

#### 1.3. Menu stays visible at maximum scroll and restores at top

**File:** `e2e/floating-menu/scroll-boundaries.spec.ts`

**Steps:**
  1. Navigate to /floating_menu and scroll to the very bottom (window.scrollTo(0, document.documentElement.scrollHeight)).
    - expect: window.scrollY equals the maximum scroll offset (scrollHeight - innerHeight, about 4685 at 1280x720).
    - expect: #menu remains fully in the viewport with top about 70 px and inline style top about 4655.6 px.
    - expect: All four links are still visible and the footer 'Elemental Selenium' and 'Sauce Labs' links are in the document.
  2. Scroll back to y=0 and wait for repositioning.
    - expect: window.scrollY is 0.
    - expect: #menu inline style top resets to '0px' and its bounding box top returns to about 99 px.
    - expect: Menu heading 'Floating Menu' is visible again.

#### 1.4. Real mouse wheel scrolling keeps the menu floating

**File:** `e2e/floating-menu/mouse-wheel-scroll.spec.ts`

**Steps:**
  1. Navigate to /floating_menu and move the mouse over the page content, then call page.mouse.wheel(0, 1200).
    - expect: window.scrollY becomes greater than 1000.
    - expect: #menu remains visible and its top is about 70 px from the viewport top.
    - expect: All four menu links are still visible within the viewport.
  2. Wheel back up (page.mouse.wheel(0, -1500)) and wait for scroll to settle.
    - expect: window.scrollY returns to 0.
    - expect: Menu top returns to about 99 px and inline style top is '0px'.

#### 1.5. Menu link clicks update the hash without scrolling the page

**File:** `e2e/floating-menu/link-clicks-hash.spec.ts`

**Steps:**
  1. Navigate to /floating_menu, scroll to y=1200, wait for the menu to stick, then click 'News' in #menu.
    - expect: location.hash becomes '#news'.
    - expect: window.scrollY stays at about 1200 (no scroll jump because #news does not exist).
    - expect: Menu remains visible with top about 70 px and no page reload occurs.
  2. Click 'Contact', then 'About', then 'Home' in #menu.
    - expect: location.hash becomes '#contact', then '#about', then '#home' respectively.
    - expect: After each click window.scrollY stays about 1200 and the menu stays visible at top about 70 px.
    - expect: Each link remains fully visible and clickable.

#### 1.6. Direct hash URL and keyboard activation

**File:** `e2e/floating-menu/hash-and-keyboard.spec.ts`

**Steps:**
  1. Navigate directly to https://the-internet.herokuapp.com/floating_menu#about.
    - expect: location.hash is '#about' and window.scrollY is 0.
    - expect: Heading 'Floating Menu' is visible and #menu is at its initial position (top about 99 px).
  2. Scroll to y=1200, focus the About link (#menu a[href='#about']) and press Enter.
    - expect: location.hash becomes '#about'.
    - expect: window.scrollY remains about 1200 and the menu stays pinned at top about 70 px.
    - expect: Focus was accepted by the link and activation worked from the keyboard.

#### 1.7. Resizing the desktop viewport keeps the menu usable

**File:** `e2e/floating-menu/resize-reposition.spec.ts`

**Steps:**
  1. Navigate to /floating_menu at 1280x720, scroll to y=1225 and verify the menu is pinned.
    - expect: #menu is visible at top about 70 px with x about 440.
  2. Resize the viewport to 800x600 (page.setViewportSize) and wait for stickyfloat resize handling.
    - expect: #menu remains visible and all four links are fully inside the viewport.
    - expect: Menu x repositions to about 240 px (left 30% of 800) and its top stays about 70 px.
    - expect: document.documentElement.scrollWidth equals 800 (no horizontal overflow).
  3. Scroll to y=2500 and then back to y=0.
    - expect: At y=2500 the menu is still pinned at top about 70 px and x about 240 px.
    - expect: At y=0 the menu returns to its natural top position (about 99 px) and remains fully visible.

#### 1.8. Narrow 375x667 viewport wraps the menu without horizontal overflow

**File:** `e2e/floating-menu/narrow-viewport.spec.ts`

**Steps:**
  1. Set viewport to 375x667, navigate to /floating_menu and inspect #menu.
    - expect: #menu renders as a ~261x84 px box near x≈113, y≈99 with the four links wrapping into two rows of two.
    - expect: All four links (Home, News, Contact, About) are fully inside the 375 px viewport.
    - expect: document.documentElement.scrollWidth is 375 (no horizontal overflow).
  2. Scroll to y=1500, wait for repositioning, and click 'Contact'.
    - expect: After scrolling the menu stays visible with top about 71 px and all links still inside the viewport.
    - expect: Clicking Contact sets location.hash to '#contact' while window.scrollY stays about 1498 and the menu stays visible.
