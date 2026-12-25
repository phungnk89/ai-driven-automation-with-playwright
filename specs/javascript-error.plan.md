# JavaScript Error Test Plan

## Application Overview

Test the JavaScript Error page at https://the-internet.herokuapp.com/javascript_error. The page is a minimal standalone document (not the site layout): it loads only `/css/sauce.css` (HTTP 200) and the font `/fonts/atkinson-hyperlegible-next.woff2` (HTTP 200), returns HTTP 200 with content-type `text/html;charset=utf-8` (about 476 bytes), and has the document title 'Page with JavaScript errors on load' (not 'The Internet'). It contains no `h1`–`h4` headings, no links, no header/skip links, no `#content`, no `.example`, no `#flash-messages` and no footer — only a single `<p>` with the text (innerText collapsed to one line): 'This page has a JavaScript error in the onload event. This is often a problem to using normal Javascript injection techniques.'. The HTML is malformed in that the `<head>` is closed with a second `<head>` instead of `</head>`, which the browser normalizes into one head and one body. The inline head script defines `loadError()`: `var xx = document.propertyThatDoesNotExist.xyz;`, and `<body onload="loadError()">` invokes it when the page loads. Because `document.propertyThatDoesNotExist` is `undefined`, every load/reload raises an uncaught `TypeError: Cannot read properties of undefined (reading 'xyz')`; the stack's first frames are `at loadError (https://the-internet.herokuapp.com/javascript_error:8:52)` and `at onload (https://the-internet.herokuapp.com/javascript_error:12:30)` (line/column numbers may shift if the page changes; assert on the function names and URL). Despite the uncaught error the page finishes loading (`document.readyState === 'complete'`), the paragraph renders visible at 1280x720 (bounding box x=8, y=16, width=1264, height=21), CSS is applied, `page.goto()` resolves normally with the 200 response, `page.evaluate()` works (`2 + 2` → 4, `typeof document.propertyThatDoesNotExist` → 'undefined'), and `page.title()` returns 'Page with JavaScript errors on load'. In live Chromium runs the error was reported through Playwright's `page.on('pageerror')` event, not through `page.on('console')` (the console listener received no messages at all); attaching a `pageerror` listener before `page.goto()` and asserting on `error.name`, `error.message` and `error.stack` is the reliable approach. A fresh navigation from another page (e.g. `/`) to `/javascript_error` behaves the same and renders the paragraph; calling `loadError()` manually later via `page.evaluate` throws the same `TypeError` inside the evaluate context. There is no visible error dialog or error overlay in the page content — only the paragraph. Each scenario starts from a fresh page/context (a new page with empty error arrays) and is independent; listeners must be registered before navigating.

## Test Scenarios

### 1. JavaScript error page behavior

**Seed:** `e2e/seed.spec.ts`

#### 1.1. Initial page render despite the onload error

**File:** `e2e/javascript-error/initial-state.spec.ts`

**Steps:**
  1. Create a fresh page, attach a `pageerror` listener before navigation, and navigate to https://the-internet.herokuapp.com/javascript_error (baseURL + /javascript_error).
    - expect: The main navigation response status is 200.
    - expect: Page URL is https://the-internet.herokuapp.com/javascript_error.
    - expect: Document title is 'Page with JavaScript errors on load' (not 'The Internet').
  2. Inspect the rendered content.
    - expect: Exactly one paragraph (`p`) exists and is visible.
    - expect: Its text is 'This page has a JavaScript error in the onload event. This is often a problem to using normal Javascript injection techniques.'.
    - expect: The paragraph's bounding box is non-empty and within the viewport (observed x=8, y=16, width=1264, height=21 at 1280x720).
    - expect: No headings (h1–h4), no links and no images exist on the page.
    - expect: The body has attribute `onload="loadError()"`.
  3. Check load completion.
    - expect: `document.readyState` is 'complete'.
    - expect: One uncaught error has been captured by the `pageerror` listener (the page still rendered normally).

#### 1.2. Uncaught TypeError is raised on load with the expected details

**File:** `e2e/javascript-error/pageerror-details.spec.ts`

**Steps:**
  1. Create a fresh page and attach both `pageerror` (collecting error objects) and `console` (collecting messages of type 'error') listeners before navigation.
  2. Navigate to /javascript_error and wait until the `pageerror` array has one entry.
    - expect: Exactly one `pageerror` is captured on initial load.
    - expect: `error.name` is 'TypeError'.
    - expect: `error.message` is "Cannot read properties of undefined (reading 'xyz')".
    - expect: `error.stack` contains 'loadError' and the URL 'https://the-internet.herokuapp.com/javascript_error'.
    - expect: `error.stack` also references 'onload' (the body onload handler).
    - expect: The console-error collection is empty (in live Chromium the failure is delivered via pageerror, not console).
  3. Verify the visible page is unaffected.
    - expect: The paragraph is still visible with its full text and the title is still 'Page with JavaScript errors on load'.

#### 1.3. Page remains functional after the uncaught error

**File:** `e2e/javascript-error/page-remains-functional.spec.ts`

**Steps:**
  1. Navigate to /javascript_error with a `pageerror` listener attached and wait briefly for the load handler to run.
    - expect: One pageerror has been captured and `document.readyState` is 'complete'.
  2. Evaluate expressions in the page (`page.evaluate`).
    - expect: `2 + 2` returns 4 (script execution is still available after the error).
    - expect: `typeof document.propertyThatDoesNotExist` returns 'undefined'.
    - expect: `document.title` returns 'Page with JavaScript errors on load'.
  3. Re-check the visible paragraph.
    - expect: The paragraph text is unchanged and visible.
    - expect: No dialog, alert overlay or injected error message is present (body innerText contains only the paragraph sentence).

#### 1.4. Reload raises the error again and still renders the paragraph

**File:** `e2e/javascript-error/reload-repeats-error.spec.ts`

**Steps:**
  1. Attach a `pageerror` listener to a fresh page and navigate to /javascript_error.
    - expect: One pageerror is captured with message "Cannot read properties of undefined (reading 'xyz')".
    - expect: The paragraph is visible with its full text.
  2. Reload the page (`page.reload()`).
    - expect: The main response status is 200.
    - expect: A second pageerror is captured with the same TypeError message (each load triggers the error again).
    - expect: Document title is still 'Page with JavaScript errors on load' and the paragraph is still visible with the full text.

#### 1.5. Manually calling loadError() throws the same TypeError

**File:** `e2e/javascript-error/manual-loaderror.spec.ts`

**Steps:**
  1. Navigate to /javascript_error with a `pageerror` listener and wait for the initial pageerror (count 1).
    - expect: `typeof loadError` is 'function' (the inline function is defined globally).
  2. Call `loadError()` inside `page.evaluate` wrapped in try/catch and return `e.name + ': ' + e.message`.
    - expect: The returned string is "TypeError: Cannot read properties of undefined (reading 'xyz')".
    - expect: Only the original load-time pageerror was reported to the listener (the caught call inside evaluate does not add an uncaught pageerror; count stays 1).
    - expect: The paragraph remains visible and unchanged.

#### 1.6. HTTP response and minimal document structure

**File:** `e2e/javascript-error/response-and-structure.spec.ts`

**Steps:**
  1. Navigate to /javascript_error, capturing the main response and network responses/requests.
    - expect: Main response status is 200 and content-type header is 'text/html;charset=utf-8'.
    - expect: Response body length is about 476 characters and contains 'This page has a JavaScript error in the onload event.' and '<title>Page with JavaScript errors on load</title>'.
    - expect: The stylesheet '/css/sauce.css' is loaded with status 200 and a font resource under '/fonts/' also returns 200.
  2. Inspect the DOM structure of the loaded document.
    - expect: `#content`, `#flash-messages`, `.example`, `#page-footer` and `.skip-link` do not exist (count 0).
    - expect: There are 0 links (`a`), 0 headings (`h1, h2, h3, h4`) and 1 paragraph.
    - expect: `page.title()` is not 'The Internet' and is not empty.
    - expect: The document contains exactly one `<head>` and one `<body>` after browser normalization, and the body has only the single paragraph as element content.

#### 1.7. Navigating from the home page still triggers the error and renders the page

**File:** `e2e/javascript-error/navigation-from-home.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/ (home page) on a fresh page, before attaching the JavaScript-error tracking (or clear the collected errors after home loads).
    - expect: Heading level 1 'Welcome to the-internet' is visible.
    - expect: Heading level 2 'Available Examples' is visible.
  2. Attach a `pageerror` listener, then navigate to https://the-internet.herokuapp.com/javascript_error using `page.goto` (or a same-tab link navigation).
    - expect: Page URL is https://the-internet.herokuapp.com/javascript_error.
    - expect: Exactly one pageerror is captured after navigation, with message "Cannot read properties of undefined (reading 'xyz')".
    - expect: Document title is 'Page with JavaScript errors on load'.
    - expect: The paragraph 'This page has a JavaScript error in the onload event. This is often a problem to using normal Javascript injection techniques.' is visible.
    - expect: The home page's headings are no longer present.
