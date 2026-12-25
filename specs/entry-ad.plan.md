# Entry Ad Test Plan

## Application Overview

Test the Entry Ad page at https://the-internet.herokuapp.com/entry_ad. The page title is 'The Internet' and the main content is an .example block with h3 'Entry Ad', paragraphs 'Displays an ad on page load.' and 'If closed, it will not appear on subsequent page loads.', and 'To re-enable it, click here.' where 'click here' is <a href='' id='restart-ad'>. A hidden <div id='modal' style='display:none'> sits at the end of the body: it contains <div class='underlay'> (full-viewport absolute, rgba(0,0,0,0.5) backdrop, cursor pointer), <div class='modal'> (600x400 px, absolutely centered, z-index 1, popin 0.3s animation) with .modal-title (h3 'This is a modal window', styled uppercase), .modal-body paragraph ('It's commonly used to encourage a user to take an action (e.g., give their e-mail address to sign up for something or disable their ad blocker).') and .modal-footer containing a plain <p>Close</p> (text-transform capitalize, underline, cursor pointer, display inline). The Close control is NOT a button or link: it has no role, no tabindex and is not keyboard focusable. #modal is fixed full-screen with no ARIA role/dialog semantics, no focus trap, and body scrolling is not locked (overflow visible). On a fresh session the server renders an inline script containing setTimeout(() => { showAd(); }, 500): for the first ~500 ms after DOMContentLoaded #modal stays display:none and #page-footer is visible; then showAd() hides #page-footer (display:none) and shows #modal (display:block). Tests should wait with expect(locator).toBeVisible({ timeout: 3000 }) rather than assuming immediate visibility. Dismissal: clicking .modal-footer or anywhere outside .modal that bubbles to body (including the .underlay backdrop) calls dismissedAd(), which hides #modal, shows #page-footer, and sends POST /entry_ad (HTTP 200). Clicking inside .modal does NOT dismiss because .modal click calls e.stopPropagation(). Pressing Escape does not dismiss. Server logic (verified live and in server.rb) stores session[:dismissed_ad] and POST /entry_ad toggles it with session[:dismissed_ad] = !session[:dismissed_ad]; GET /entry_ad only emits the 500 ms showAd timer when dismissed_ad is falsy, so after dismissal subsequent reloads keep the modal hidden and the footer visible (no showAd timer in inline script). Because state lives in the Rack session cookie, each Playwright test gets a fresh browser context/session by default, so scenarios start with the ad active; reusing storageState would persist the toggle. Live-verified restart-link quirk: clicking #restart-ad bubbles to the body click handler (dismissedAd -> POST /entry_ad 200) while its own handler calls $.post('/entry-ad') which returns 404 and immediately schedules location.reload(). In repeated fresh-context runs (4/4) this click reloaded the page but left the ad suppressed (modal hidden, footer visible, no showAd timer) even after further reloads; the direct awaited POST /entry_ad does toggle the session and makes the modal reappear on the next reload. Tests should assert the observed restart-link behavior rather than expecting the ad to reappear, or exercise the toggle via an awaited fetch POST when re-enabling is needed. The modal content and footer are all client-side; no dialog events are involved. Header/footer include 'Skip to content' (#content), home link '/', and footer 'Elemental Selenium' and 'Sauce Labs' links. Every scenario must start from a fresh navigation and be independent.

## Test Scenarios

### 1. Entry ad modal behavior

**Seed:** `e2e/seed.spec.ts`

#### 1.1. Fresh page auto-shows the modal after a short delay

**File:** `e2e/entry-ad/initial-modal.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/entry_ad.
    - expect: Page title is 'The Internet' and heading 'Entry Ad' is visible.
    - expect: Paragraphs 'Displays an ad on page load.', 'If closed, it will not appear on subsequent page loads.', and 'To re-enable it, click here.' are visible with link 'click here' (id 'restart-ad').
    - expect: Header home link and footer links 'Elemental Selenium' and 'Sauce Labs' exist in the DOM.
  2. Wait for the modal to become visible (expect #modal toBeVisible with a timeout of about 3 seconds).
    - expect: #modal becomes visible (display block) via the 500 ms showAd timer.
    - expect: Modal title shows 'This is a modal window' (an h3).
    - expect: Modal body contains the text about encouraging a user to take an action.
    - expect: Modal footer shows the text 'Close'.
    - expect: The .underlay backdrop is present inside #modal.
    - expect: #page-footer is hidden (display none) while the modal is open.

#### 1.2. Close control dismisses the modal and restores the footer

**File:** `e2e/entry-ad/close-dismisses.spec.ts`

**Steps:**
  1. Navigate to /entry_ad and wait for the modal to be visible.
    - expect: #modal is visible and #page-footer is hidden.
  2. Click the 'Close' text inside #modal .modal-footer while listening for the POST /entry_ad response.
    - expect: A POST request to /entry_ad is sent and returns HTTP 200.
    - expect: #modal becomes hidden (display none).
    - expect: #page-footer becomes visible again.
    - expect: URL remains https://the-internet.herokuapp.com/entry_ad and heading 'Entry Ad' is visible.

#### 1.3. Clicking inside the modal does not dismiss it

**File:** `e2e/entry-ad/inside-click-keeps-open.spec.ts`

**Steps:**
  1. Navigate to /entry_ad and wait for the modal to be visible.
    - expect: #modal is visible and #page-footer is hidden.
  2. Click on the modal title and on the modal body paragraph.
    - expect: #modal remains visible after both clicks.
    - expect: #page-footer remains hidden.
    - expect: No POST /entry_ad request is sent.
  3. Click the 'Close' control afterward.
    - expect: #modal hides and #page-footer becomes visible, confirming the modal was still interactive.

#### 1.4. Clicking the backdrop outside the modal dismisses it

**File:** `e2e/entry-ad/outside-click-dismisses.spec.ts`

**Steps:**
  1. Navigate to /entry_ad and wait for the modal to be visible.
    - expect: #modal is visible with the 600x400 .modal centered and the .underlay backdrop covering the viewport.
  2. Click outside the modal dialog on the underlay backdrop, e.g. page.mouse.click(10, 300) (avoid the top-left home-link overlay at the very top edge).
    - expect: The click targets .underlay and bubbles to body, sending POST /entry_ad (HTTP 200).
    - expect: #modal becomes hidden.
    - expect: #page-footer becomes visible again.

#### 1.5. Dismissal persists across page reloads

**File:** `e2e/entry-ad/dismissal-persists.spec.ts`

**Steps:**
  1. Navigate to /entry_ad, wait for the modal, click 'Close', and wait for the modal to hide.
    - expect: POST /entry_ad returns 200 and #page-footer is visible.
  2. Reload the page and wait about 1 second.
    - expect: #modal stays hidden and #page-footer is visible.
    - expect: The inline script does not include the 500 ms showAd timer (server sees dismissed_ad truthy).
    - expect: Page title remains 'The Internet' and heading 'Entry Ad' is visible.
  3. Reload the page a second time and wait about 1 second.
    - expect: The modal still does not appear and the footer remains visible.

#### 1.6. Escape key does not close the modal and Close has no button semantics

**File:** `e2e/entry-ad/escape-and-semantics.spec.ts`

**Steps:**
  1. Navigate to /entry_ad and wait for the modal to be visible.
    - expect: #modal is visible.
  2. Press the Escape key.
    - expect: #modal remains visible.
    - expect: #page-footer remains hidden and no POST /entry_ad is sent.
  3. Inspect the 'Close' control.
    - expect: The element is a <p> inside #modal .modal-footer, not a button or link, with no role attribute and no tabindex.
    - expect: The modal container has no role='dialog' or aria-modal attributes and page scrolling is not locked.

#### 1.7. Restart link reloads the page but leaves the ad suppressed (observed behavior)

**File:** `e2e/entry-ad/restart-link-observed.spec.ts`

**Steps:**
  1. Navigate to /entry_ad, wait for the modal, click 'Close', then reload and confirm the modal stays hidden.
    - expect: Modal is hidden and footer visible after reload.
  2. Click the 'click here' link (#restart-ad) while recording network responses.
    - expect: The click sends POST /entry-ad which returns HTTP 404, and a POST /entry_ad which returns HTTP 200.
    - expect: The page reloads (or attempts to reload) /entry_ad.
  3. Wait about 2 seconds after the click, then reload once more and wait about 1 second.
    - expect: In the current application the modal does not reappear: #modal remains hidden and #page-footer remains visible.
    - expect: The inline script does not contain the showAd timer.

#### 1.8. Awaited POST /entry_ad toggles the dismissed state and restores the ad on reload

**File:** `e2e/entry-ad/manual-post-restores-ad.spec.ts`

**Steps:**
  1. Navigate to /entry_ad, wait for the modal, click 'Close', wait for dismissal, then reload and confirm the modal is suppressed.
    - expect: Modal hidden and footer visible with no showAd timer.
  2. From the page execute an awaited fetch('/entry_ad', { method: 'POST' }) and verify the response status.
    - expect: The response status is 200.
  3. Reload the page and wait for the modal.
    - expect: The server now emits the showAd timer again and #modal becomes visible after ~500 ms.
    - expect: #page-footer is hidden while the modal is visible.
