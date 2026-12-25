# Exit Intent Test Plan

## Application Overview

Test the Exit Intent page at https://the-internet.herokuapp.com/exit_intent. Page title is 'The Internet'; the .example block contains h3 'Exit Intent' and the single paragraph 'Mouse out of the viewport pane and see a modal window appear.' A hidden <div id='ouibounce-modal' style='display:none;'> is present at the end of the page (note the id is ouibounce-modal, NOT modal). It contains <div class='underlay'> (full-viewport rgba(0,0,0,0.5) backdrop, cursor pointer) and <div class='modal'> (600x400 px centered absolute box, background #f0f1f2, z-index 1, popin 0.3s animation; measurements are smaller mid-animation), .modal-title with h3 'This is a modal window' (rendered uppercase), .modal-body paragraph 'It's commonly used to encourage a user to take an action (e.g., give their e-mail address to sign up for something).' and .modal-footer containing a plain <p>Close</p> — not a button or link, no role, no tabindex, not keyboard focusable. #ouibounce-modal has no ARIA dialog role, no focus trap and body scrolling is not locked. Behavior comes from /js/vendor/ouibounce.min.js plus an inline script: ouibounce(document.getElementById('ouibounce-modal'), { aggressive: true, timer: 0, callback: function() { console.log('ouibounce fired!'); $('#page-footer').hide(); } }). Ouibounce attaches mouseleave/mouseenter listeners to document.documentElement (delayed only by timer:0) and adds a keydown listener for Cmd+Ctrl+L. Its mouseleave handler fires only when event.clientY <= sensitivity (default 20); clientY values greater than 20 (verified 21 and 100) are ignored. Verified values: clientY 20, 0 and -5 show the modal; 21 and 100 do not. In headless Chromium a real Playwright move to page.mouse.move(200, 0) did not fire mouseleave, but moving from (200, 200) to page.mouse.move(200, -5) did fire it and showed the modal. A deterministic alternative is dispatching new MouseEvent('mouseleave', { clientY: 20 or 0 }) on document.documentElement via page.evaluate or locator('html').dispatchEvent. When the modal fires: #ouibounce-modal display becomes block, #page-footer is hidden (display none), a session cookie 'viewedOuibounceModal=true' is set, and ouibounce removes its mouseleave/mouseenter/keydown listeners (so the modal cannot re-fire until the page is reloaded). Dismissal: clicking .modal-footer or clicking anywhere that bubbles to body (including the .underlay backdrop; mouse click at e.g. (10, 300) works, top-left very corner is covered by the .home-link overlay) hides #ouibounce-modal, shows #page-footer, and makes NO network request (all client-side, no POST). Clicking inside .modal does not dismiss because .modal click calls stopPropagation. Pressing Escape does not dismiss. After dismissal a further mouseleave does not reopen the modal in the same page load. Reloading resets #ouibounce-modal to display:none and re-initializes ouibounce; because aggressive:true makes ouibounce ignore the viewedOuibounceModal cookie, a mouseleave after reload triggers the modal again even though the cookie persists. Tests must start each scenario from a fresh page load, should wait for visibility/display changes with web-first assertions, and should not rely on animation dimensions immediately after triggering (wait for animation or assert visible rather than exact 600x400 box until stable). Header/footer include 'Skip to content' (#content), home link '/', and footer links 'Elemental Selenium' and 'Sauce Labs'. Scenarios are independent and can run in any order.

## Test Scenarios

### 1. Exit intent modal behavior

**Seed:** `e2e/seed.spec.ts`

#### 1.1. Initial page state and hidden modal markup

**File:** `e2e/exit-intent/initial-state.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/exit_intent and wait about 1 second without moving the mouse out of the viewport.
    - expect: Page title is 'The Internet' and heading 'Exit Intent' is visible.
    - expect: Paragraph 'Mouse out of the viewport pane and see a modal window appear.' is visible.
    - expect: Header home link and footer links 'Elemental Selenium' and 'Sauce Labs' are visible.
    - expect: #ouibounce-modal exists in the DOM with style display:none and is not visible.
    - expect: #page-footer is visible (display block).
  2. Inspect the hidden modal structure and cookies.
    - expect: Modal contains .underlay, .modal with .modal-title h3 'This is a modal window', .modal-body paragraph, and .modal-footer containing a <p> with text 'Close'.
    - expect: document.cookie does not include viewedOuibounceModal before any exit event.

#### 1.2. Leaving through the top of the viewport shows the modal

**File:** `e2e/exit-intent/mouseleave-shows-modal.spec.ts`

**Steps:**
  1. Navigate to /exit_intent and confirm #ouibounce-modal is hidden.
    - expect: #ouibounce-modal is not visible and #page-footer is visible.
  2. Move the mouse inside the page (e.g. page.mouse.move(200, 200)) and then move it out through the top edge (page.mouse.move(200, -5)), or dispatch a mouseleave MouseEvent with clientY 0 on document.documentElement.
    - expect: #ouibounce-modal becomes visible (display block).
    - expect: #page-footer becomes hidden (display none).
    - expect: Modal title 'This is a modal window' (uppercase via CSS), modal body text, and 'Close' footer are visible.
    - expect: Cookie 'viewedOuibounceModal=true' is set.

#### 1.3. Sensitivity boundary only triggers for clientY at or above 20

**File:** `e2e/exit-intent/sensitivity-boundary.spec.ts`

**Steps:**
  1. Navigate to /exit_intent and dispatch mouseleave with clientY 21 on document.documentElement, then dispatch mouseleave with clientY 100.
    - expect: After clientY 21 the modal remains hidden and #page-footer stays visible.
    - expect: After clientY 100 the modal remains hidden and no viewedOuibounceModal cookie is set.
  2. On the same page dispatch mouseleave with clientY 20.
    - expect: #ouibounce-modal becomes visible, #page-footer is hidden, and the viewedOuibounceModal cookie is set.
  3. In a fresh navigation to /exit_intent, dispatch mouseleave with clientY -5 on document.documentElement.
    - expect: #ouibounce-modal becomes visible and #page-footer is hidden, confirming negative clientY also triggers.

#### 1.4. Clicking inside the modal does not dismiss it

**File:** `e2e/exit-intent/inside-click-keeps-open.spec.ts`

**Steps:**
  1. Navigate to /exit_intent and trigger the modal via mouseleave (clientY 0 or mouse move to y=-5).
    - expect: #ouibounce-modal is visible and #page-footer is hidden.
  2. Click the modal title and the modal body text.
    - expect: #ouibounce-modal remains visible after both clicks because .modal stops click propagation.
    - expect: #page-footer remains hidden.
  3. Click the 'Close' control afterward.
    - expect: #ouibounce-modal becomes hidden and #page-footer becomes visible, confirming the modal remained interactive.

#### 1.5. Close control dismisses the modal and disables further triggers in the same page load

**File:** `e2e/exit-intent/close-dismisses.spec.ts`

**Steps:**
  1. Navigate to /exit_intent, trigger the modal via mouseleave, then click the text 'Close' in #ouibounce-modal .modal-footer.
    - expect: #ouibounce-modal becomes hidden (display none).
    - expect: #page-footer becomes visible again.
    - expect: No POST or XHR request is sent when closing; page URL remains /exit_intent.
  2. Trigger another mouseleave on document.documentElement with clientY 0 and wait about 200 ms.
    - expect: #ouibounce-modal remains hidden and #page-footer stays visible (ouibounce removed its listeners after firing).
    - expect: The viewedOuibounceModal cookie remains present.

#### 1.6. Clicking the backdrop outside the modal dismisses it

**File:** `e2e/exit-intent/outside-click-dismisses.spec.ts`

**Steps:**
  1. Navigate to /exit_intent, trigger the modal, and click on the underlay backdrop outside the 600x400 dialog (e.g. page.mouse.click(10, 300)).
    - expect: The click target is .underlay and bubbles to the body click handler.
    - expect: #ouibounce-modal becomes hidden.
    - expect: #page-footer becomes visible.
  2. Verify Escape is not required and inspect that the modal remains dismissed.
    - expect: #ouibounce-modal stays hidden and no modal elements are visible.

#### 1.7. Reload resets the modal and it can be triggered again despite the cookie

**File:** `e2e/exit-intent/reload-retriggers.spec.ts`

**Steps:**
  1. Navigate to /exit_intent, trigger the modal, click 'Close', then reload the page.
    - expect: After reload #ouibounce-modal is hidden again and #page-footer is visible.
    - expect: The viewedOuibounceModal cookie persists in document.cookie.
  2. Trigger mouseleave with clientY 0 on document.documentElement.
    - expect: #ouibounce-modal becomes visible again because aggressive:true ignores the viewed cookie.
    - expect: #page-footer becomes hidden.

#### 1.8. Escape key and non-semantic Close control

**File:** `e2e/exit-intent/escape-and-semantics.spec.ts`

**Steps:**
  1. Navigate to /exit_intent, trigger the modal, then press Escape.
    - expect: #ouibounce-modal remains visible and #page-footer remains hidden.
  2. Inspect the 'Close' control and the modal container.
    - expect: The Close control is a <p> inside #ouibounce-modal .modal-footer with no role attribute and no tabindex.
    - expect: #ouibounce-modal has no role='dialog' or aria-modal attributes and body scrolling is not locked.
