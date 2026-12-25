# Advanced Iframes Test Plan

## Application Overview

Test https://the-internet.herokuapp.com/iframes_advanced. The content has an H3 'Advanced Iframes' and three H4 sections. (1) Sandboxed iframe: iframe#sandboxed-frame with src '/iframes_advanced/frame?name=sandboxed', sandbox='allow-scripts' (no allow-same-origin and no title attribute), width 400 and height 120. Because the sandbox gives the frame an opaque origin, the parent's contentDocument is null, so #parent-access reads 'The page can't read the sandboxed frame' (the text is already in the HTML and the load handler sets it again); the frame itself renders H4 'Frame: sandboxed' and button#send-message 'Send a message to the page'. (2) srcdoc iframe: iframe#srcdoc-frame has no src attribute and its srcdoc contains p#srcdoc-text 'Hello from srcdoc' and input#srcdoc-input with placeholder 'Type here'; its contentDocument is same-origin and readable, and its document URL is about:srcdoc. (3) Iframe inside shadow DOM: custom element frame-host#frame-host attaches an open shadow root containing iframe#shadow-frame with src '/iframes_advanced/frame?name=shadow'; the iframe is not found by document.querySelector('#shadow-frame') and must be reached through host.shadowRoot (Playwright locators and frame locators pierce the open shadow root). window.frames.length is 2, but Playwright page.frames() has 4 entries (main page plus three iframes). The frame endpoint /iframes_advanced/frame?name=<name> returns 200 and a standalone page titled 'Frame: <name>' containing H4#frame-title and button#send-message; clicking the button posts { from: '<name>', text: 'hello' } to parent with target '*' and changes its own text to 'Message sent'. Only names matching 1 to 20 lowercase ASCII letters are accepted; a missing name, uppercase letters, hyphens, underscores, digits, spaces, HTML or more than 20 characters fall back to the name 'plain', producing 'Frame: plain' and a message from 'plain'. On the main page a window message listener updates #message-log to 'Message from the <from> frame: <text>' only when event.data and event.data.from are truthy. Messages without a from field (including plain strings and null) are ignored, and an object with from but no text produces 'Message from the <from> frame: undefined'. The initial log is 'No message yet' and all state resets on reload. The page title is 'The Internet'. /iframes_advanced/ returns HTTP 404 with body 'Not Found'.

## Test Scenarios

### 1. Page and frame structure

**Seed:** `e2e/seed.spec.ts`

#### 1.1. Initial page structure and iframe inventory

**File:** `e2e/iframes-advanced/page-structure.spec.ts`

**Steps:**
  1. Navigate to /iframes_advanced.
    - expect: The page title is 'The Internet' and the URL is https://the-internet.herokuapp.com/iframes_advanced.
    - expect: The content has an H3 'Advanced Iframes' and exactly three H4 headings: 'Sandboxed iframe (acts like cross-origin)', 'srcdoc iframe' and 'Iframe inside shadow DOM'.
    - expect: The light DOM contains exactly two iframe elements: #sandboxed-frame and #srcdoc-frame.
  2. Inspect the sandboxed and srcdoc iframes.
    - expect: #sandboxed-frame has src '/iframes_advanced/frame?name=sandboxed', sandbox 'allow-scripts', width 400 and height 120.
    - expect: #sandboxed-frame has no title attribute.
    - expect: #srcdoc-frame has no src attribute and its srcdoc attribute contains 'Hello from srcdoc' and the placeholder 'Type here'.
    - expect: #parent-access reads 'The page can't read the sandboxed frame' and #message-log reads 'No message yet'.
  3. Inspect the frame-host custom element and the frame count.
    - expect: frame-host#frame-host exists with an open shadow root (host.shadowRoot.mode is 'open').
    - expect: The shadow root contains iframe#shadow-frame with src '/iframes_advanced/frame?name=shadow'.
    - expect: document.querySelectorAll('iframe') returns only the two light-DOM iframes, and window.frames.length is 2.
    - expect: Playwright page.frames() returns 4 frames (main plus three iframes).

#### 1.2. Sandboxed iframe is cross-origin to the page

**File:** `e2e/iframes-advanced/sandboxed-cross-origin.spec.ts`

**Steps:**
  1. Navigate to /iframes_advanced and read the sandboxed iframe document from the parent page.
    - expect: #sandboxed-frame.contentDocument is null.
    - expect: #parent-access text is exactly 'The page can't read the sandboxed frame'.
    - expect: The parent cannot query any element inside the sandboxed frame.
  2. Use a Playwright frame locator for #sandboxed-frame.
    - expect: The frame shows heading level 4 'Frame: sandboxed'.
    - expect: The frame shows a button 'Send a message to the page'.
    - expect: The frame is still interactive through Playwright even though the parent cannot read it.

#### 1.3. srcdoc iframe renders inline HTML and accepts input

**File:** `e2e/iframes-advanced/srcdoc-frame.spec.ts`

**Steps:**
  1. Navigate to /iframes_advanced and inspect the srcdoc frame document.
    - expect: #srcdoc-frame has no src attribute and a non-empty srcdoc attribute.
    - expect: Its contentDocument is readable and contentDocument.location.href is 'about:srcdoc'.
    - expect: The frame contains p#srcdoc-text with text 'Hello from srcdoc' and input#srcdoc-input with placeholder 'Type here'.
  2. Type 'hello srcdoc' into the srcdoc input.
    - expect: The input value inside the frame is 'hello srcdoc'.
    - expect: The parent page's #content text does not include 'hello srcdoc', confirming the value lives in the frame.
    - expect: No navigation occurs.

#### 1.4. Iframe inside shadow DOM is reachable only through the host

**File:** `e2e/iframes-advanced/shadow-dom-frame.spec.ts`

**Steps:**
  1. Navigate to /iframes_advanced and try to locate #shadow-frame from the page document.
    - expect: document.querySelector('#shadow-frame') returns null.
    - expect: document.getElementById('frame-host').shadowRoot.querySelector('iframe#shadow-frame') returns the iframe.
    - expect: The iframe src is '/iframes_advanced/frame?name=shadow'.
  2. Open the shadow iframe with a Playwright frame locator (the selector engine pierces the open shadow root).
    - expect: The frame shows heading level 4 'Frame: shadow'.
    - expect: The frame shows a button 'Send a message to the page'.
    - expect: The frame is not one of the two iframe elements counted by document.querySelectorAll('iframe').

### 2. postMessage communication

**Seed:** `e2e/seed.spec.ts`

#### 2.1. Sandboxed frame sends a message to the page

**File:** `e2e/iframes-advanced/sandboxed-message.spec.ts`

**Steps:**
  1. Navigate to /iframes_advanced and click the 'Send a message to the page' button inside #sandboxed-frame.
    - expect: #message-log text becomes 'Message from the sandboxed frame: hello'.
    - expect: The button inside the frame changes to 'Message sent'.
    - expect: #parent-access still reads 'The page can't read the sandboxed frame'.
    - expect: The top-level URL remains /iframes_advanced.
  2. Click the same frame button a second time.
    - expect: #message-log remains 'Message from the sandboxed frame: hello'.
    - expect: The frame button still reads 'Message sent' and no error is thrown.

#### 2.2. Shadow DOM frame sends a message to the page

**File:** `e2e/iframes-advanced/shadow-message.spec.ts`

**Steps:**
  1. Navigate to /iframes_advanced and click the button inside the shadow DOM iframe.
    - expect: #message-log text becomes 'Message from the shadow frame: hello'.
    - expect: The button inside #shadow-frame changes to 'Message sent'.
  2. Click the sandboxed frame button afterwards.
    - expect: #message-log is replaced by 'Message from the sandboxed frame: hello' (the log shows only the last message).
    - expect: No duplicate log entries are created.

#### 2.3. Message listener handles unknown and malformed messages

**File:** `e2e/iframes-advanced/message-edge-cases.spec.ts`

**Steps:**
  1. Navigate to /iframes_advanced and post { from: 'custom', text: 'payload' } to the page window.
    - expect: #message-log becomes 'Message from the custom frame: payload'.
  2. Post a message without a from field, such as { text: 'hi' }.
    - expect: #message-log keeps its previous value and is not changed to an 'undefined' message.
  3. Post { from: 'test' } with no text field.
    - expect: #message-log becomes 'Message from the test frame: undefined'.
    - expect: No exception is thrown.
  4. Post the plain string 'plain string' and then null.
    - expect: #message-log keeps the value 'Message from the test frame: undefined'.
    - expect: Non-object and null payloads are ignored.

### 3. Frame endpoint and edge cases

**Seed:** `e2e/seed.spec.ts`

#### 3.1. Frame endpoint renders a standalone page

**File:** `e2e/iframes-advanced/frame-endpoint.spec.ts`

**Steps:**
  1. Navigate to /iframes_advanced/frame?name=alpha.
    - expect: The response status is 200.
    - expect: The page title is 'Frame: alpha'.
    - expect: The page contains H4#frame-title 'Frame: alpha' and button#send-message 'Send a message to the page'.
    - expect: The standalone page has no links.
  2. Click the 'Send a message to the page' button.
    - expect: The button text changes to 'Message sent'.
    - expect: The URL remains /iframes_advanced/frame?name=alpha and no navigation occurs.

#### 3.2. Frame name validation falls back to plain

**File:** `e2e/iframes-advanced/frame-name-validation.spec.ts`

**Steps:**
  1. Navigate to /iframes_advanced/frame?name=alpha and to /iframes_advanced/frame (no query string).
    - expect: The 'alpha' URL renders title 'Frame: alpha'.
    - expect: The URL without a name parameter renders title 'Frame: plain' with H4 'Frame: plain' and a message from 'plain'.
  2. Try the names 'Alpha', 'alpha-1', 'alpha_1', '123', 'alpha beta', '<b>x</b>' and 21 lowercase letters.
    - expect: Every one of these renders 'Frame: plain'.
    - expect: The heading and title never echo the rejected input.
  3. Try a name made of 20 lowercase letters and a name made of 1 lowercase letter.
    - expect: Both names are accepted and echoed in the title and H4 ('Frame: <name>').
    - expect: This confirms the accepted pattern is 1 to 20 lowercase ASCII letters.

#### 3.3. Trailing slash returns 404

**File:** `e2e/iframes-advanced/trailing-slash-404.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/iframes_advanced/ and capture the response.
    - expect: The response status is 404.
    - expect: The body contains 'Not Found'.
    - expect: No 'Advanced Iframes' heading or iframe elements are rendered.
