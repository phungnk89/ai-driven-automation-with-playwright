# Multiple Windows Test Plan

## Application Overview

Test the Multiple Windows page at https://the-internet.herokuapp.com/windows (slug: `windows`). The page is titled "The Internet", has a level-3 heading "Opening a new window", and contains a single link "Click Here" with `href="/windows/new"` and `target="_blank"` (no `rel` attribute). Activating the link opens a separate page at https://the-internet.herokuapp.com/windows/new while the original page stays on `/windows`. The new page is titled "New Window", has a level-3 heading "New Window", contains only that heading text in its body, has no links, has `history.length === 1`, and `window.opener` is `null` in Chromium because `target="_blank"` implies noopener. A direct `GET /windows/new` returns HTTP 200 and renders the same "New Window" page.

Playwright notes (live-verified in headless Chromium unless marked API guidance): start waiting for the new page BEFORE clicking, using either `context.waitForEvent('page')` or `page.waitForEvent('popup')`, then perform the click and await the returned promise; the new page shares the same browser context. `popup.url()` is `https://the-internet.herokuapp.com/windows/new`. Each click opens a new independent page (two clicks produce three pages in the context), and `page.close()` closes only that opened page. Pressing Enter on the focused "Click Here" link also opens the new page. Do not rely on `window.opener` being non-null; Chromium returns `null`. Every scenario assumes a fresh page/context and must register the page event before the click to avoid races; tests should close every opened page/context they create.

## Test Scenarios

### 1. Opening and managing new windows

**Seed:** `e2e/seed.spec.ts`

#### 1.1. Initial page state

**File:** `e2e/windows/initial-state.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/windows.
    - expect: The document title is "The Internet".
    - expect: Heading level 3 "Opening a new window" is visible.
    - expect: Exactly one link named "Click Here" is visible.
  2. Inspect the attributes of the "Click Here" link.
    - expect: Its `href` attribute is `/windows/new`.
    - expect: Its `target` attribute is `_blank`.
    - expect: It has no `rel` attribute.
    - expect: No new page has been opened yet (one page in the context).

#### 1.2. Clicking "Click Here" opens a new window

**File:** `e2e/windows/click-opens-new-window.spec.ts`

**Steps:**
  1. Navigate to /windows and start waiting for a new page with `context.waitForEvent('page')` (or `page.waitForEvent('popup')`).
    - expect: The original page is at https://the-internet.herokuapp.com/windows with heading "Opening a new window".
  2. Click the "Click Here" link and await the new page.
    - expect: The context now has two pages.
    - expect: The new page URL is https://the-internet.herokuapp.com/windows/new.
    - expect: The original page URL remains https://the-internet.herokuapp.com/windows.
  3. Wait for the new page to finish loading and inspect it.
    - expect: The new page title is "New Window".
    - expect: Heading level 3 "New Window" is visible on the new page.
    - expect: The new page body text is exactly "New Window".
    - expect: The original page still shows its heading "Opening a new window".

#### 1.3. Opened window is standalone with no history or links

**File:** `e2e/windows/new-window-standalone.spec.ts`

**Steps:**
  1. Navigate to /windows, prepare `context.waitForEvent('page')`, click "Click Here", and await the new page.
    - expect: The new page URL is https://the-internet.herokuapp.com/windows/new.
  2. Evaluate the new page state in the browser.
    - expect: `history.length` is 1 (there is no in-window back entry).
    - expect: `window.opener` is `null`.
  3. Inspect the new page DOM.
    - expect: It contains zero `<a>` elements.
    - expect: It contains no "Click Here" link and no "Skip to content" link.
    - expect: The only visible text is "New Window".

#### 1.4. Multiple clicks open multiple independent windows

**File:** `e2e/windows/multiple-new-windows.spec.ts`

**Steps:**
  1. Navigate to /windows.
    - expect: One page is open in the context.
  2. Prepare `context.waitForEvent('page')`, click "Click Here", and await the first new page.
    - expect: The first new page URL is https://the-internet.herokuapp.com/windows/new.
    - expect: The context now has two pages.
  3. Prepare `context.waitForEvent('page')` again, click "Click Here" on the original page, and await the second new page.
    - expect: The second new page URL is https://the-internet.herokuapp.com/windows/new.
    - expect: The context now has three pages.
    - expect: The two opened pages are distinct page objects, both showing heading "New Window".
    - expect: The original page is still at /windows with heading "Opening a new window".
  4. Close only the first new page.
    - expect: The context has two pages remaining: the original page and the second new page.
    - expect: The original page still shows heading "Opening a new window" and the "Click Here" link.
    - expect: The second new page is still open and shows heading "New Window".

#### 1.5. Closing the new window leaves the original page usable and able to reopen

**File:** `e2e/windows/close-and-reopen.spec.ts`

**Steps:**
  1. Navigate to /windows, click "Click Here" while waiting for the new page, and await the new page.
    - expect: Two pages are open.
    - expect: The new page URL is https://the-internet.herokuapp.com/windows/new.
  2. Close the new page with `page.close()`.
    - expect: Only the original page remains in the context.
    - expect: The original page URL is still https://the-internet.herokuapp.com/windows.
    - expect: The "Opening a new window" heading and "Click Here" link remain visible.
  3. Again wait for a new page, click "Click Here", and await the reopened page.
    - expect: A fresh page opens at https://the-internet.herokuapp.com/windows/new.
    - expect: The opened page title is "New Window" and heading "New Window" is visible.

#### 1.6. Direct navigation to /windows/new renders the new window page

**File:** `e2e/windows/direct-new-page.spec.ts`

**Steps:**
  1. Navigate directly to https://the-internet.herokuapp.com/windows/new (baseURL + /windows/new).
    - expect: The response status is 200.
    - expect: The page URL is https://the-internet.herokuapp.com/windows/new.
    - expect: Only one page exists in the context (no popup is triggered by a direct visit).
  2. Inspect the page.
    - expect: The document title is "New Window".
    - expect: Heading level 3 "New Window" is visible.
    - expect: Body text is exactly "New Window".
    - expect: There are zero links on the page.

#### 1.7. Keyboard activation of the link opens a new window

**File:** `e2e/windows/keyboard-opens-new-window.spec.ts`

**Steps:**
  1. Navigate to /windows and focus the "Click Here" link.
    - expect: The link is focused.
  2. Register `context.waitForEvent('page')` before pressing `Enter`, then press `Enter` on the focused link and await the new page.
    - expect: A new page opens with URL https://the-internet.herokuapp.com/windows/new.
    - expect: The context now contains two pages.
    - expect: The new page title is "New Window" and heading "New Window" is visible.
    - expect: The original page remains at /windows.
