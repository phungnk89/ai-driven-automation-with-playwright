# Shifting Content Test Plan

## Application Overview

Test the Shifting Content pages at https://the-internet.herokuapp.com/shifting_content. The index page has document title 'The Internet' and heading h3 'Shifting Content', explains that elements shift a few pixels in either direction on each page load, and links to three variant pages: 'Example 1: Menu Element' → `/shifting_content/menu`, 'Example 2: An image' → `/shifting_content/image`, and 'Example 3: List' → `/shifting_content/list`. Query parameters on the index (observed with `?mode=menu&time=2&pixel_shift=100`) are ignored: the same three links render. An unknown subpath such as `/shifting_content/nope` returns 404. The three variants are separate paths whose helper text documents query parameters; the mechanics are driven by an injected style rule `.shift { position: relative; left: -Npx; }` (N defaults to 25) applied to an element with class `shift`. On the menu page (`/shifting_content/menu`, heading 'Shifting Content: Menu Element'), the variant is a `<ul>` of five links: Home (`/`), About (`/about/`), Contact Us (`/contact-us/`), Portfolio (`/portfolio/`), and Gallery (`/gallery/`, which has class `shift`). Only the Gallery link moves horizontally; the other four links keep fixed positions. Helper links point to `/shifting_content/menu?mode=random`, `?pixel_shift=100`, and `?mode=random&pixel_shift=100`. In a fresh browser session, consecutive loads alternate: first load computes `left: 0px` (Gallery unshifted), next load/reload computes `left: -25px` (Gallery 25px further left), then 0px again, and so on. `?pixel_shift=100` sets the shift distance to 100px: consecutive loads alternate between computed left '0px' and '-100px'; `?pixel_shift=25` behaves like the default (0px/-25px). `?pixel_shift=0`, `?pixel_shift=-50`, and non-numeric `?pixel_shift=abc` leave the Gallery link at computed left '0px' on repeated loads. `?mode=random` chooses randomly on each load between '0px' and '-25px' (or between '0px' and '-100px' when combined with `?pixel_shift=100`), so assertions must accept either allowed value rather than a fixed sequence. On the image page (`/shifting_content/image`, heading 'Shifting Content: Image'), the content is `<img class="shift" src="/img/avatar.jpg">` with no alt text, 200×200 natural size, and helper links for `?mode=random`, `?pixel_shift=100`, `?mode=random&pixel_shift=100`, and `?image_type=simple`. In a fresh session the image alternates on consecutive loads between computed left '0px' (x 156 at 1280px viewport) and '-25px' (x 131); waiting for the image to load is required before measuring (naturalWidth is 0 until loaded). `?pixel_shift=100` alternates 0px/-100px, `?mode=random` picks randomly, and `?image_type=simple` changes the source to `/img/avatars/Original-Facebook-Geek-Profile-Avatar-2.jpg` (natural size 267×269) while still shifting by 25px; `?image_type=simple&pixel_shift=100` combines the simple image with 0px/-100px shifts; invalid/negative/zero `pixel_shift` values leave left at '0px'. On the list page (`/shifting_content/list`, heading 'Shifting Content: List'), the content is not a `<ul>`/`<li>` list: it is a single `div.large-6.columns.large-centered` containing five text lines separated by `<br><br>` tags (10 `<br>` elements, no links). The five fixed lines are 'Important Information You're Looking For', 'Sed deleniti blanditiis odio laudantium.', 'Et numquam et aliquam.', 'Nesciunt autem eum odit fuga tempora deleniti.', and 'Vel aliquid dolores veniam enim nesciunt libero quaerat.' They are present on every load, but their order is shuffled randomly on each page load; the 'Important Information...' line was observed at positions 0 through 4 across reloads. Passing `?mode=random`, `?pixel_shift=100`, or `?mode=list` to the list page did not change its structure; the order still varied across loads. Navigating from the index to the menu variant adds a history entry and Back returns to the index. Reloading a variant page re-runs the server-side shift/randomization for that load. Playwright notes: for default/`pixel_shift` checks either assert computed `getComputedStyle(el).left` against the allowed set (e.g. `['0px', '-25px']`) or verify fresh-session alternation across consecutive loads (`0px` then `-25px`); for random mode only assert membership in the allowed set. When asserting x-coordinate changes, allow about 1px for font/rounding variation (or assert computed `left` exactly and use tolerance on `getBoundingClientRect().x`). Wait for images with `expect.poll(() => locator.evaluate(img => img.naturalWidth))` before measuring; read list lines via `locator('.example .large-6').evaluate(row => ...childNodes...)` or text splitting, not `getByRole('listitem')`. Each scenario starts from a fresh page load.

## Test Scenarios

### 1. Shifting Content

**Seed:** `e2e/seed.spec.ts`

#### 1.1. Index page content and links to the three variants

**File:** `e2e/shifting-content/shifting-content-index.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/shifting_content.
    - expect: Page title is 'The Internet' and heading 'Shifting Content' is visible.
    - expect: The explanatory paragraph about elements shifting a few pixels on each page load is visible.
    - expect: `#content` contains exactly three links: 'Example 1: Menu Element', 'Example 2: An image', and 'Example 3: List'.
    - expect: Their hrefs are '/shifting_content/menu', '/shifting_content/image', and '/shifting_content/list' respectively.
  2. Click 'Example 1: Menu Element'.
    - expect: URL becomes https://the-internet.herokuapp.com/shifting_content/menu.
    - expect: Heading 'Shifting Content: Menu Element' is visible.
  3. Return to https://the-internet.herokuapp.com/shifting_content and click 'Example 2: An image'.
    - expect: URL is https://the-internet.herokuapp.com/shifting_content/image and heading 'Shifting Content: Image' is visible.
  4. Return to https://the-internet.herokuapp.com/shifting_content and click 'Example 3: List'.
    - expect: URL is https://the-internet.herokuapp.com/shifting_content/list and heading 'Shifting Content: List' is visible.

#### 1.2. Index query parameters are ignored and unknown subpaths return 404

**File:** `e2e/shifting-content/shifting-content-ignored-params-404.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/shifting_content?mode=menu&time=2&pixel_shift=100.
    - expect: URL retains the query string.
    - expect: Heading is still 'Shifting Content' with the same three variant links.
    - expect: No image, menu list, or shifted list content appears on the index page.
  2. Navigate to https://the-internet.herokuapp.com/shifting_content/nope.
    - expect: Response status is 404.
    - expect: URL remains https://the-internet.herokuapp.com/shifting_content/nope.
    - expect: No 'Shifting Content' heading or variant links are present.

#### 1.3. Menu page structure and default alternating shift in a fresh session

**File:** `e2e/shifting-content/shifting-content-menu-default-shift.spec.ts`

**Steps:**
  1. Set viewport to 1280x800 and navigate to https://the-internet.herokuapp.com/shifting_content/menu (fresh session).
    - expect: Heading 'Shifting Content: Menu Element' is visible.
    - expect: Three helper links with text 'click here' point to `/shifting_content/menu?mode=random`, `/shifting_content/menu?pixel_shift=100`, and `/shifting_content/menu?mode=random&pixel_shift=100`.
    - expect: The menu list contains five links: Home (`/`), About (`/about/`), Contact Us (`/contact-us/`), Portfolio (`/portfolio/`), Gallery (`/gallery/`).
    - expect: Only Gallery has class `shift`.
    - expect: On this first load, computed `left` of the Gallery link is '0px' (unshifted).
  2. Reload the page in the same context.
    - expect: Computed `left` of the Gallery link becomes '-25px', and the Gallery link's x coordinate decreases by roughly 25px compared with the first load (allow ±1px rounding).
    - expect: The other four menu links keep their previous positions (x coordinates unchanged).
  3. Reload once more.
    - expect: Computed `left` of the Gallery link returns to '0px' and its x coordinate returns to the first-load position.
    - expect: All five menu links remain visible and unchanged in text/hrefs.

#### 1.4. Menu pixel_shift=100 changes the shift distance

**File:** `e2e/shifting-content/shifting-content-menu-pixel-shift.spec.ts`

**Steps:**
  1. In a fresh session with viewport 1280x800, navigate to https://the-internet.herokuapp.com/shifting_content/menu?pixel_shift=100.
    - expect: URL retains `?pixel_shift=100` and heading 'Shifting Content: Menu Element' is visible.
    - expect: The Gallery link has class `shift` and computes `left: 0px` on this first load.
  2. Reload the page.
    - expect: Gallery link computes `left: -100px` and its x coordinate decreases by roughly 100px compared with the first load (allow ±1px rounding).
    - expect: The other four menu links keep their original x coordinates.
  3. Reload again.
    - expect: Gallery link computes `left: 0px`, and the other four links are still unchanged.

#### 1.5. Menu zero, negative, and non-numeric pixel_shift values produce no shift

**File:** `e2e/shifting-content/shifting-content-menu-invalid-shift.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/shifting_content/menu?pixel_shift=0.
    - expect: Gallery link has class `shift` and computed `left` is '0px'; record its x coordinate.
    - expect: Reloading twice keeps computed `left` at '0px' and the Gallery x coordinate unchanged.
  2. Navigate to https://the-internet.herokuapp.com/shifting_content/menu?pixel_shift=-50.
    - expect: Heading 'Shifting Content: Menu Element' is visible and Gallery computes `left: 0px`.
    - expect: Reloading twice keeps computed `left` at '0px' and the Gallery x coordinate unchanged.
  3. Navigate to https://the-internet.herokuapp.com/shifting_content/menu?pixel_shift=abc.
    - expect: Gallery computes `left: 0px`.
    - expect: Reloading twice keeps computed `left` at '0px' and all five menu links remain present.
  4. Control: navigate to https://the-internet.herokuapp.com/shifting_content/menu?pixel_shift=25.
    - expect: On the first load Gallery computes `left: 0px`; after a reload it computes `left: -25px` (equivalent to the default distance).

#### 1.6. Menu mode=random chooses a shift within the allowed range per load

**File:** `e2e/shifting-content/shifting-content-menu-random-mode.spec.ts`

**Steps:**
  1. In a fresh session navigate to https://the-internet.herokuapp.com/shifting_content/menu?mode=random.
    - expect: Heading 'Shifting Content: Menu Element' is visible and the Gallery link has class `shift`.
  2. Load/reload the page eight times, reading computed `left` of the Gallery link each time.
    - expect: Every reading is either '0px' or '-25px' (never any other value).
    - expect: On every load the other four menu links (Home, About, Contact Us, Portfolio) remain present with unchanged hrefs and text, and only Gallery has class `shift`.
  3. Navigate to https://the-internet.herokuapp.com/shifting_content/menu?mode=random&pixel_shift=100 and load/reload it six times.
    - expect: Every reading of the Gallery link's computed `left` is either '0px' or '-100px'.
    - expect: When the reading is '-100px', the Gallery x coordinate is roughly 100px less than when the reading is '0px' (allow ±1px rounding).

#### 1.7. Image page structure and default alternating shift

**File:** `e2e/shifting-content/shifting-content-image-default-shift.spec.ts`

**Steps:**
  1. Set viewport to 1280x800 and navigate to https://the-internet.herokuapp.com/shifting_content/image (fresh session).
    - expect: Heading 'Shifting Content: Image' is visible.
    - expect: Helper links point to `/shifting_content/image?mode=random`, `?pixel_shift=100`, `?mode=random&pixel_shift=100`, and `?image_type=simple`.
    - expect: `.example img` exists with class `shift`, src '/img/avatar.jpg', empty alt text.
  2. Wait for the image to load and inspect it.
    - expect: Image is visible and loaded (`naturalWidth` 200, `naturalHeight` 200, `complete` true).
    - expect: On this first load the image computes `left: 0px` with x coordinate X.
  3. Reload the page (wait for load each time).
    - expect: Image computes `left: -25px` and its x coordinate is X minus 25.
    - expect: Image remains loaded at natural size 200×200.
  4. Reload once more.
    - expect: Image computes `left: 0px` and its x coordinate returns to X.

#### 1.8. Image query parameters: pixel_shift, mode, image_type=simple, and invalid values

**File:** `e2e/shifting-content/shifting-content-image-params.spec.ts`

**Steps:**
  1. In a fresh session navigate to https://the-internet.herokuapp.com/shifting_content/image?pixel_shift=100, wait for the image, and record x.
    - expect: Image is `/img/avatar.jpg` with computed `left` '0px' on the first load.
    - expect: After a reload, image computes `left: -100px` and its x coordinate is roughly 100px less (allow ±1px rounding); a further reload returns it to '0px'.
  2. Navigate to https://the-internet.herokuapp.com/shifting_content/image?image_type=simple and wait for the image.
    - expect: Image src becomes '/img/avatars/Original-Facebook-Geek-Profile-Avatar-2.jpg' with natural size 267×269.
    - expect: Image still has class `shift`; first load computes `left: 0px`, and after reload computes `left: -25px`.
  3. Navigate to https://the-internet.herokuapp.com/shifting_content/image?image_type=simple&pixel_shift=100, wait for the image, and check consecutive loads.
    - expect: Image src is the simple-image URL and computed `left` is either '0px' or '-100px' on each load.
  4. Navigate to https://the-internet.herokuapp.com/shifting_content/image?pixel_shift=abc and check three consecutive loads.
    - expect: Image computes `left: 0px` on all three loads and remains the default '/img/avatar.jpg' image.

#### 1.9. List page uses br-separated lines with randomized order on each load

**File:** `e2e/shifting-content/shifting-content-list-random-order.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/shifting_content/list.
    - expect: Heading 'Shifting Content: List' is visible and the explanatory paragraph about dynamic content is visible.
    - expect: There are no `ul`, `li`, or `a` elements inside `#content`.
    - expect: The content row `.example .large-6` contains 10 `<br>` elements and five text lines separated by `<br><br>`.
  2. Read the five non-empty text lines from the row's child text nodes.
    - expect: The set of lines is exactly: 'Important Information You're Looking For', 'Sed deleniti blanditiis odio laudantium.', 'Et numquam et aliquam.', 'Nesciunt autem eum odit fuga tempora deleniti.', 'Vel aliquid dolores veniam enim nesciunt libero quaerat.'.
    - expect: Each line appears exactly once and 'Important Information You're Looking For' appears once.
  3. Reload the list page six times and record the ordered line list each time.
    - expect: Every load contains all five lines exactly once (same set), in a shuffled order.
    - expect: The order is not identical on every load (observed 'Important Information You're Looking For' at varying positions 0 through 4 across loads).
  4. Navigate to https://the-internet.herokuapp.com/shifting_content/list?mode=random&pixel_shift=100.
    - expect: Heading 'Shifting Content: List' is still visible and the structure remains the same five `<br>`-separated lines with no `ul`/`li`/links; only the line order varies per load.
