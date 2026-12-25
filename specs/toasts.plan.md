# Toasts Test Plan

## Application Overview

Test the Toasts page at https://the-internet.herokuapp.com/toasts. The page is fully client-side (one inline script, no network requests when toasts are shown) and contains heading level 3 "Toasts", a description paragraph with a link to `/toasts?duration=1000`, a number input `#duration` (label "Time on screen (milliseconds)", min "0", step "500", value "3000", no max), three buttons `#success-toast.button.success` ("Show success toast"), `#error-toast.button.alert` ("Show error toast") and `#info-toast.button` ("Show info toast"), a counter `#toast-count` starting as "Toasts shown: 0", and an empty toast container `#toasts` with aria-live="polite". `#toasts` is position: fixed, top 5em (80px), right 1em (16px), width 20em (320px), z-index 100; toasts stack vertically in DOM order (each toast has an 8px margin, giving a ~48px pitch at a 1280x720 viewport) and share the same right edge. Clicking a show button appends `div.toast.toast-<type>` with sequential id `toast-N` (N increments on every click for the life of the page and is never reused after a toast closes), `role="status"` for success/info and `role="alert"` for error, a close button `button.toast-close[aria-label="Close"]` (text "×") and a `span.toast-message`. Messages are: success "Saved successfully", error "Something went wrong", info "Here is some information". `#toast-count` increments on every show and never decrements when toasts are dismissed. On each show the script reads `parseInt(document.getElementById('duration').value, 10) || 0`: a value > 0 removes that toast after the given milliseconds via setTimeout (default 3000ms; observed disappearance at ~3.3s); 0, blank, non-numeric or negative values keep the toast until its close button is clicked (a negative value has validity.rangeUnderflow=true and a non-step value such as 1200 has stepMismatch=true, but the script does not check validity). The `?duration=` query parameter pre-fills `#duration` only when it matches /^\d+$/ (`?duration=1000` gives value "1000", `?duration=0` gives "0"); any other value (`abc`, `-5`, `12.5`, `1000abc`, empty) is ignored and the field keeps "3000". Clicking a toast's close button removes only that toast and remaining toasts reflow upward. Reloading resets the page: toasts are gone, `#toast-count` is "Toasts shown: 0" and `#duration` returns to "3000" (or the valid URL value). Toasts are transient and not persisted. Show buttons activate with Enter/Space and the close button is keyboard-focusable. Every page also has a "Skip to content" link (#content), a home link "/" (aria-label "The Internet: home"), footer links Elemental Selenium and Sauce Labs, and an unused `#flash-messages` region. Use `?duration=0` (or short durations) when persistence is needed and generous expect timeouts for auto-dismiss assertions. Each scenario starts from a fresh navigation.

## Test Scenarios

### 1. Showing toasts

**Seed:** `e2e/seed.spec.ts`

#### 1.1. Initial page state

**File:** `e2e/toasts/initial-state.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/toasts.
    - expect: Page title is "The Internet".
    - expect: Heading level 3 "Toasts" is visible, along with a paragraph linking to `/toasts?duration=1000`.
  2. Inspect the duration control.
    - expect: Label "Time on screen (milliseconds)" is associated with `#duration`.
    - expect: `#duration` is visible and enabled, has type "number", min "0", step "500", no max attribute, and value "3000".
  3. Inspect the toast controls and container.
    - expect: Buttons "Show success toast" (#success-toast), "Show error toast" (#error-toast) and "Show info toast" (#info-toast) are visible.
    - expect: `#toast-count` text is exactly "Toasts shown: 0".
    - expect: `#toasts` has aria-live="polite" and contains no children.
    - expect: `#toasts` is fixed-positioned near the top-right: computed position "fixed", top "80px", right "16px", width "320px", z-index "100".
  4. Inspect the page chrome.
    - expect: "Skip to content" link targets "#content", the home link points to "/", and footer links "Elemental Selenium" and "Sauce Labs" are visible.

#### 1.2. Show success toast and default auto-dismiss

**File:** `e2e/toasts/success-toast-default-dismiss.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/toasts (no query parameters).
    - expect: `#duration` value is "3000" and `#toasts` is empty.
  2. Click "Show success toast" (#success-toast).
    - expect: Exactly one toast is visible with id "toast-1".
    - expect: It has classes "toast toast-success" and role "status".
    - expect: Its message text is "Saved successfully".
    - expect: It contains a close button with aria-label "Close" and text "×".
    - expect: `#toast-count` text is "Toasts shown: 1".
    - expect: The toast is positioned at the top-right within `#toasts` (same right edge as the container, top "80px").
  3. Wait for the default 3000ms timer to elapse.
    - expect: `#toast-1` is removed from the DOM (use an expect timeout of at least 5000ms).
    - expect: `#toasts` is empty again.
    - expect: `#toast-count` still reads "Toasts shown: 1" (the counter never decrements).

#### 1.3. Show error and info toasts with roles and vertical stacking

**File:** `e2e/toasts/error-info-stacking.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/toasts?duration=0 so toasts stay open.
    - expect: `#duration` value is "0" and `#toasts` is empty.
  2. Click "Show error toast" (#error-toast).
    - expect: `#toast-1` is visible with classes "toast toast-error" and role "alert".
    - expect: Its message text is "Something went wrong".
    - expect: `#toast-count` text is "Toasts shown: 1".
  3. Click "Show info toast" (#info-toast).
    - expect: `#toast-2` is visible with classes "toast toast-info" and role "status".
    - expect: Its message text is "Here is some information".
    - expect: `#toast-count` text is "Toasts shown: 2".
  4. Compare toast geometry.
    - expect: `#toasts` contains `#toast-1` followed by `#toast-2` in DOM order.
    - expect: `#toast-2` has the same width and right edge as `#toast-1`.
    - expect: `#toast-2` is positioned below `#toast-1` (observed tops 128px vs 80px, a 48px pitch).
  5. Click "Show success toast" (#success-toast).
    - expect: `#toast-3` is appended below `#toast-2` with classes "toast toast-success" and role "status".
    - expect: `#toast-3` top is 176px and `#toast-count` text is "Toasts shown: 3".

### 2. Dismissal and duration control

**Seed:** `e2e/seed.spec.ts`

#### 2.1. Manual close removes only the selected toast and reflows the stack

**File:** `e2e/toasts/manual-close-reflow.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/toasts?duration=0.
    - expect: `#duration` value is "0" and no toasts are present.
  2. Click "Show success toast", "Show error toast" and "Show info toast" in that order.
    - expect: `#toast-1`, `#toast-2` and `#toast-3` are visible in order with tops 80px, 128px and 176px.
    - expect: `#toast-count` text is "Toasts shown: 3".
  3. Click the close button (`button.toast-close`) inside `#toast-2`.
    - expect: `#toast-2` is removed from the DOM.
    - expect: `#toast-1` and `#toast-3` remain visible.
    - expect: `#toast-3` moves up into the second slot (top 128px) while `#toast-1` stays at 80px.
    - expect: `#toast-count` still reads "Toasts shown: 3".
  4. Click the close buttons of `#toast-1` and `#toast-3`.
    - expect: `#toasts` is empty.
    - expect: `#toast-count` still reads "Toasts shown: 3".

#### 2.2. Duration zero keeps toasts open and later duration changes apply only to new toasts

**File:** `e2e/toasts/duration-zero-and-change.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/toasts?duration=0.
    - expect: `#duration` value is "0".
  2. Click "Show success toast" (#success-toast) and wait 3500ms.
    - expect: `#toast-1` remains visible after the wait (no auto-dismiss for duration 0).
    - expect: `#toast-count` text is "Toasts shown: 1".
  3. Fill `#duration` with "500", then click "Show info toast" (#info-toast).
    - expect: `#toast-2` is immediately visible with classes "toast toast-info".
    - expect: `#toast-count` text is "Toasts shown: 2".
  4. Wait for the 500ms timer of the new toast.
    - expect: `#toast-2` is removed from the DOM (expect timeout ~2500ms).
    - expect: The earlier `#toast-1` is still visible because its timer was 0 when it was created.
  5. Click the close button inside `#toast-1`.
    - expect: `#toast-1` is removed and `#toasts` is empty.
    - expect: `#toast-count` still reads "Toasts shown: 2".

#### 2.3. Custom duration from the URL auto-dismisses toasts

**File:** `e2e/toasts/duration-url-auto-dismiss.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/toasts?duration=1000 (same target as the page's example link).
    - expect: `#duration` value is "1000".
    - expect: `#toast-count` text is "Toasts shown: 0".
  2. Click "Show success toast" (#success-toast) and then "Show error toast" (#error-toast) immediately.
    - expect: `#toast-1` (toast-success, role status) and `#toast-2` (toast-error, role alert) are both visible.
    - expect: `#toast-count` text is "Toasts shown: 2".
  3. Wait for the 1000ms timers to elapse (use an expect timeout of ~3000ms).
    - expect: Both `#toast-1` and `#toast-2` are removed from the DOM.
    - expect: `#toasts` is empty.
    - expect: `#toast-count` still reads "Toasts shown: 2".

### 3. Edge cases and page state

**Seed:** `e2e/seed.spec.ts`

#### 3.1. Invalid duration query parameters fall back to the default

**File:** `e2e/toasts/invalid-duration-url.spec.ts`

**Steps:**
  1. For each query value in ["abc", "-5", "12.5", "1000abc", ""], navigate to `https://the-internet.herokuapp.com/toasts?duration=<value>`.
    - expect: For every value, `#duration` value is the default "3000".
    - expect: `#toast-count` text is "Toasts shown: 0" and `#toasts` is empty.
  2. Navigate to `https://the-internet.herokuapp.com/toasts?duration=0`.
    - expect: `#duration` value is "0" (digits-only values are accepted).
  3. Navigate to `https://the-internet.herokuapp.com/toasts?duration=1000`.
    - expect: `#duration` value is "1000" (digits-only values other than 0 are also accepted).

#### 3.2. Non-positive or blank duration input keeps toasts open

**File:** `e2e/toasts/non-positive-duration-input.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/toasts.
    - expect: `#duration` value is "3000".
  2. Fill `#duration` with "-1000" and click "Show info toast" (#info-toast).
    - expect: `#duration` value is "-1000" and `validity.rangeUnderflow` is true.
    - expect: `#toast-1` is visible and `#toast-count` text is "Toasts shown: 1".
  3. Wait 3500ms.
    - expect: `#toast-1` is still visible (negative duration is treated as no auto-dismiss).
  4. Fill `#duration` with "" (empty) and click "Show error toast" (#error-toast).
    - expect: `#duration` value is "" and `#toast-2` (toast-error, role alert) is visible.
    - expect: `#toast-count` text is "Toasts shown: 2".
  5. Wait 3500ms.
    - expect: Both `#toast-1` and `#toast-2` are still visible.
  6. Close both toasts with their close buttons.
    - expect: `#toasts` is empty and `#toast-count` still reads "Toasts shown: 2".

#### 3.3. Reload resets toast state and counter

**File:** `e2e/toasts/reload-reset.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/toasts?duration=0.
    - expect: `#duration` value is "0".
  2. Click "Show success toast" and "Show error toast".
    - expect: Two toasts are visible and `#toast-count` text is "Toasts shown: 2".
  3. Reload the page.
    - expect: `#toast-count` text is "Toasts shown: 0".
    - expect: `#toasts` is empty (no toasts survive reload).
    - expect: `#duration` value is still "0" because the URL parameter is re-applied.
  4. Navigate to https://the-internet.herokuapp.com/toasts (no query), click "Show info toast", then reload.
    - expect: Before reload `#toast-1` is visible with count "Toasts shown: 1".
    - expect: After reload `#duration` value is the default "3000", `#toast-count` is "Toasts shown: 0" and `#toasts` is empty.

#### 3.4. Keyboard activation and close

**File:** `e2e/toasts/keyboard-activation.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/toasts?duration=0.
    - expect: `#toasts` has aria-live="polite" and is empty.
  2. Focus `#success-toast` and press Enter.
    - expect: `#toast-1` is visible with role "status" and message "Saved successfully".
    - expect: `#toast-count` text is "Toasts shown: 1".
  3. Focus `#info-toast` and press Space.
    - expect: `#toast-2` is visible with role "status" and message "Here is some information".
    - expect: `#toast-count` text is "Toasts shown: 2".
  4. Focus the close button inside `#toast-1` and press Enter.
    - expect: `#toast-1` is removed from the DOM.
    - expect: `#toast-2` remains visible.
    - expect: `#toast-count` still reads "Toasts shown: 2".
