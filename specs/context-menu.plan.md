# Context Menu Test Plan

## Application Overview

Test the Context Menu page at https://the-internet.herokuapp.com/context_menu. The page title is 'The Internet' and #content contains a `.example` block with heading level 3 'Context Menu' and two paragraphs: 'Context menu items are custom additions that appear in the right-click menu.' and "Right-click in the box below to see one called 'the-internet'. When you click it, it will trigger a JavaScript alert.". Below them is `<div id="hot-spot" style="border-style: dashed; border-width: 5px; width: 250px; height: 150px;" oncontextmenu="displayMessage()"> </div>` — an empty (whitespace-only) div with no children, no tabindex, no `role`, and `box-sizing: border-box`, so its bounding box is exactly 250x150 (padding box 240x140 inside the 5px dashed border) positioned around x=156, y=279 at a 1280x720 viewport. A following inline script defines `function displayMessage() { window.alert('You selected a context menu') }`. The page also has the standard chrome: link 'Skip to content' (href '#content'), link 'The Internet: home' (href '/' with aria-label 'The Internet: home'), and footer links 'Elemental Selenium' (https://elementalselenium.com/) and 'Sauce Labs' (https://saucelabs.com/), both target _blank.

Live behavior: right-clicking anywhere inside #hot-spot (its content area or its dashed border) fires the native `contextmenu` event, whose inline handler immediately calls `window.alert('You selected a context menu')`. The dialog is a JavaScript alert (type 'alert', message exactly 'You selected a context menu'); every right-click inside the box opens a fresh alert, including repeated clicks. Accepting or dismissing the alert leaves the page completely unchanged (same URL, same DOM, no reload, no navigation). Left-clicking or double-clicking inside the box does nothing, and right-clicking anywhere outside the box (heading, paragraphs, or a few pixels outside the border) does not open any alert — the browser's native context menu appears but is not exposed to the page and cannot be asserted. No alert fires automatically on page load or reload. The custom 'the-internet' item described in the instructions belongs to the original Chrome-extension demo and is not present in the page; the page itself triggers the alert directly from the oncontextmenu attribute, so no native menu item can be inspected in Chromium automation.

Playwright notes: always register `page.on('dialog', ...)` (or await `page.waitForEvent('dialog')`) before the right-click because the alert blocks the page until it is accepted or dismissed; record `dialog.type()` and `dialog.message()` first, then call accept()/dismiss() and assert the dialog event. Use `locator.click({ button: 'right' })` for the box interior and `page.mouse.click(x, y, { button: 'right' })` for exact border or outside-border coordinates. Playwright's `locator.click({ position })` is relative to the padding box (240x140 here), and positions outside the padding box fail actionability with an interception error, so border testing requires `page.mouse.click`. Because the div is not focusable (no tabindex) there is no keyboard path to the handler. Every scenario starts from a fresh page load of /context_menu.

## Test Scenarios

### 1. Page Structure and Initial State

**Seed:** `e2e/seed.spec.ts`

#### 1.1. Initial page state and instruction paragraphs

**File:** `e2e/context-menu/initial-state.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/context_menu.
    - expect: The page URL is https://the-internet.herokuapp.com/context_menu and the page title is 'The Internet'.
    - expect: Heading level 3 'Context Menu' is visible.
    - expect: The first paragraph has the exact text 'Context menu items are custom additions that appear in the right-click menu.'.
    - expect: The second paragraph has the exact text "Right-click in the box below to see one called 'the-internet'. When you click it, it will trigger a JavaScript alert.".
    - expect: The footer text 'Powered by Elemental Selenium and Sauce Labs' is visible.
  2. Inspect the header and footer links.
    - expect: Link 'Skip to content' has href '#content'.
    - expect: Link 'The Internet: home' has href '/' and aria-label 'The Internet: home'.
    - expect: Link 'Elemental Selenium' has href 'https://elementalselenium.com/' and target '_blank'.
    - expect: Link 'Sauce Labs' has href 'https://saucelabs.com/' and target '_blank'.

#### 1.2. Hot-spot box geometry, styling, and markup

**File:** `e2e/context-menu/hot-spot-markup.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/context_menu and inspect div#hot-spot.
    - expect: div#hot-spot is visible and its bounding box is 250 wide by 150 high.
    - expect: Its inline style contains border-style: dashed, border-width: 5px, width: 250px, and height: 150px; computed box-sizing is border-box.
    - expect: The element has no child elements and its text content is whitespace only.
    - expect: The element has an oncontextmenu attribute calling displayMessage() and no tabindex or role attribute.
    - expect: The box is positioned below the two instruction paragraphs.

#### 1.3. No dialog fires on load or reload and the box is not keyboard-focusable

**File:** `e2e/context-menu/no-dialog-on-load.spec.ts`

**Steps:**
  1. Register a dialog listener, navigate to https://the-internet.herokuapp.com/context_menu, then reload the page and wait for load.
    - expect: No dialog event is emitted during the initial load or during the reload.
    - expect: Heading 'Context Menu' and div#hot-spot are visible after the reload.
    - expect: div#hot-spot has no tabindex attribute and is a plain div with no interactive role.

### 2. Right-Click Alert Behavior

**Seed:** `e2e/seed.spec.ts`

#### 2.1. Right-click inside the box triggers an alert with the expected message

**File:** `e2e/context-menu/right-click-alert.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/context_menu and wait for the page to be ready, with a dialog listener attached.
    - expect: div#hot-spot is visible and no dialog has appeared yet.
  2. Right-click in the center of div#hot-spot (`locator('#hot-spot').click({ button: 'right' })`) and inspect the dialog before accepting it.
    - expect: A dialog event is emitted.
    - expect: The dialog type is 'alert' and its message is exactly 'You selected a context menu'.
    - expect: After accepting the dialog, the page URL is still https://the-internet.herokuapp.com/context_menu and heading 'Context Menu' remains visible.

#### 2.2. Accepting or dismissing the alert leaves the page unchanged and alerts repeat

**File:** `e2e/context-menu/repeated-right-clicks.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/context_menu, set a JavaScript marker `window.__ctxMarker = 'kept'`, and attach a dialog handler that accepts every dialog.
    - expect: div#hot-spot is visible and `window.__ctxMarker` equals 'kept'.
  2. Right-click inside div#hot-spot twice in a row.
    - expect: Two dialog events are emitted, each with type 'alert' and message 'You selected a context menu'.
    - expect: After both are accepted, `window.__ctxMarker` is still 'kept' (the page was not reloaded) and the URL is unchanged.
  3. Right-click inside div#hot-spot a third time and dismiss the dialog instead of accepting it.
    - expect: A third dialog event is emitted with the same type and message.
    - expect: After dismissal, heading 'Context Menu' is visible, the URL is unchanged, and `window.__ctxMarker` is still 'kept'.

#### 2.3. Right-clicking any point inside the box, including its dashed border, triggers the alert

**File:** `e2e/context-menu/inside-box-points.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/context_menu, attach a dialog handler that records and accepts dialogs, and read the bounding box of div#hot-spot.
    - expect: div#hot-spot has a bounding box of width 250 and height 150.
    - expect: No dialog has appeared yet.
  2. Right-click via page.mouse.click at the border top-left (box.x + 1, box.y + 1), the border bottom-right (box.x + 249, box.y + 149), the padding-box top-left (box.x + 6, box.y + 6), and the box center.
    - expect: Each of the four right-clicks emits one dialog with type 'alert' and message 'You selected a context menu' (four dialogs total).
    - expect: Right-click on the dashed border itself (1px inside the outer edge) triggers the alert just like the interior.
  3. Right-click using locator position { x: 10, y: 10 } inside div#hot-spot.
    - expect: One more dialog is emitted with message 'You selected a context menu' (five total), completing without an actionability timeout.

#### 2.4. Right-clicking outside the box does not trigger an alert

**File:** `e2e/context-menu/right-click-outside.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/context_menu, attach a dialog listener, and read the bounding box of div#hot-spot.
    - expect: div#hot-spot is visible and the listener has recorded no dialogs.
  2. Right-click the heading 'Context Menu', the first instruction paragraph, and with page.mouse.click at points just outside the box: (box.x - 2, box.y + 50) and (box.x + 50, box.y + box.height + 2).
    - expect: No dialog event is emitted for any of these clicks.
    - expect: The page URL remains https://the-internet.herokuapp.com/context_menu and heading 'Context Menu' remains visible.

#### 2.5. Left-click and double-click inside the box do not trigger an alert

**File:** `e2e/context-menu/left-and-double-click.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/context_menu, attach a dialog listener, then left-click the center of div#hot-spot.
    - expect: No dialog event is emitted.
    - expect: The page URL remains https://the-internet.herokuapp.com/context_menu.
  2. Double-click the center of div#hot-spot.
    - expect: No dialog event is emitted and the page URL is unchanged.
    - expect: heading 'Context Menu' and div#hot-spot remain visible.

### 3. Navigation and Page Chrome

**Seed:** `e2e/seed.spec.ts`

#### 3.1. Header navigation works and returning to the page preserves the alert behavior

**File:** `e2e/context-menu/navigation.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/context_menu and click the 'Skip to content' link.
    - expect: The page URL becomes https://the-internet.herokuapp.com/context_menu#content.
    - expect: Heading 'Context Menu' remains visible and no dialog appears.
  2. Click the 'The Internet: home' link.
    - expect: The page URL is https://the-internet.herokuapp.com/ and heading level 1 'Welcome to the-internet' is visible.
  3. Go back in history (page.goBack()) to /context_menu, attach a dialog handler, and right-click the center of div#hot-spot.
    - expect: The page URL is https://the-internet.herokuapp.com/context_menu and heading 'Context Menu' is visible.
    - expect: The right-click emits an alert dialog with message 'You selected a context menu'.
