# Broken Images Test Plan

## Application Overview

Test the Broken Images page at https://the-internet.herokuapp.com/broken_images. The page title is 'The Internet' and the main content (#content) contains a single `.example` block with heading level 3 'Broken Images' and no paragraphs, followed by three unlabelled `<img>` elements in this order: `<img src="asdf.jpg">`, `<img src="hjkl.jpg">`, and `<img src="img/avatar-blank.jpg">`. None of the three images has an `alt`, `id`, or `class` attribute. An inline style block inside #content sets `img { width: 120px; height: 90px; }` for every image on the page, so each content image is rendered in a 120x90 CSS border box laid out horizontally on one row (inline-block). The page also has the standard template chrome: a hidden-by-CSS `<nav aria-label="Source code">` containing `<img src="/img/forkme_right_sauce.svg" alt="Fork me on GitHub">` (the nav has computed display:none, so the image has a 0x0 bounding box and is not visible), link 'Skip to content' (href '#content'), link 'The Internet: home' (href '/', aria-label 'The Internet: home'), and footer links 'Elemental Selenium' (https://elementalselenium.com/, target _blank) and 'Sauce Labs' (https://saucelabs.com/, target _blank).

Live behavior: requests for /asdf.jpg and /hjkl.jpg return HTTP 404, and those images finish with `complete === true`, `naturalWidth === 0`, `naturalHeight === 0` (the browser renders its broken-image state inside the CSS box). The request for /img/avatar-blank.jpg returns HTTP 200 and the image finishes with `naturalWidth === 160`, `naturalHeight === 160` (and `complete === true`) although CSS scales its box to 120x90; /img/forkme_right_sauce.svg returns HTTP 200 with natural size 149x149. The broken images are not links and do not react to clicks; they simply remain broken. Reloading repeats the same GET requests (two 404 responses and the avatar 200) and the same final state; the 404s are also reported as resource errors in the browser console. Because the three content images have no alt text, `page.getByRole('img')` matches exactly the three visible content images (the hidden fork-me image is excluded) and each has an empty accessible name; `page.locator('img')` matches 4 elements (including the hidden fork-me image), so tests should scope to `.example img` or `img[src="..."]`.

Playwright notes: image loading is asynchronous, so assert `naturalWidth`/`naturalHeight` with `expect.poll` or after the page 'load' event has fired; check HTTP statuses by listening for responses or awaiting `page.waitForResponse` for the image URLs when navigating/reloading. `getByAltText` cannot locate the content images because they have no alt attributes; use the `src` attribute or `.example img` with `nth()`. `toHaveJSProperty('complete', true)` and `evaluate(img => img.naturalWidth)` are reliable, while visibility checks alone are not sufficient because broken images still have a 120x90 box. Every scenario starts from a fresh page load of /broken_images.

## Test Scenarios

### 1. Page Structure and Image Markup

**Seed:** `e2e/seed.spec.ts`

#### 1.1. Initial page structure and headings

**File:** `e2e/broken-images/initial-state.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/broken_images.
    - expect: The page URL is https://the-internet.herokuapp.com/broken_images and the page title is 'The Internet'.
    - expect: Heading level 3 'Broken Images' is visible inside #content.
    - expect: The #content region contains no paragraph elements.
    - expect: The footer text 'Powered by Elemental Selenium and Sauce Labs' is visible.
  2. Inspect the header and footer links.
    - expect: Link 'Skip to content' has href '#content'.
    - expect: Link 'The Internet: home' has href '/' and aria-label 'The Internet: home'.
    - expect: Link 'Elemental Selenium' has href 'https://elementalselenium.com/' and target '_blank'.
    - expect: Link 'Sauce Labs' has href 'https://saucelabs.com/' and target '_blank'.

#### 1.2. Three content images use the expected sources and have no alt text

**File:** `e2e/broken-images/content-image-markup.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/broken_images and inspect the images inside `.example`.
    - expect: Exactly three images exist inside `.example`.
    - expect: Their src attributes are, in DOM order, 'asdf.jpg', 'hjkl.jpg', and 'img/avatar-blank.jpg'.
    - expect: None of the three images has an alt attribute, id, or class.
  2. Inspect all images on the page with `page.locator('img')` and check the GitHub fork-me image.
    - expect: Four img elements exist in the DOM in total.
    - expect: The fourth is `img[alt="Fork me on GitHub"]` with src '/img/forkme_right_sauce.svg', located inside the `<nav aria-label="Source code">`.
    - expect: All `.example img` elements match via `img[src="asdf.jpg"]`, `img[src="hjkl.jpg"]`, and `img[src="img/avatar-blank.jpg"]`.

#### 1.3. Fork-me GitHub image is present in the DOM but hidden

**File:** `e2e/broken-images/hidden-fork-me-image.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/broken_images and locate `img[alt="Fork me on GitHub"]`.
    - expect: The image exists in the DOM with src '/img/forkme_right_sauce.svg' and is complete.
    - expect: Its ancestor `<nav aria-label="Source code">` has computed display 'none'.
    - expect: The image is not visible: its bounding box is 0x0 and Playwright `isVisible()` returns false.
    - expect: `page.locator('img').count()` is 4 while `page.locator('.example img').count()` is 3.

### 2. Broken and Loaded Image Behavior

**Seed:** `e2e/seed.spec.ts`

#### 2.1. Two broken images fail to load while the avatar image loads

**File:** `e2e/broken-images/load-state.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/broken_images and wait for the page 'load' event.
    - expect: All three `.example img` elements report complete === true.
  2. Read naturalWidth and naturalHeight for each `.example img` element.
    - expect: img[src="asdf.jpg"] has naturalWidth 0 and naturalHeight 0.
    - expect: img[src="hjkl.jpg"] has naturalWidth 0 and naturalHeight 0.
    - expect: img[src="img/avatar-blank.jpg"] has naturalWidth 160 and naturalHeight 160 (naturalWidth greater than 0), proving it loaded successfully.

#### 2.2. Broken image requests return 404 and the valid images return 200

**File:** `e2e/broken-images/network-statuses.spec.ts`

**Steps:**
  1. Attach a response listener for image requests, then navigate to https://the-internet.herokuapp.com/broken_images and wait for the load event.
    - expect: A GET request for https://the-internet.herokuapp.com/asdf.jpg returns HTTP 404.
    - expect: A GET request for https://the-internet.herokuapp.com/hjkl.jpg returns HTTP 404.
    - expect: A GET request for https://the-internet.herokuapp.com/img/avatar-blank.jpg returns HTTP 200.
    - expect: A GET request for https://the-internet.herokuapp.com/img/forkme_right_sauce.svg returns HTTP 200.

#### 2.3. Broken images keep their 120x90 CSS layout boxes

**File:** `e2e/broken-images/css-layout-boxes.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/broken_images and read the bounding boxes of the three `.example img` elements.
    - expect: img[src="asdf.jpg"] has a bounding box of width 120 and height 90.
    - expect: img[src="hjkl.jpg"] has a bounding box of width 120 and height 90.
    - expect: img[src="img/avatar-blank.jpg"] has a bounding box of width 120 and height 90 (natural 160x160 scaled by the page CSS).
  2. Compare the vertical positions of the three images.
    - expect: All three images share the same top coordinate and sit side by side on one row in DOM order (asdf.jpg left of hjkl.jpg, left of avatar-blank.jpg), each with a non-zero width and height.

#### 2.4. Broken images remain broken across reload while the avatar stays loaded

**File:** `e2e/broken-images/reload-state.spec.ts`

**Steps:**
  1. Attach a response listener, navigate to https://the-internet.herokuapp.com/broken_images and wait for load.
    - expect: asdf.jpg and hjkl.jpg return HTTP 404 and img/avatar-blank.jpg returns HTTP 200.
  2. Reload the page (page.reload()) and wait for the load event and the image responses.
    - expect: The reload re-requests /asdf.jpg (404), /hjkl.jpg (404), and /img/avatar-blank.jpg (200).
    - expect: After reload, img[src="asdf.jpg"] and img[src="hjkl.jpg"] still have naturalWidth 0 and complete === true.
    - expect: After reload, img[src="img/avatar-blank.jpg"] still has naturalWidth 160 and complete === true.

#### 2.5. Broken images are non-interactive while page links still work

**File:** `e2e/broken-images/non-interactive-images.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/broken_images and click on img[src="asdf.jpg"], then on img[src="hjkl.jpg"].
    - expect: No navigation or dialog occurs; the page URL remains https://the-internet.herokuapp.com/broken_images.
    - expect: Heading 'Broken Images' remains visible and neither image is wrapped in a link.
  2. Click the 'The Internet: home' link, then navigate back to /broken_images.
    - expect: After clicking home, the URL is https://the-internet.herokuapp.com/ and heading level 1 'Welcome to the-internet' is visible.
    - expect: After navigating back to /broken_images, heading 'Broken Images' is visible and the first two images are still unloaded (naturalWidth 0).

#### 2.6. Content images are exposed with role img and empty accessible names

**File:** `e2e/broken-images/accessibility-names.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/broken_images and query `page.getByRole('img')`.
    - expect: getByRole('img') matches exactly 3 elements (the three content images); the hidden fork-me image is not included.
    - expect: Each matched image has an empty accessible name (no alt text), and `page.getByAltText('Fork me on GitHub')` does not find any visible element.
    - expect: The three matched images correspond in order to src 'asdf.jpg', 'hjkl.jpg', and 'img/avatar-blank.jpg'.
