# Dynamic Loading Test Plan

## Application Overview

Test the Dynamic Loading feature on the-internet: the index page at https://the-internet.herokuapp.com/dynamic_loading and its two linked example pages. Every scenario starts from a fresh page load, is independent of the others, and waits for the ~5-second simulated delay with an explicit timeout (e.g. 10 s). The 5-second delay is implemented with setTimeout(5000); intermediate "still loading" assertions must be made after a short wait (about 1 s), well below 5 s, and final assertions must use auto-waiting with a timeout of at least 10 s.

Index page (/dynamic_loading, no trailing slash): page title "The Internet"; heading level 3 "Dynamically Loaded Page Elements"; two explanatory paragraphs; two links — "Example 1: Element on page that is hidden" (href /dynamic_loading/1) and "Example 2: Element rendered after the fact" (href /dynamic_loading/2). There is no Start button, no "Loading..." text and no "Hello World!" text on the index. The header contains the "Skip to content" link (href "#content") and the "The Internet: home" logo link (href "/"); the footer contains external links "Elemental Selenium" (https://elementalselenium.com/) and "Sauce Labs" (https://saucelabs.com/).

Example pages (/dynamic_loading/1 and /dynamic_loading/2) share heading level 3 "Dynamically Loaded Page Elements", a heading level 4 naming the example, and a single "Start" button inside div#start. Neither example page has an in-page link back to /dynamic_loading; navigation back is via the browser Back button or the header home link "/" (the home page lists a "Dynamic Loading" link to /dynamic_loading). Clicking Start hides div#start (display:none — the button remains in the DOM but is no longer visible, in the accessibility tree, or actionable) and immediately inserts div#loading before #start containing the text "Loading..." and a spinner image with src /img/ajax-loader.gif. After the ~5000 ms timeout, div#loading is hidden (still in the DOM) and a heading level 4 "Hello World!" becomes visible. Start never reappears after completion; reloading the page restores the initial state and cancels any pending load.

Example 1 (/dynamic_loading/1, "Example 1: Element on page that is hidden"): div#finish containing heading level 4 "Hello World!" already exists in the initial DOM but is hidden (display:none) and is only revealed after the delay. Initially there is no #loading element and "Hello World!" is not visible. During loading #finish is still hidden; after completion #finish is shown, #loading is hidden, Start remains hidden, and exactly one "Hello World!" heading exists.

Example 2 (/dynamic_loading/2, "Example 2: Element rendered after the fact"): div#finish does not exist in the initial DOM (no "Hello World!" heading at all). While loading, "Hello World!" still does not exist in the DOM. After the delay a new div#finish (heading level 4 "Hello World!") is inserted before div#loading and shown; #loading is hidden, Start remains hidden, and exactly one "Hello World!" heading exists.

Routing / error handling: only /dynamic_loading/1 and /dynamic_loading/2 are valid example routes; /dynamic_loading/3, /dynamic_loading/0, /dynamic_loading/12, /dynamic_loading/abc and the trailing-slash URLs /dynamic_loading/, /dynamic_loading/1/, /dynamic_loading/2/ return HTTP status 404 with a body of just <h1>Not Found</h1> (no Start button, no loading indicator, no result). Note: third-party analytics requests to an optimizely log host fail with net::ERR_NAME_NOT_RESOLVED and log console errors on every page; these errors are unrelated to the feature under test and tests must not assert that the console is error-free.

## Test Scenarios

### 1. Dynamic Loading index page and navigation

**Seed:** `e2e/seed.spec.ts`

#### 1.1. Index initial state and links

**File:** `e2e/dynamic-loading/index-initial-state.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/dynamic_loading.
    - expect: Page title is 'The Internet'.
    - expect: Page URL is https://the-internet.herokuapp.com/dynamic_loading.
    - expect: Heading level 3 'Dynamically Loaded Page Elements' is visible.
    - expect: Two explanatory paragraphs (describing dynamically loaded content and the two examples) are visible.
    - expect: Link 'Example 1: Element on page that is hidden' is visible and has href '/dynamic_loading/1'.
    - expect: Link 'Example 2: Element rendered after the fact' is visible and has href '/dynamic_loading/2'.
    - expect: Header link 'Skip to content' (href '#content') and header link 'The Internet: home' (href '/') are present.
    - expect: Footer links 'Elemental Selenium' (https://elementalselenium.com/) and 'Sauce Labs' (https://saucelabs.com/) are visible.
    - expect: No 'Start' button, no 'Loading...' text and no 'Hello World!' heading are present on the page.

#### 1.2. Index to Example 1 navigation and back

**File:** `e2e/dynamic-loading/index-example1-navigation.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/dynamic_loading.
    - expect: Link 'Example 1: Element on page that is hidden' is visible.
  2. Click the link 'Example 1: Element on page that is hidden'.
    - expect: URL is https://the-internet.herokuapp.com/dynamic_loading/1.
    - expect: Heading level 3 'Dynamically Loaded Page Elements' and heading level 4 'Example 1: Element on page that is hidden' are visible.
    - expect: The 'Start' button is visible and enabled.
    - expect: Neither 'Loading...' nor 'Hello World!' is visible.
  3. Go back in browser history (page.goBack()).
    - expect: URL is https://the-internet.herokuapp.com/dynamic_loading.
    - expect: Heading level 3 'Dynamically Loaded Page Elements' and both example links are visible again.
    - expect: No 'Start' button is present.

#### 1.3. Index to Example 2 navigation and back

**File:** `e2e/dynamic-loading/index-example2-navigation.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/dynamic_loading.
    - expect: Link 'Example 2: Element rendered after the fact' is visible.
  2. Click the link 'Example 2: Element rendered after the fact'.
    - expect: URL is https://the-internet.herokuapp.com/dynamic_loading/2.
    - expect: Heading level 3 'Dynamically Loaded Page Elements' and heading level 4 'Example 2: Element rendered after the fact' are visible.
    - expect: The 'Start' button is visible and enabled.
    - expect: Neither 'Loading...' nor 'Hello World!' is present or visible.
  3. Go back in browser history (page.goBack()).
    - expect: URL is https://the-internet.herokuapp.com/dynamic_loading.
    - expect: Heading level 3 'Dynamically Loaded Page Elements' and both example links are visible again.
    - expect: No 'Start' button is present.

#### 1.4. Header home link leads back to the Dynamic Loading index

**File:** `e2e/dynamic-loading/home-link-navigation.spec.ts`

**Steps:**
  1. Navigate directly to https://the-internet.herokuapp.com/dynamic_loading/1.
    - expect: URL is https://the-internet.herokuapp.com/dynamic_loading/1.
    - expect: The 'Start' button is visible.
    - expect: No in-page link to '/dynamic_loading' exists on the example page.
  2. Click the header link 'The Internet: home'.
    - expect: URL is https://the-internet.herokuapp.com/.
    - expect: Heading level 1 'Welcome to the-internet' is visible.
  3. Click the link 'Dynamic Loading' in the list of examples.
    - expect: URL is https://the-internet.herokuapp.com/dynamic_loading.
    - expect: Heading level 3 'Dynamically Loaded Page Elements' and both example links are visible.

#### 1.5. Skip to content link is the first Tab stop and jumps to main content

**File:** `e2e/dynamic-loading/skip-to-content.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/dynamic_loading.
    - expect: Page URL has no hash fragment.
    - expect: Heading level 3 'Dynamically Loaded Page Elements' is visible.
  2. Press Tab once.
    - expect: The 'Skip to content' link is focused (it is the first focusable element).
  3. Press Enter.
    - expect: URL becomes https://the-internet.herokuapp.com/dynamic_loading#content.
    - expect: The page remains the Dynamic Loading index: heading level 3 'Dynamically Loaded Page Elements' and both example links are still visible.
    - expect: No 'Start' button becomes visible.

### 2. Example 1: Element on page that is hidden

**Seed:** `e2e/seed.spec.ts`

#### 2.1. Example 1 initial state

**File:** `e2e/dynamic-loading/example1-initial-state.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/dynamic_loading/1.
    - expect: Page title is 'The Internet' and URL is https://the-internet.herokuapp.com/dynamic_loading/1.
    - expect: Heading level 3 'Dynamically Loaded Page Elements' is visible.
    - expect: Heading level 4 'Example 1: Element on page that is hidden' is visible.
    - expect: The 'Start' button is visible and enabled.
    - expect: The 'Hello World!' heading is not visible, although the result container #finish exists in the DOM and is hidden (display:none).
    - expect: No 'Loading...' text is visible and no #loading element exists in the DOM.

#### 2.2. Start shows the loading indicator then reveals the hidden result

**File:** `e2e/dynamic-loading/example1-loading-happy-path.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/dynamic_loading/1.
    - expect: The 'Start' button is visible.
    - expect: The 'Hello World!' heading is not visible and no loading indicator is visible.
  2. Click the 'Start' button.
    - expect: The 'Start' button becomes hidden (div#start is display:none and the button is no longer actionable).
    - expect: A visible loading indicator (#loading) appears containing the text 'Loading...' and a visible spinner image with src '/img/ajax-loader.gif'.
    - expect: The 'Hello World!' heading is still not visible while loading.
  3. Wait for the heading 'Hello World!' to become visible (allow up to 10 seconds for the ~5-second delay).
    - expect: Heading level 4 'Hello World!' is visible.
    - expect: Exactly one 'Hello World!' heading is present on the page.
    - expect: The loading indicator is hidden and 'Loading...' is no longer visible.
    - expect: The 'Start' button remains hidden and is not visible or clickable.

#### 2.3. Loading indicator remains visible until the delay completes (timing boundary)

**File:** `e2e/dynamic-loading/example1-loading-timing-boundary.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/dynamic_loading/1.
    - expect: The 'Start' button is visible.
    - expect: The 'Hello World!' heading is not visible.
  2. Click the 'Start' button.
    - expect: The 'Loading...' loading indicator is visible.
    - expect: The 'Start' button is hidden.
  3. Wait about 1 second (well below the 5-second simulated delay).
    - expect: The loading indicator is still visible with text 'Loading...'.
    - expect: The 'Hello World!' heading is still not visible.
  4. Wait for the heading 'Hello World!' to become visible (allow up to 10 seconds).
    - expect: The 'Hello World!' heading is visible.
    - expect: The loading indicator is hidden and 'Loading...' is no longer visible.
    - expect: The 'Start' button remains hidden.

#### 2.4. Reloading while loading cancels the pending load and resets the page

**File:** `e2e/dynamic-loading/example1-reload-during-loading.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/dynamic_loading/1.
    - expect: The 'Start' button is visible and the 'Hello World!' heading is not visible.
  2. Click the 'Start' button.
    - expect: The 'Loading...' loading indicator is visible and the 'Start' button is hidden.
  3. Reload the page immediately, before the 5-second delay elapses (page.reload()).
    - expect: URL remains https://the-internet.herokuapp.com/dynamic_loading/1.
    - expect: The 'Start' button is visible and enabled again.
    - expect: No 'Loading...' text is visible and no #loading element exists in the DOM.
    - expect: The 'Hello World!' heading is not visible.
  4. Wait 6 seconds (longer than the original 5-second delay).
    - expect: The page remains in its initial state: the 'Start' button is still visible, no loading indicator is visible, and 'Hello World!' is still not visible (the pre-reload timer did not fire).

#### 2.5. Reloading after completion resets the page and allows a second run

**File:** `e2e/dynamic-loading/example1-reload-after-completion.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/dynamic_loading/1.
    - expect: The 'Start' button is visible and the 'Hello World!' heading is not visible.
  2. Click the 'Start' button and wait for the 'Hello World!' heading to become visible (timeout 10 seconds).
    - expect: The 'Hello World!' heading is visible.
    - expect: The 'Start' button is hidden.
  3. Reload the page.
    - expect: The 'Start' button is visible again.
    - expect: The 'Hello World!' heading is not visible.
    - expect: No 'Loading...' text is visible.
  4. Click the 'Start' button again.
    - expect: The 'Loading...' loading indicator is visible and the 'Start' button is hidden.
    - expect: The 'Hello World!' heading is still not visible.
  5. Wait for the 'Hello World!' heading to become visible again (timeout 10 seconds).
    - expect: The 'Hello World!' heading is visible again.
    - expect: Exactly one 'Hello World!' heading is shown.
    - expect: The loading indicator is hidden and the 'Start' button remains hidden.

#### 2.6. Start can be activated with the keyboard

**File:** `e2e/dynamic-loading/example1-keyboard-start.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/dynamic_loading/1.
    - expect: The 'Start' button is visible.
  2. Move keyboard focus to the 'Start' button (Tab or focus) and verify it is focused.
    - expect: The 'Start' button is focused.
  3. Press the Enter key.
    - expect: The 'Loading...' loading indicator becomes visible.
    - expect: The 'Start' button becomes hidden.
    - expect: The 'Hello World!' heading is not visible yet.
  4. Wait for the 'Hello World!' heading to become visible (timeout 10 seconds).
    - expect: The 'Hello World!' heading is visible.
    - expect: The loading indicator is hidden and the 'Start' button remains hidden.

### 3. Example 2: Element rendered after the fact

**Seed:** `e2e/seed.spec.ts`

#### 3.1. Example 2 initial state

**File:** `e2e/dynamic-loading/example2-initial-state.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/dynamic_loading/2.
    - expect: Page title is 'The Internet' and URL is https://the-internet.herokuapp.com/dynamic_loading/2.
    - expect: Heading level 3 'Dynamically Loaded Page Elements' is visible.
    - expect: Heading level 4 'Example 2: Element rendered after the fact' is visible.
    - expect: The 'Start' button is visible and enabled.
    - expect: No 'Hello World!' heading exists in the DOM (count 0) and no #finish element exists.
    - expect: No 'Loading...' text is visible and no #loading element exists in the DOM.

#### 3.2. Start shows the loading indicator then renders the result after the fact

**File:** `e2e/dynamic-loading/example2-loading-happy-path.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/dynamic_loading/2.
    - expect: The 'Start' button is visible.
    - expect: No 'Hello World!' heading exists in the DOM and no loading indicator is visible.
  2. Click the 'Start' button.
    - expect: The 'Start' button becomes hidden (div#start is display:none and the button is no longer actionable).
    - expect: A visible loading indicator (#loading) appears containing the text 'Loading...' and a visible spinner image with src '/img/ajax-loader.gif'.
    - expect: The 'Hello World!' heading still does not exist in the DOM (count 0) while loading.
  3. Wait for the heading 'Hello World!' to become visible (allow up to 10 seconds for the ~5-second delay).
    - expect: Heading level 4 'Hello World!' is visible and exists exactly once in the DOM.
    - expect: The loading indicator is hidden and 'Loading...' is no longer visible.
    - expect: The 'Start' button remains hidden and is not visible or clickable.

#### 3.3. Result does not exist before the delay completes (timing boundary)

**File:** `e2e/dynamic-loading/example2-loading-timing-boundary.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/dynamic_loading/2.
    - expect: The 'Start' button is visible.
    - expect: No 'Hello World!' heading exists in the DOM.
  2. Click the 'Start' button.
    - expect: The 'Loading...' loading indicator is visible.
    - expect: The 'Start' button is hidden.
  3. Wait about 1 second (well below the 5-second simulated delay).
    - expect: The loading indicator is still visible with text 'Loading...'.
    - expect: The 'Hello World!' heading still does not exist in the DOM and is not visible.
  4. Wait for the heading 'Hello World!' to become visible (allow up to 10 seconds).
    - expect: The 'Hello World!' heading is visible.
    - expect: The loading indicator is hidden and 'Loading...' is no longer visible.
    - expect: The 'Start' button remains hidden.

#### 3.4. Reloading while loading cancels the pending render and resets the page

**File:** `e2e/dynamic-loading/example2-reload-during-loading.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/dynamic_loading/2.
    - expect: The 'Start' button is visible and no 'Hello World!' heading exists in the DOM.
  2. Click the 'Start' button.
    - expect: The 'Loading...' loading indicator is visible and the 'Start' button is hidden.
  3. Reload the page immediately, before the 5-second delay elapses (page.reload()).
    - expect: URL remains https://the-internet.herokuapp.com/dynamic_loading/2.
    - expect: The 'Start' button is visible and enabled again.
    - expect: No 'Loading...' text is visible and no #loading element exists in the DOM.
    - expect: No 'Hello World!' heading exists in the DOM.
  4. Wait 6 seconds (longer than the original 5-second delay).
    - expect: The page remains in its initial state: the 'Start' button is still visible, no loading indicator is visible, and no 'Hello World!' heading appears (the pre-reload timer did not fire).

#### 3.5. Reloading after completion resets the page and allows a second run

**File:** `e2e/dynamic-loading/example2-reload-after-completion.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/dynamic_loading/2.
    - expect: The 'Start' button is visible and no 'Hello World!' heading exists in the DOM.
  2. Click the 'Start' button and wait for the 'Hello World!' heading to become visible (timeout 10 seconds).
    - expect: The 'Hello World!' heading is visible.
    - expect: The 'Start' button is hidden.
  3. Reload the page.
    - expect: The 'Start' button is visible again.
    - expect: No 'Hello World!' heading exists in the DOM (the previously rendered element is gone).
    - expect: No 'Loading...' text is visible.
  4. Click the 'Start' button again.
    - expect: The 'Loading...' loading indicator is visible and the 'Start' button is hidden.
    - expect: No 'Hello World!' heading exists in the DOM yet.
  5. Wait for the 'Hello World!' heading to become visible again (timeout 10 seconds).
    - expect: The 'Hello World!' heading is visible again.
    - expect: Exactly one 'Hello World!' heading exists in the DOM.
    - expect: The loading indicator is hidden and the 'Start' button remains hidden.

#### 3.6. Start can be activated with the keyboard

**File:** `e2e/dynamic-loading/example2-keyboard-start.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/dynamic_loading/2.
    - expect: The 'Start' button is visible.
  2. Move keyboard focus to the 'Start' button (Tab or focus) and verify it is focused.
    - expect: The 'Start' button is focused.
  3. Press the Enter key.
    - expect: The 'Loading...' loading indicator becomes visible.
    - expect: The 'Start' button becomes hidden.
    - expect: No 'Hello World!' heading exists in the DOM yet.
  4. Wait for the 'Hello World!' heading to become visible (timeout 10 seconds).
    - expect: The 'Hello World!' heading is visible.
    - expect: The loading indicator is hidden and the 'Start' button remains hidden.

### 4. Cross-example flow and routing errors

**Seed:** `e2e/seed.spec.ts`

#### 4.1. Complete both examples sequentially starting from the index

**File:** `e2e/dynamic-loading/both-examples-sequential-flow.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/dynamic_loading.
    - expect: Both example links 'Example 1: Element on page that is hidden' and 'Example 2: Element rendered after the fact' are visible.
  2. Click the link 'Example 1: Element on page that is hidden'.
    - expect: URL is https://the-internet.herokuapp.com/dynamic_loading/1.
    - expect: The 'Start' button is visible and the 'Hello World!' heading is not visible.
  3. Click the 'Start' button and wait for the 'Hello World!' heading to become visible (timeout 10 seconds).
    - expect: The 'Hello World!' heading is visible.
    - expect: The loading indicator is hidden and the 'Start' button is hidden.
  4. Go back to the index in browser history (page.goBack()).
    - expect: URL is https://the-internet.herokuapp.com/dynamic_loading.
    - expect: Link 'Example 2: Element rendered after the fact' is visible.
  5. Click the link 'Example 2: Element rendered after the fact'.
    - expect: URL is https://the-internet.herokuapp.com/dynamic_loading/2.
    - expect: The 'Start' button is visible and no 'Hello World!' heading exists in the DOM.
  6. Click the 'Start' button and wait for the 'Hello World!' heading to become visible (timeout 10 seconds).
    - expect: The 'Hello World!' heading is visible.
    - expect: Exactly one 'Hello World!' heading exists in the DOM.
    - expect: The loading indicator is hidden and the 'Start' button is hidden.

#### 4.2. Out-of-range example numbers return HTTP 404

**File:** `e2e/dynamic-loading/unknown-example-not-found.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/dynamic_loading/3 and capture the response.
    - expect: HTTP response status is 404.
    - expect: Heading level 1 'Not Found' is visible and the page body text is 'Not Found'.
    - expect: No 'Start' button, no 'Dynamically Loaded Page Elements' heading, no 'Loading...' text and no 'Hello World!' heading are present.
  2. Navigate to https://the-internet.herokuapp.com/dynamic_loading/0 and capture the response.
    - expect: HTTP response status is 404.
    - expect: Heading level 1 'Not Found' is visible.
    - expect: No 'Start' button and no 'Hello World!' heading are present.
  3. Navigate to https://the-internet.herokuapp.com/dynamic_loading/12 and capture the response.
    - expect: HTTP response status is 404.
    - expect: Heading level 1 'Not Found' is visible.
    - expect: No 'Start' button and no 'Hello World!' heading are present.

#### 4.3. Non-numeric example path returns HTTP 404

**File:** `e2e/dynamic-loading/invalid-example-path-not-found.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/dynamic_loading/abc and capture the response.
    - expect: HTTP response status is 404.
    - expect: Heading level 1 'Not Found' is visible and the page body text is 'Not Found'.
    - expect: No 'Start' button, no 'Dynamically Loaded Page Elements' heading, no 'Loading...' text and no 'Hello World!' heading are present.

#### 4.4. Trailing-slash URLs return HTTP 404

**File:** `e2e/dynamic-loading/trailing-slash-not-found.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/dynamic_loading/ and capture the response.
    - expect: HTTP response status is 404.
    - expect: Heading level 1 'Not Found' is visible.
    - expect: No 'Start' button, no 'Dynamically Loaded Page Elements' heading and no example links are present.
  2. Navigate to https://the-internet.herokuapp.com/dynamic_loading/1/ and capture the response.
    - expect: HTTP response status is 404.
    - expect: Heading level 1 'Not Found' is visible.
    - expect: No 'Start' button, no 'Loading...' text and no 'Hello World!' heading are present.
  3. Navigate to https://the-internet.herokuapp.com/dynamic_loading/2/ and capture the response.
    - expect: HTTP response status is 404.
    - expect: Heading level 1 'Not Found' is visible.
    - expect: No 'Start' button, no 'Loading...' text and no 'Hello World!' heading are present.
