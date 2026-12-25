# jQuery UI Menu Test Plan

## Application Overview

Test the jQuery UI Menu page at https://the-internet.herokuapp.com/jqueryui/menu. Document title is 'The Internet' (the nested `<title>jQuery UI Menu</title>` inside `#content` does not change it), heading level 3 is 'JQueryUI - Menu', and two description paragraphs explain that jQuery UI menus need mouse/synchronization handling; the first paragraph contains the link 'JQuery UI Menus' (href `http://api.jqueryui.com/menu/`). The markup is initialized by `$('#menu').menu()` using jQuery 3.7.1 and jQuery UI 1.11.4. After initialization `ul#menu` has classes `ui-menu ui-widget ui-widget-content`, `role="menu"`, `tabindex="0"`, and inline page CSS width 150px. Initial visible top-level items are 'Disabled' (li#ui-id-1, classes `ui-state-disabled ui-menu-item`, `role="menuitem"`, `tabindex="-1"`, `aria-disabled="true"`, `aria-haspopup="true"`, href '#', box ≈144x30 at x≈158, y≈259) and 'Enabled' (li#ui-id-3, classes `ui-menu-item`, `role="menuitem"`, `tabindex="-1"`, `aria-haspopup="true"`, href '#', box ≈142x30 at x≈159, y≈294). Every parent item gets a `<span class="ui-menu-icon ui-icon ui-icon-carat-1-e">` prepended. Nested menus: 'Disabled' contains a hidden `ul` with li#ui-id-2 'Should not see this' (href '#') that is never displayed; 'Enabled' contains a hidden `ul` with li#ui-id-4 'Downloads' (href '#', itself a parent) and li#ui-id-8 'Back to JQuery UI' (href `/jqueryui`); 'Downloads' contains a hidden `ul` with li#ui-id-5 'PDF' (href `/download/jqueryui/menu/menu.pdf`), li#ui-id-6 'CSV' (href `/download/jqueryui/menu/menu.csv`) and li#ui-id-7 'Excel' (href `/download/jqueryui/menu/menu.xls`). All nested `ul.ui-menu` elements start with inline `display: none`, `aria-hidden="true"`, `aria-expanded="false"`; when opened the inline display and aria-hidden are removed and `aria-expanded` becomes 'true'. jQuery UI menu has a built-in 300 ms delay: after the pointer enters 'Enabled', its submenu is still hidden at +100 ms and becomes visible at about +330–400 ms (Downloads and Back to JQuery UI become visible); hovering 'Downloads' opens the third level (PDF, CSV, Excel) after another ~330–400 ms. Hover feedback uses widget classes rather than browser focus: hovering 'Enabled' puts `ui-state-focus` on li#ui-id-3 and sets `aria-activedescendant="ui-id-3"`; hovering 'Downloads' moves `ui-state-focus`/aria-activedescendant to ui-id-4 and leaves `ui-state-active` on 'Enabled'; hovering PDF/CSV/Excel moves `ui-state-focus` and aria-activedescendant to ui-id-5/ui-id-6/ui-id-7 and leaves `ui-state-active` on 'Enabled' and 'Downloads'. `document.activeElement` stays BODY during mouse hover. Moving the pointer off the menu closes open submenus after the same ~300 ms delay (still visible at +100 ms after leaving, hidden by ~+400 ms) and clears the focus/active classes. Each submenu opening raises a non-fatal page error `TypeError: r.getClientRects is not a function` (from jQuery UI 1.11.4 position/getWithinInfo running on jQuery 3.7.1) but the submenu still becomes visible and works; the page also has a missing `/css/styles.css` (HTTP 404 text/html, Chromium logs a MIME-type refusal to apply the stylesheet; the request is recorded as net::ERR_ABORTED). Neither issue blocks mouse operations. The 'Disabled' item is not actionable: Playwright's normal `click()` waits for it to be enabled and times out (`element is not enabled`), a force click only appends '#' to the URL (location.hash is '') and never reveals 'Should not see this'; its hidden submenu has no layout box (boundingBox null) and is not visible. Clicking 'Enabled' changes the URL to `https://the-internet.herokuapp.com/jqueryui/menu#` (location.hash ''), highlights it with `ui-state-focus`, and after the ~300 ms delay its submenu opens and stays open; clicking 'Downloads' likewise ends in `.../menu#` and keeps the third-level submenu open. The Downloads submenu overlays 'Back to JQuery UI' at 1280x720 (PDF link box ≈x166, y355, 144x30 vs Back box ≈x162, y356, 144x57), so after the third level is open Playwright hover/click on 'Back to JQuery UI' times out with `<a href="/download/jqueryui/menu/menu.pdf">PDF</a> ... intercepts pointer events`; to use 'Back to JQuery UI', open only the first submenu (hover 'Enabled' and wait for it) and hover/click Back directly without hovering 'Downloads'. Clicking Back navigates the same tab to https://the-internet.herokuapp.com/jqueryui (title 'The Internet', h3 'JQuery UI', text includes 'JQuery UI is many things, but one thing specifically that causes automation challenges is their set of Widgets' and a 'Menu' item). Clicking PDF, CSV or Excel triggers a download without navigating (URL stays /jqueryui/menu): server responses have Content-Disposition `attachment; filename="menu.pdf"` (12029 bytes, `application/pdf`, starts `%PDF-1.3`), `attachment; filename="menu.csv"` (52 bytes, `text/csv;charset=utf-8`, content `number of items,subtotal,tax,total\r\n4,4.00,0.13,4.52`) and `attachment; filename="menu.xls"` (11264 bytes, `application/vnd.ms-excel`); suggested download filenames are `menu.pdf`, `menu.csv` and `menu.xls`. Keyboard: Tab order reaches 'Skip to content', home link, GitHub source link, the 'JQuery UI Menus' paragraph link, then `UL#menu` (tabindex 0). Focusing `#menu` (by Tab or `.focus()`) makes activeElement the UL and highlights the first top-level item 'Disabled' (li#ui-id-1 gets `ui-state-focus`, `aria-activedescendant="ui-id-1"`). ArrowDown cycles the highlight Disabled (ui-id-1) → Enabled (ui-id-3) → Disabled (ui-id-1); ArrowUp moves backwards through the same top-level pair; End highlights Enabled (ui-id-3) and Home highlights Disabled (ui-id-1); the disabled item is not skipped. On highlighted 'Disabled', ArrowRight, Enter and Space do nothing (no submenu appears, URL unchanged). On highlighted 'Enabled', ArrowRight or Enter opens its submenu visually (Downloads and Back to JQuery UI become visible and the `r.getClientRects is not a function` pageerror is raised), but the highlight stays on 'Enabled' (aria-activedescendant 'ui-id-3') and the submenu items cannot be entered: the next ArrowDown closes the submenu and moves the highlight to 'Disabled' (ui-id-1). Enter on Enabled does not append '#' (URL stays /jqueryui/menu), and PDF/CSV/Excel are never reachable by keyboard on this page; mouse hover is required for submenu items. Because the anchors inside the menu also keep their link role when visible and `getByRole('menuitem')` names include nested text, prefer CSS/text locators scoped to `#menu` (e.g. `page.locator('#menu a', { hasText: /^Downloads$/ })` or `#menu > li > a` with exact text) and web-first assertions for visibility (which auto-wait the 300 ms delay). Each scenario starts from a fresh navigation to /jqueryui/menu at the default 1280x720 Desktop Chrome viewport and is independent.

## Test Scenarios

### 1. Page structure and mouse-driven submenus

**Seed:** `e2e/seed.spec.ts`

#### 1.1. Initial page state and initialized menu structure

**File:** `e2e/jqueryui-menu/initial-state.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/jqueryui/menu (baseURL + /jqueryui/menu).
    - expect: Document title is 'The Internet'.
    - expect: Heading level 3 'JQueryUI - Menu' is visible.
    - expect: The two description paragraphs are visible and the first contains link 'JQuery UI Menus' with href 'http://api.jqueryui.com/menu/'.
    - expect: Header 'Skip to content', home link and footer links 'Elemental Selenium' and 'Sauce Labs' are present.
  2. Inspect `ul#menu` after widget initialization.
    - expect: `#menu` has role 'menu', tabindex '0' and classes containing 'ui-menu'.
    - expect: Only the two top-level items 'Disabled' and 'Enabled' are visible.
    - expect: All nested submenu `ul` elements are hidden (computed display 'none', aria-hidden 'true', aria-expanded 'false').
    - expect: Every parent li has `aria-haspopup="true"` and contains a `span.ui-menu-icon` carat.
  3. Inspect disabled and nested items in the DOM.
    - expect: The first top-level li has classes `ui-state-disabled ui-menu-item` and `aria-disabled="true"`.
    - expect: Its child submenu contains the anchor 'Should not see this' (href '#'), which is in the DOM but not visible and has boundingBox null.
    - expect: The Enabled submenu contains links 'Downloads' (href '#') and 'Back to JQuery UI' (href '/jqueryui').
    - expect: The Downloads submenu contains links 'PDF' ('/download/jqueryui/menu/menu.pdf'), 'CSV' ('/download/jqueryui/menu/menu.csv') and 'Excel' ('/download/jqueryui/menu/menu.xls').
    - expect: None of 'Downloads', 'Back to JQuery UI', 'PDF', 'CSV', 'Excel' or 'Should not see this' is visible.

#### 1.2. Hovering Enabled opens the first submenu after the widget delay

**File:** `e2e/jqueryui-menu/hover-enabled-submenu.spec.ts`

**Steps:**
  1. Navigate to /jqueryui/menu.
    - expect: Only 'Disabled' and 'Enabled' are visible; 'Downloads' is hidden.
  2. Hover the top-level 'Enabled' link (`#menu > li > a` with exact text 'Enabled').
    - expect: After the ~300 ms widget delay, 'Downloads' and 'Back to JQuery UI' become visible (at +100 ms they may still be hidden; use a web-first assertion such as `expect(downloads).toBeVisible()` rather than an immediate check).
    - expect: 'PDF', 'CSV' and 'Excel' remain hidden until 'Downloads' is hovered.
    - expect: The Enabled li gains class `ui-state-focus` and `#menu` has `aria-activedescendant="ui-id-3"`.
    - expect: Document.activeElement remains BODY (hover focus is tracked via widget classes, not DOM focus).
  3. Move the pointer to a neutral point outside the menu (e.g. `page.mouse.move(900, 500)`).
    - expect: After the ~300 ms close delay, 'Downloads' and 'Back to JQuery UI' are hidden again.
    - expect: Only 'Disabled' and 'Enabled' remain visible and `ui-state-focus` is removed from the menu items.

#### 1.3. Hovering Downloads opens the third-level download submenu and highlight moves

**File:** `e2e/jqueryui-menu/hover-downloads-submenu.spec.ts`

**Steps:**
  1. Navigate to /jqueryui/menu, hover 'Enabled' and wait for 'Downloads' to become visible.
    - expect: 'Downloads' and 'Back to JQuery UI' are visible.
  2. Hover 'Downloads'.
    - expect: After the ~300 ms widget delay, 'PDF', 'CSV' and 'Excel' become visible inside the third-level menu.
    - expect: The Enabled li has class `ui-state-active`; the Downloads li has class `ui-state-focus`; `#menu` has `aria-activedescendant="ui-id-4"`.
  3. Hover 'PDF', then 'CSV', then 'Excel'.
    - expect: While hovering 'PDF': the PDF li has `ui-state-focus`, Downloads has `ui-state-active`, Enabled has `ui-state-active`, and aria-activedescendant is 'ui-id-5'.
    - expect: While hovering 'CSV': the CSV li has `ui-state-focus` and aria-activedescendant is 'ui-id-6'.
    - expect: While hovering 'Excel': the Excel li has `ui-state-focus` and aria-activedescendant is 'ui-id-7'.
    - expect: All three download links and 'Back to JQuery UI' stay visible throughout the sibling hovers, with exact hrefs '/download/jqueryui/menu/menu.pdf', '/download/jqueryui/menu/menu.csv' and '/download/jqueryui/menu/menu.xls'.

#### 1.4. Disabled item cannot be activated and its submenu is never revealed

**File:** `e2e/jqueryui-menu/disabled-item.spec.ts`

**Steps:**
  1. Navigate to /jqueryui/menu.
    - expect: The 'Disabled' link is visible and its parent li has classes containing `ui-state-disabled` and attribute `aria-disabled="true"`.
    - expect: 'Should not see this' exists in the DOM (text locator count 1) but is not visible and has no bounding box.
  2. Attempt a normal Playwright click on the 'Disabled' link with a short timeout (e.g. 1500–2000 ms).
    - expect: The click rejects/times out because Playwright considers the element not enabled (`element is not enabled`).
    - expect: URL remains https://the-internet.herokuapp.com/jqueryui/menu, no hash is appended and no submenu becomes visible.
  3. Force-click the 'Disabled' link (`click({ force: true })`).
    - expect: URL becomes https://the-internet.herokuapp.com/jqueryui/menu# (location.hash is '').
    - expect: 'Should not see this' remains hidden (computed display 'none', isVisible false).
    - expect: Only 'Disabled' and 'Enabled' remain visible; no submenu opens.

#### 1.5. Clicking parent items updates the hash and keeps submenus open

**File:** `e2e/jqueryui-menu/click-parent-items.spec.ts`

**Steps:**
  1. Navigate to /jqueryui/menu, hover 'Enabled' and wait for 'Downloads' to become visible.
    - expect: 'Downloads' and 'Back to JQuery UI' are visible and URL has no '#'.
  2. Click 'Enabled'.
    - expect: URL becomes https://the-internet.herokuapp.com/jqueryui/menu# and `location.hash` is ''.
    - expect: The Enabled li keeps `ui-state-focus` and its submenu ('Downloads', 'Back to JQuery UI') stays/become visible after the delay.
    - expect: The page does not navigate away (title remains 'The Internet', heading 'JQueryUI - Menu' remains).
  3. Hover 'Downloads', wait for 'PDF', 'CSV' and 'Excel' to become visible, then click 'Downloads'.
    - expect: URL remains `https://the-internet.herokuapp.com/jqueryui/menu#` with `location.hash` ''.
    - expect: 'PDF', 'CSV', 'Excel' and 'Back to JQuery UI' remain visible (third-level submenu stays open).
    - expect: The Downloads li keeps `ui-state-focus` and Enabled li keeps `ui-state-active`.

### 2. Link navigation, downloads and overlay behavior

**Seed:** `e2e/seed.spec.ts`

#### 2.1. Back to JQuery UI navigates to the jQuery UI page

**File:** `e2e/jqueryui-menu/back-to-jquery-ui.spec.ts`

**Steps:**
  1. Navigate to /jqueryui/menu, hover 'Enabled' and wait for 'Downloads' and 'Back to JQuery UI' to become visible.
    - expect: 'Back to JQuery UI' is visible with href '/jqueryui'.
  2. Without hovering 'Downloads', click 'Back to JQuery UI' and wait for navigation.
    - expect: URL becomes https://the-internet.herokuapp.com/jqueryui.
    - expect: Document title is 'The Internet'.
    - expect: Heading level 3 'JQuery UI' is visible.
    - expect: `#content` text contains 'JQuery UI is many things, but one thing specifically that causes automation challenges is their set of Widgets' and a 'Menu' item.

#### 2.2. PDF, CSV and Excel links download files without navigating

**File:** `e2e/jqueryui-menu/download-items.spec.ts`

**Steps:**
  1. Navigate to /jqueryui/menu, hover 'Enabled', wait for 'Downloads' visible, hover 'Downloads', wait for 'PDF', 'CSV' and 'Excel' visible.
    - expect: All three download links are visible and enabled.
  2. Start `page.waitForEvent('download')` and click the 'PDF' link.
    - expect: A download event fires with suggestedFilename 'menu.pdf'.
    - expect: Page URL remains https://the-internet.herokuapp.com/jqueryui/menu and no navigation occurs.
    - expect: The downloaded file is non-empty (observed 12029 bytes) and its first bytes are '%PDF-1.3'.
  3. Navigate to /jqueryui/menu again, open Enabled then Downloads as above, and click 'CSV' with the download listener.
    - expect: A download event fires with suggestedFilename 'menu.csv'.
    - expect: Page URL remains /jqueryui/menu.
    - expect: Reading the downloaded file as UTF-8 yields exactly 'number of items,subtotal,tax,total\r\n4,4.00,0.13,4.52' (observed 52 bytes).
  4. Navigate to /jqueryui/menu again, open Enabled then Downloads as above, and click 'Excel' with the download listener.
    - expect: A download event fires with suggestedFilename 'menu.xls'.
    - expect: Page URL remains /jqueryui/menu.
  5. (Optional API-level check) Request '/download/jqueryui/menu/menu.pdf', '/download/jqueryui/menu/menu.csv' and '/download/jqueryui/menu/menu.xls' via `page.request.get`.
    - expect: Each returns status 200 with header `content-disposition` containing `attachment; filename="menu.<ext>"`.
    - expect: Content types are 'application/pdf', 'text/csv;charset=utf-8' and 'application/vnd.ms-excel' respectively.

#### 2.3. Open Downloads submenu overlays and blocks Back to JQuery UI

**File:** `e2e/jqueryui-menu/submenu-overlays-back.spec.ts`

**Steps:**
  1. Navigate to /jqueryui/menu at 1280x720, hover 'Enabled', wait for 'Downloads' visible, hover 'Downloads', wait for 'PDF', 'CSV' and 'Excel' visible.
    - expect: 'Back to JQuery UI' is still visible and 'PDF' is visible.
    - expect: The PDF link box (about x=166, y=355, 144x30) overlaps the Back to JQuery UI box (about x=162, y=356, 144x57).
  2. Attempt `click({ timeout: 1500 })` on 'Back to JQuery UI' (catching the error).
    - expect: The click rejects/times out because the PDF link intercepts pointer events (error log mentions PDF and 'intercepts pointer events').
    - expect: Page URL stays https://the-internet.herokuapp.com/jqueryui/menu and the heading remains 'JQueryUI - Menu'.
    - expect: 'PDF', 'CSV', 'Excel' and 'Back to JQuery UI' remain visible (nothing was activated).
  3. Move the pointer to a neutral point outside the menu and wait ~500 ms; then navigate to /jqueryui/menu fresh, hover 'Enabled' only (do not hover 'Downloads') and wait for Back to JQuery UI to be visible.
    - expect: Back to JQuery UI is now unobstructed (no third-level submenu open).
    - expect: Clicking it with `waitForURL('**/jqueryui')` succeeds and navigates to https://the-internet.herokuapp.com/jqueryui.

### 3. Keyboard behavior

**Seed:** `e2e/seed.spec.ts`

#### 3.1. Keyboard focus and top-level arrow navigation include the disabled item

**File:** `e2e/jqueryui-menu/keyboard-top-level-navigation.spec.ts`

**Steps:**
  1. Navigate to /jqueryui/menu and press Tab until the active element is `ul#menu` (observed order: 'Skip to content', home link, GitHub source link, 'JQuery UI Menus' link, then `#menu`).
    - expect: document.activeElement is the `ul#menu` element.
    - expect: Immediately after focus, the Disabled li (ui-id-1) has class `ui-state-focus` and `#menu` has `aria-activedescendant="ui-id-1"`.
    - expect: The Disabled li keeps its `ui-state-disabled` class and `aria-disabled="true"`.
  2. Press ArrowDown, then ArrowDown again, then ArrowUp.
    - expect: First ArrowDown moves `ui-state-focus` to the Enabled li (ui-id-3) and sets `aria-activedescendant="ui-id-3"`.
    - expect: Second ArrowDown wraps back to the Disabled li (ui-id-1) and `aria-activedescendant="ui-id-1"` (the disabled item is not skipped).
    - expect: ArrowUp moves the highlight to the Enabled li (ui-id-3); only 'Disabled' and 'Enabled' remain visible and no submenu opens during top-level arrow navigation.
  3. Press End, then Home.
    - expect: End highlights Enabled (ui-id-3); Home highlights Disabled (ui-id-1).
  4. With Disabled highlighted (ui-id-1), press ArrowRight, then Enter, then Space.
    - expect: None of these keys opens a submenu ('Should not see this' and 'Downloads' remain hidden; only 'Disabled' and 'Enabled' visible).
    - expect: URL stays https://the-internet.herokuapp.com/jqueryui/menu (no '#' appended).
    - expect: document.activeElement remains `ul#menu` and the Disabled li keeps `ui-state-focus`.

#### 3.2. Keyboard opens the Enabled submenu visually but cannot enter it

**File:** `e2e/jqueryui-menu/keyboard-submenu-limitation.spec.ts`

**Steps:**
  1. Navigate to /jqueryui/menu, attach a `pageerror` listener, focus `#menu` and press ArrowDown.
    - expect: The Enabled li (ui-id-3) has `ui-state-focus` and `aria-activedescendant="ui-id-3"`.
  2. Press ArrowRight.
    - expect: 'Downloads' and 'Back to JQuery UI' become visible.
    - expect: A pageerror is raised whose message contains 'getClientRects is not a function' (observed TypeError from jQuery UI position code; submenu still opens).
    - expect: The highlight stays on the Enabled li (`ui-state-focus`, `aria-activedescendant="ui-id-3"`) and document.activeElement remains `ul#menu`.
    - expect: Page URL stays https://the-internet.herokuapp.com/jqueryui/menu.
  3. Press ArrowDown.
    - expect: The submenu closes ('Downloads' and 'Back to JQuery UI' are hidden again).
    - expect: The highlight moves to the Disabled li (ui-id-1, `aria-activedescendant="ui-id-1"`) — it does not enter the Downloads submenu.
  4. Reload/navigate fresh, focus `#menu`, press ArrowDown (highlight Enabled) and press Enter.
    - expect: 'Downloads' and 'Back to JQuery UI' become visible and the `r.getClientRects is not a function` pageerror is raised again.
    - expect: The highlight stays on Enabled (ui-id-3) and the URL remains https://the-internet.herokuapp.com/jqueryui/menu without '#'.
    - expect: 'PDF', 'CSV' and 'Excel' never become visible and pressing ArrowDown moves the highlight to Disabled (ui-id-1) and closes the submenu (submenu items cannot be reached or activated by keyboard on this page).
