# Frames Test Plan

## Application Overview

Test the Frames feature at https://the-internet.herokuapp.com/frames and the two pages it links to: Nested Frames (/nested_frames) and iFrame (/iframe, a TinyMCE WYSIWYG editor). /frames itself is a plain page titled 'The Internet' with h3 'Frames' and an unordered list of exactly two links inside #content: 'Nested Frames' (href /nested_frames) and 'iFrame' (href /iframe). It contains no iframe/frame elements and page.frames() returns only the main frame (length 1); #flash-messages is empty; the usual header/footer links are present (Skip to content #content, home link '/' with aria-label 'The Internet: home', GitHub source link, Elemental Selenium and Sauce Labs). Clicking 'Nested Frames' navigates to /nested_frames; clicking 'iFrame' navigates to /iframe and waits for the editor (heading h3 'An iFrame containing the TinyMCE WYSIWYG Editor'); browser Back from either page returns to /frames with heading 'Frames'. /nested_frames is an HTML frameset document with an empty title (''), no visible body text of its own and document.body.tagName 'FRAMESET'. Its top-level frameset has rows='50%,50%' with frame[name=frame-top][src=/frame_top][scrolling=no] and frame[name=frame-bottom][src=/frame_bottom][scrolling=no]; main window.frames.length is 2. frame-top's document is a second frameset (no body text) with cols='33%,33%,33%' containing three frames: frame-left (/frame_left, body text 'LEFT'), frame-middle (/frame_middle, body HTML '<div id="content">MIDDLE</div>', #content text 'MIDDLE') and frame-right (/frame_right, body text 'RIGHT'); frame-bottom's body text is 'BOTTOM' (innerHTML 'BOTTOM\n'). All frames are same-origin, so the main document can read them through contentDocument (e.g. top frame -> frame-middle -> #content gives 'MIDDLE'). Playwright's page.frames() returns six frames in this order: main ('', https://the-internet.herokuapp.com/nested_frames), frame-top (https://the-internet.herokuapp.com/frame_top, parent main), frame-bottom (https://the-internet.herokuapp.com/frame_bottom, parent main), frame-left (parent frame-top), frame-middle (parent frame-top), frame-right (parent frame-top). Playwright can read them via page.frame({ name: 'frame-middle' }).locator('#content') and via nested page.frameLocator('frame[name="frame-top"]').frameLocator('frame[name="frame-middle"]').locator('#content'). Note that page.frame({ name: 'frame-top' }).locator('frame').count() is 3, and locator('body').innerText() inside the main frameset document or frame-top frameset document times out because those documents have no body element. Direct frame URLs render standalone: /frame_middle has title '' and body text 'MIDDLE' (with #content 'MIDDLE'); /frame_bottom body text 'BOTTOM' (and /frame_left 'LEFT', /frame_right 'RIGHT'). /iframe is titled 'The Internet', has h3 'An iFrame containing the TinyMCE WYSIWYG Editor' and loads TinyMCE 6.8.6 from /js/vendor/tinymce/tinymce.min.js. It shows one iframe#mce_0_ifr with title 'Rich Text Area', frame name 'mce_0_ifr', URL 'about:srcdoc' and no src attribute; page.frames() has 2 frames (main plus mce_0_ifr). The original textarea#mce_0 is hidden (display none, aria-hidden='true') and still has value 'Your content goes here.'. The editor iframe's body has id 'tinymce', contenteditable='true', aria-label 'Rich Text Area. Press ALT-0 for help.', class 'mce-content-body ' and initial innerHTML '<p>Your content goes here.</p>' (innerText 'Your content goes here.'); window.tinymce.activeEditor.id is 'mce_0' and tinymce.get('mce_0').getContent() returns '<p>Your content goes here.</p>'. The editor chrome shows a menubar with 'File', 'Edit', 'View', 'Insert', 'Format' and a status bar showing 'P'. Live editing: page.frameLocator('iframe').locator('body').fill('Filled by Playwright') changes the editor body innerText to 'Filled by Playwright' and innerHTML to '<p>Filled by Playwright</p>'; tinymce.get('mce_0').getContent() also returns '<p>Filled by Playwright</p>'. The hidden textarea value remains the original 'Your content goes here.' after editing (it is not synced in this observation). Typing with the keyboard after clicking the body also updates the body and TinyMCE content; a Ctrl+A in headless did not select all existing content, so fill() is the deterministic replacement approach. Reloading /iframe restores the editor body to '<p>Your content goes here.</p>' with 2 frames and 1 iframe. Each scenario starts from a fresh page load. Playwright notes (guidance): after page.goto('/iframe'), wait for the iframe and editor body to be ready (e.g. expect(page.frameLocator('iframe').locator('body')).toHaveText('Your content goes here.') or waitForFunction on the TinyMCE editor) because TinyMCE initializes asynchronously; frameLocator selectors pierce same-origin iframes and framesets; page.frames() is refreshed after the frameset loads, so a short expect.poll on page.frames().length is safer than an immediate synchronous assertion; locating by frame name (page.frame({ name })) returns null if the frame is not yet available (guidance: use expect.poll or wait for load).

## Test Scenarios

### 1. Frames hub and navigation

**Seed:** `e2e/seed.spec.ts`

#### 1.1. Frames hub initial state

**File:** `e2e/frames/hub-initial-state.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/frames.
    - expect: Page title is 'The Internet' and URL ends with /frames.
    - expect: Heading level 3 'Frames' is visible inside #content.
    - expect: #content contains exactly two links in order: 'Nested Frames' with href '/nested_frames' and 'iFrame' with href '/iframe'.
    - expect: #flash-messages is empty.
  2. Inspect the document and frame inventory.
    - expect: The page contains no iframe or frame elements.
    - expect: page.frames() has length 1 (only the main frame).
    - expect: 'Skip to content' links to '#content', the home link has aria-label 'The Internet: home', and footer links 'Elemental Selenium' and 'Sauce Labs' are visible.

#### 1.2. Hub links navigate to Nested Frames and iFrame and Back returns

**File:** `e2e/frames/hub-navigation.spec.ts`

**Steps:**
  1. Navigate to /frames and click the 'Nested Frames' link.
    - expect: URL becomes https://the-internet.herokuapp.com/nested_frames.
    - expect: page.frames() reports six frames: main ('', /nested_frames), frame-top (/frame_top), frame-bottom (/frame_bottom), frame-left (/frame_left), frame-middle (/frame_middle) and frame-right (/frame_right).
  2. Go back with page.goBack().
    - expect: URL returns to https://the-internet.herokuapp.com/frames and heading 'Frames' is visible.
  3. Click the 'iFrame' link.
    - expect: URL becomes https://the-internet.herokuapp.com/iframe.
    - expect: Heading level 3 'An iFrame containing the TinyMCE WYSIWYG Editor' is visible.
    - expect: page.frames() reports two frames: the main /iframe document and the editor frame named 'mce_0_ifr'.
  4. Go back with page.goBack().
    - expect: URL returns to https://the-internet.herokuapp.com/frames and heading 'Frames' is visible again.

### 2. Nested frames

**Seed:** `e2e/seed.spec.ts`

#### 2.1. Nested frameset structure and frame inventory

**File:** `e2e/frames/nested-structure.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/nested_frames and wait for the frames to load.
    - expect: Page title is '' (empty) and URL ends with /nested_frames.
    - expect: The main document contains a frameset with rows '50%,50%' and document.body.tagName is 'FRAMESET'.
    - expect: The main frameset has exactly two frame children: frame-top with src '/frame_top' and scrolling 'no', and frame-bottom with src '/frame_bottom' and scrolling 'no'.
    - expect: window.frames.length in the main document is 2.
  2. Inspect the top frame's document.
    - expect: frame-top's document contains a frameset with cols '33%,33%,33%' and three frame children in order: frame-left (/frame_left), frame-middle (/frame_middle), frame-right (/frame_right).
    - expect: page.frame({ name: 'frame-top' }).locator('frame').count() is 3.
  3. Inspect Playwright's frame list.
    - expect: page.frames() has length 6 in order: '', 'frame-top', 'frame-bottom', 'frame-left', 'frame-middle', 'frame-right'.
    - expect: frame-top and frame-bottom have the main frame as parent; frame-left, frame-middle and frame-right have frame-top as parent.
    - expect: URLs are /nested_frames (main), /frame_top, /frame_bottom, /frame_left, /frame_middle and /frame_right respectively.
    - expect: Neither the main frameset document nor frame-top's frameset document exposes readable body text (locating 'body' and reading innerText times out).

#### 2.2. Reading each nested frame's content by frame name

**File:** `e2e/frames/nested-read-by-name.spec.ts`

**Steps:**
  1. Navigate to /nested_frames and wait for the frameset and child frames to load.
    - expect: page.frame({ name: 'frame-left' }) is available.
  2. Read the body text of the left, middle, right and bottom frames.
    - expect: frame-left body text (trimmed) is 'LEFT'.
    - expect: frame-middle #content text is 'MIDDLE' and its body HTML is '<div id="content">MIDDLE</div>'.
    - expect: frame-right body text is 'RIGHT'.
    - expect: frame-bottom body text is 'BOTTOM'.
  3. Confirm the frames are same-origin from the main document.
    - expect: Evaluating document.querySelector('frame[name=frame-top]').contentDocument.querySelector('frame[name=frame-middle]').contentDocument.getElementById('content').textContent in the main frame returns 'MIDDLE'.

#### 2.3. Reaching nested frames with frame locators

**File:** `e2e/frames/nested-frame-locators.spec.ts`

**Steps:**
  1. Navigate to /nested_frames and wait for the frames to load.
    - expect: The top-level frame named 'frame-top' is reachable through page.frameLocator('frame[name="frame-top"]').
  2. Locate the nested child frames through frameLocator chains.
    - expect: page.frameLocator('frame[name="frame-top"]').frameLocator('frame[name="frame-middle"]').locator('#content') has text 'MIDDLE'.
    - expect: page.frameLocator('frame[name="frame-top"]').frameLocator('frame[name="frame-left"]').locator('body') has text 'LEFT'.
    - expect: page.frameLocator('frame[name="frame-top"]').frameLocator('frame[name="frame-right"]').locator('body') has text 'RIGHT'.
    - expect: page.frameLocator('frame[name="frame-bottom"]').locator('body') has text 'BOTTOM'.

#### 2.4. Frame endpoints render standalone when opened directly

**File:** `e2e/frames/direct-frame-urls.spec.ts`

**Steps:**
  1. Navigate directly to https://the-internet.herokuapp.com/frame_middle.
    - expect: URL ends with /frame_middle, page title is '' and page.frames() has length 1.
    - expect: Body text (trimmed) is 'MIDDLE' and #content text is 'MIDDLE'.
    - expect: No headings and no links are present.
  2. Navigate directly to https://the-internet.herokuapp.com/frame_bottom.
    - expect: Body text (trimmed) is 'BOTTOM' and page.frames() has length 1.
  3. Navigate directly to https://the-internet.herokuapp.com/frame_left, then to https://the-internet.herokuapp.com/frame_right.
    - expect: /frame_left body text (trimmed) is 'LEFT'.
    - expect: /frame_right body text (trimmed) is 'RIGHT'.

### 3. iFrame and TinyMCE editor

**Seed:** `e2e/seed.spec.ts`

#### 3.1. iFrame page loads TinyMCE inside iframe#mce_0_ifr

**File:** `e2e/frames/iframe-initial-state.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/iframe and wait for the editor to initialize.
    - expect: Page title is 'The Internet' and heading level 3 'An iFrame containing the TinyMCE WYSIWYG Editor' is visible.
    - expect: Exactly one iframe exists in the page: #mce_0_ifr with title 'Rich Text Area', no src attribute and frame name 'mce_0_ifr'.
    - expect: page.frames() has length 2: the main /iframe document and the editor frame whose URL is 'about:srcdoc'.
    - expect: #flash-messages is empty.
  2. Inspect the hidden textarea and the visible editor chrome.
    - expect: textarea#mce_0 has value 'Your content goes here.', computed display 'none' and aria-hidden='true'.
    - expect: window.tinymce is defined, tinymce.majorVersion is '6', tinymce.minorVersion is '8.6' (version string '6.8.6') and tinymce.activeEditor.id is 'mce_0'.
    - expect: The menubar shows 'File', 'Edit', 'View', 'Insert' and 'Format' and the status bar shows 'P'.
  3. Inspect the content inside the editor iframe.
    - expect: page.frameLocator('iframe').locator('body') has id 'tinymce', contenteditable='true' and aria-label 'Rich Text Area. Press ALT-0 for help.'.
    - expect: Editor body innerText is 'Your content goes here.' and innerHTML is '<p>Your content goes here.</p>'.
    - expect: tinymce.get('mce_0').getContent() returns '<p>Your content goes here.</p>'.

#### 3.2. Editing content inside the editor iframe via frameLocator

**File:** `e2e/frames/iframe-edit-content.spec.ts`

**Steps:**
  1. Navigate to /iframe and wait for the editor body to show 'Your content goes here.'.
    - expect: The editor body inside the iframe is visible and contains '<p>Your content goes here.</p>'.
  2. Use the frame locator for the iframe to fill its body with 'Filled by Playwright'.
    - expect: The editor body innerText becomes 'Filled by Playwright'.
    - expect: The editor body innerHTML becomes '<p>Filled by Playwright</p>'.
    - expect: tinymce.get('mce_0').getContent() returns '<p>Filled by Playwright</p>'.
    - expect: page.frame({ name: 'mce_0_ifr' }).locator('body').innerHTML() returns '<p>Filled by Playwright</p>'.
  3. Check the hidden textarea and URL after editing.
    - expect: textarea#mce_0 value remains the original 'Your content goes here.' (the textarea is not synced during editing).
    - expect: URL remains https://the-internet.herokuapp.com/iframe and #flash-messages is still empty.

#### 3.3. Reloading the iFrame page resets the editor content

**File:** `e2e/frames/iframe-reload-reset.spec.ts`

**Steps:**
  1. Navigate to /iframe, wait for the editor, fill the editor body inside the iframe with 'Filled by Playwright' and verify the body shows that text.
    - expect: Editor body innerText is 'Filled by Playwright' and innerHTML is '<p>Filled by Playwright</p>'.
  2. Reload the page (page.reload()) and wait for the editor to initialize again.
    - expect: page.frames() has length 2 and the iframe name is still 'mce_0_ifr'.
    - expect: There is still exactly one iframe (#mce_0_ifr).
    - expect: The editor body innerText is restored to 'Your content goes here.' and innerHTML to '<p>Your content goes here.</p>'.
