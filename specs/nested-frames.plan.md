# Nested Frames Test Plan

## Application Overview

Test the Nested Frames page at https://the-internet.herokuapp.com/nested_frames (slug: `nested-frames`). The page returns HTTP 200 and its main document is a `<frameset rows="50%,50%" frameborder="1">` with no `<body>` and no `<title>` (so `page.title()` is the empty string). The top-level document defines two `<frame>` elements: `name="frame-top"` loading `/frame_top` and `name="frame-bottom"` loading `/frame_bottom`. The `/frame_top` document is itself a nested `<frameset cols="33%,33%,33%" name="frameset-middle">` with three `<frame>` elements: `name="frame-left"` loading `/frame_left`, `name="frame-middle"` loading `/frame_middle`, and `name="frame-right"` loading `/frame_right`. `frame-bottom` is a direct child of the main frameset (a sibling of `frame-top`), not a child of `frame-top`.

Live-verified in headless Chromium: `page.frames()` returns 6 frames. The main frame has name `""` and URL `/nested_frames`; its children are `frame-top` (`/frame_top`) and `frame-bottom` (`/frame_bottom`); `frame-top` has children `frame-left` (`/frame_left`), `frame-middle` (`/frame_middle`), and `frame-right` (`/frame_right`). Content is plain text: `frame-left` body text `LEFT`, `frame-middle` contains `<div id="content">MIDDLE</div>` (body text `MIDDLE`), `frame-right` body text `RIGHT`, and `frame-bottom` body text `BOTTOM`. The main frame and `frame-top` have no `<body>` element (`locator('body').count()` is 0), so locators like `page.locator('body')` time out on those documents. The main document has 2 `<frame>` elements; `frame-top` has 3. Navigating directly to `/frame_top` returns HTTP 200 and renders 4 frames (its own document plus `frame-left`, `frame-middle`, `frame-right`). There are no headings, buttons, or links in any frame.

Playwright notes (live-verified unless marked API guidance): the `Frame` API `page.frame({ name: 'frame-middle' })` resolves the nested frame by its `name` attribute and `frame.parentFrame()` returns the parent `Frame` (`frame-top` for the three inner frames, main frame for `frame-top` and `frame-bottom`). The `FrameLocator` API works by chaining: `page.frameLocator('frame[name="frame-top"]').frameLocator('frame[name="frame-middle"]').locator('#content')` yields `"MIDDLE"`; `frame-left`, `frame-right`, and `frame-bottom` are addressed the same way (`page.frameLocator('frame[name="frame-bottom"]').locator('body')` yields `"BOTTOM"`). Regular `page.locator(...)`/`page.getByText(...)` calls only search the main frame and do NOT pierce into child frames; use `page.frame(...)` or `page.frameLocator(...)` for frame content. A frame locator waits for the frame and its content to load, and assertions on them auto-wait. Each scenario starts from a fresh navigation to `/nested_frames` (or `/frame_top` where specified).

## Test Scenarios

### 1. Frameset structure and frame content

**Seed:** `e2e/seed.spec.ts`

#### 1.1. Initial frameset structure and frame inventory

**File:** `e2e/nested-frames/initial-frameset.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/nested_frames.
    - expect: The response status is 200.
    - expect: The document title is empty (`page.title()` is `""`).
    - expect: `page.frames()` returns 6 frames.
  2. Inspect the names, URLs and parents of all frames.
    - expect: The main frame has name `""` and URL `https://the-internet.herokuapp.com/nested_frames`.
    - expect: `frame-top` has URL `https://the-internet.herokuapp.com/frame_top` and its parent is the main frame.
    - expect: `frame-bottom` has URL `https://the-internet.herokuapp.com/frame_bottom` and its parent is the main frame.
    - expect: `frame-left`, `frame-middle`, and `frame-right` have URLs `/frame_left`, `/frame_middle`, and `/frame_right` and their parent is the `frame-top` frame.
  3. Count `<frame>` elements in the main document and in `frame-top`.
    - expect: The main frame contains exactly 2 `<frame>` elements (`frame-top` and `frame-bottom`).
    - expect: The `frame-top` frame contains exactly 3 `<frame>` elements (`frame-left`, `frame-middle`, `frame-right`).
    - expect: The main frame has no `<body>` element (`page.locator('body').count()` is 0).

#### 1.2. Top-level frames expose the expected child structure

**File:** `e2e/nested-frames/top-level-frames.spec.ts`

**Steps:**
  1. Navigate to /nested_frames and resolve `page.frame({ name: 'frame-top' })` and `page.frame({ name: 'frame-bottom' })`.
    - expect: Both frames resolve to non-null frames.
    - expect: `frame-top` has exactly 3 child frames named `frame-left`, `frame-middle`, and `frame-right` in that order.
    - expect: `frame-bottom` has zero child frames.
  2. Inspect the documents of `frame-top` and `frame-bottom`.
    - expect: `frame-top` has no `<body>` element.
    - expect: `frame-bottom` has url `https://the-internet.herokuapp.com/frame_bottom`.
    - expect: Locating `body` in `frame-bottom` yields the text `BOTTOM`.

#### 1.3. Read the left and right frames

**File:** `e2e/nested-frames/left-right-frames.spec.ts`

**Steps:**
  1. Navigate to /nested_frames and resolve `page.frame({ name: 'frame-left' })`.
    - expect: The frame resolves and its URL is `https://the-internet.herokuapp.com/frame_left`.
    - expect: The body text of `frame-left` is `LEFT`.
    - expect: No `#content` element exists in `frame-left`.
  2. Resolve `page.frame({ name: 'frame-right' })`.
    - expect: The frame URL is `https://the-internet.herokuapp.com/frame_right`.
    - expect: The body text of `frame-right` is `RIGHT`.
    - expect: No `#content` element exists in `frame-right`.

#### 1.4. Read the middle frame through its content element

**File:** `e2e/nested-frames/middle-frame.spec.ts`

**Steps:**
  1. Navigate to /nested_frames and resolve `page.frame({ name: 'frame-middle' })`.
    - expect: The frame URL is `https://the-internet.herokuapp.com/frame_middle`.
  2. Locate `#content` inside the middle frame.
    - expect: Exactly one `#content` element is present and visible.
    - expect: The `#content` text is `MIDDLE`.
    - expect: The middle frame body text is `MIDDLE`.
    - expect: `frame-left` and `frame-right` do not contain `#content`.

#### 1.5. Chained frameLocator reaches each nested frame

**File:** `e2e/nested-frames/chained-frame-locator.spec.ts`

**Steps:**
  1. Navigate to /nested_frames.
    - expect: The page is loaded and frame locators are available.
  2. Use a chained frameLocator from the top document to each nested frame.
    - expect: `page.frameLocator('frame[name="frame-top"]').frameLocator('frame[name="frame-middle"]').locator('#content')` contains `MIDDLE`.
    - expect: `page.frameLocator('frame[name="frame-top"]').frameLocator('frame[name="frame-left"]').locator('body')` contains `LEFT`.
    - expect: `page.frameLocator('frame[name="frame-top"]').frameLocator('frame[name="frame-right"]').locator('body')` contains `RIGHT`.
  3. Use a single-level frameLocator for the bottom frame.
    - expect: `page.frameLocator('frame[name="frame-bottom"]').locator('body')` contains `BOTTOM`.

#### 1.6. The bottom frame is a sibling of frame-top, not its child

**File:** `e2e/nested-frames/bottom-frame-sibling.spec.ts`

**Steps:**
  1. Navigate to /nested_frames.
    - expect: The page is loaded.
  2. Check the parent relationship of `frame-bottom` using the Frame API.
    - expect: `page.frame({ name: 'frame-bottom' }).parentFrame()` is the main frame.
    - expect: `page.frame({ name: 'frame-top' }).childFrames()` contains only `frame-left`, `frame-middle`, and `frame-right`, not `frame-bottom`.
  3. Try to find the bottom frame inside `frame-top` with a frameLocator.
    - expect: `page.frameLocator('frame[name="frame-top"]').frameLocator('frame[name="frame-bottom"]').locator('body').count()` is 0.
    - expect: The bottom frame content is reachable directly from the main document via `page.frameLocator('frame[name="frame-bottom"]').locator('body')` as `BOTTOM`.

#### 1.7. Direct navigation to /frame_top renders its three child frames

**File:** `e2e/nested-frames/direct-frame-top.spec.ts`

**Steps:**
  1. Navigate directly to https://the-internet.herokuapp.com/frame_top.
    - expect: The response status is 200.
    - expect: The document title is empty.
    - expect: `page.frames()` returns 4 frames (the main frameset document plus `frame-left`, `frame-middle`, `frame-right`).
  2. Inspect the child frames of this directly loaded frameset.
    - expect: Child frame names are `frame-left`, `frame-middle`, and `frame-right`.
    - expect: `frame-left` body text is `LEFT`, `frame-middle` `#content` text is `MIDDLE`, and `frame-right` body text is `RIGHT`.
    - expect: No frame named `frame-top` or `frame-bottom` exists on this page.

#### 1.8. Locators on the main page do not cross frame boundaries

**File:** `e2e/nested-frames/main-page-does-not-pierce-frames.spec.ts`

**Steps:**
  1. Navigate to /nested_frames.
    - expect: The page URL is https://the-internet.herokuapp.com/nested_frames.
  2. Query for body content and frame text using ordinary page locators.
    - expect: `page.locator('body').count()` is 0 (the main document is a frameset).
    - expect: `page.getByText('MIDDLE').count()` is 0.
    - expect: `page.getByText('LEFT').count()` is 0.
    - expect: `page.getByText('RIGHT').count()` is 0.
    - expect: `page.getByText('BOTTOM').count()` is 0.
  3. Confirm the same texts are found when searching the child frames.
    - expect: `MIDDLE` is found in `frame-middle`, `LEFT` in `frame-left`, `RIGHT` in `frame-right`, and `BOTTOM` in `frame-bottom`.
