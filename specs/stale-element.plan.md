# Stale Element Test Plan

## Application Overview

Test the Stale Element page at https://the-internet.herokuapp.com/stale_element (slug: `stale-element`). The page returns HTTP 200, is titled "The Internet", and shows heading level 3 "Stale Element" inside `#content .example` (no `h4` headings). The explanatory paragraph reads: "The list below is thrown away and drawn again: when you click the button, and every few seconds if you turn on the timer (`?interval=` in milliseconds, e.g. `/stale_element?interval=2000`). The items look the same, but they are new elements, so a reference to an old one is stale." The inline example is a link with text `/stale_element?interval=2000` and `href="/stale_element?interval=2000"`.

The page elements are:
- Button `button#rerender.button[type=button]` with text "Rebuild the list" (always enabled).
- A single `ul#items` (no class attribute) containing three `li.item` elements with `data-index="1"`, `data-index="2"`, `data-index="3"` and texts "Item 1", "Item 2", "Item 3" in that order.
- `p#render-count` with initial text "Rebuilt 0 times".
- `p#timer-status` with initial text "Timer: off".

Live-verified rebuild mechanics (inline script):
- Every rebuild (manual click or timer tick) does `list.cloneNode(false)` to create a new empty `ul`, appends three freshly created `li` elements (same class `item`, same `data-index` 1–3, same text "Item 1"/"Item 2"/"Item 3"), replaces the old `ul#items` with the new one via `replaceChild`, increments an in-memory counter, and writes `#render-count` as `Rebuilt N time` when N is 1 and `Rebuilt N times` otherwise (observed "Rebuilt 0 times", "Rebuilt 1 time", "Rebuilt 2 times", "Rebuilt 3 times").
- The visible items never change, but every rebuild replaces the whole list node and all list items with new DOM nodes.

Timer mode via the `interval` query parameter (live-verified):
- On load the script reads `new URLSearchParams(location.search).get('interval')`. If the value is non-empty, matches `/^\d+$/`, and `parseInt(value, 10) >= 500`, it starts `setInterval(rebuild, parseInt(value, 10))` and sets `#timer-status` to `Timer: every <raw interval value> ms`. `#render-count` still starts at "Rebuilt 0 times" and increments on each tick.
- Observed accepted values: `?interval=500` -> "Timer: every 500 ms" (render-count reached "Rebuilt 2 times" in ~1.3 s); `?interval=1000` -> "Timer: every 1000 ms" ("Rebuilt 2 times" after ~2.4 s); `?interval=2000` -> "Timer: every 2000 ms" ("Rebuilt 1 time" after ~2.5 s); `?interval=0500` -> "Timer: every 0500 ms" (raw value preserved in the text, 500 ms interval); `?interval=6000` -> "Timer: every 6000 ms".
- Observed rejected values (timer stays off, `#timer-status` is "Timer: off", `#render-count` stays "Rebuilt 0 times" after waiting): `499`, `0`, `-1000`, `abc`, `500.5`, empty value (`?interval=`). `?interval` with no value is also treated as off. 500 ms is the minimum accepted interval.
- Manual rebuilds and timer rebuilds share the same counter: clicking "Rebuild the list" with `?interval=2000` immediately incremented `#render-count` to "Rebuilt 1 time".
- Reloading clears the counter: reloading `/stale_element` restores "Rebuilt 0 times" and "Timer: off". Reloading `/stale_element?interval=2000` resets the counter to "Rebuilt 0 times" and restarts the timer (timer text becomes "Timer: every 2000 ms" again). Navigating to `/stale_element` without the query parameter turns the timer off.

Live-verified stale reference behavior:
- After a rebuild, an `ElementHandle` captured for the old `ul#items` or an old `li.item` is detached: `handle.isVisible()` returns `false` (it does not throw), `handle.textContent()` on the detached `li` still returns "Item 1", and `handle.click({ timeout: 1000 })` rejects with an error whose message contains "Element is not attached to the DOM" (observed "elementHandle.click: Element is not attached to the DOM"). Fresh locator queries such as `page.locator('#items li')` resolve the newly created list normally.

Playwright notes: prefer Playwright locators (which re-resolve on every action) for interactions and assertions; use an explicit `elementHandle()` (or `page.$`) only when a scenario verifies stale/detached behavior. When the timer is active, exact rebuild counts are timing-dependent: assert ranges or poll (e.g. `expect.poll` or `expect(locator).not.toHaveText('Rebuilt 0 times')` with a timeout of a few seconds) rather than exact values, and use `?interval=6000` when a deterministic manual count is needed with the timer text enabled. Each scenario starts from a fresh navigation to /stale_element or /stale_element?interval=<value>.

## Test Scenarios

### 1. Manual list rebuilds

**Seed:** `e2e/seed.spec.ts`

#### 1.1. Initial page state

**File:** `e2e/stale-element/initial-state.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/stale_element (baseURL + /stale_element).
    - expect: Page title is "The Internet".
    - expect: Heading level 3 "Stale Element" is visible.
    - expect: The explanatory paragraph mentions "thrown away and drawn again" and "a reference to an old one is stale".
    - expect: The paragraph contains a link with text "/stale_element?interval=2000" and `href="/stale_element?interval=2000"`.
    - expect: URL has no query string.
  2. Inspect the button and list.
    - expect: Button `#rerender` is visible, enabled, has `type="button"` and text "Rebuild the list".
    - expect: Exactly one `ul#items` exists and it has no class attribute.
    - expect: `#items li` count is 3.
    - expect: The three items have class "item", `data-index` values "1", "2", "3", and texts "Item 1", "Item 2", "Item 3" in order.
  3. Inspect the status texts.
    - expect: `#render-count` text is "Rebuilt 0 times".
    - expect: `#timer-status` text is "Timer: off".

#### 1.2. Rebuilding the list once updates the counter with singular wording

**File:** `e2e/stale-element/rebuild-once.spec.ts`

**Steps:**
  1. Navigate to /stale_element.
    - expect: `#render-count` is "Rebuilt 0 times" and `#timer-status` is "Timer: off".
  2. Click the "Rebuild the list" button (`#rerender`).
    - expect: `#render-count` becomes "Rebuilt 1 time" (singular "time", not "times").
    - expect: `#items li` still has 3 items with texts "Item 1", "Item 2", "Item 3" and `data-index` "1", "2", "3".
    - expect: The page still has exactly one `ul#items` (no duplicate lists).
    - expect: `#timer-status` is still "Timer: off".
    - expect: `#rerender` remains visible and enabled.

#### 1.3. Repeated rebuilds increment the counter and recreate identical items

**File:** `e2e/stale-element/repeated-rebuilds.spec.ts`

**Steps:**
  1. Navigate to /stale_element.
    - expect: `#render-count` is "Rebuilt 0 times".
  2. Click "Rebuild the list" three times, asserting after each click.
    - expect: After click 1: `#render-count` is "Rebuilt 1 time".
    - expect: After click 2: `#render-count` is "Rebuilt 2 times".
    - expect: After click 3: `#render-count` is "Rebuilt 3 times".
  3. Check the list after the third rebuild.
    - expect: `#items` is a single `ul` and `#items li` count is 3.
    - expect: Item texts are "Item 1", "Item 2", "Item 3" with `data-index` "1", "2", "3" and class "item".
    - expect: `#timer-status` is still "Timer: off".
  4. Click "Rebuild the list" three more times.
    - expect: `#render-count` becomes "Rebuilt 6 times".
    - expect: The list still contains exactly 3 items with the same texts and attributes.

#### 1.4. Element handles from before a rebuild are detached after the list is rebuilt

**File:** `e2e/stale-element/detached-handles-after-rebuild.spec.ts`

**Steps:**
  1. Navigate to /stale_element.
    - expect: `#render-count` is "Rebuilt 0 times".
  2. Capture an `ElementHandle` for `#items` (`ulHandle`) and an `ElementHandle` for the first `li.item` (`liHandle`) via `elementHandle()` / `page.$`.
    - expect: `ulHandle.isVisible()` is true.
    - expect: `liHandle.isVisible()` is true and `liHandle.textContent()` is "Item 1".
  3. Click the "Rebuild the list" button.
    - expect: `#render-count` becomes "Rebuilt 1 time".
    - expect: `ulHandle.isVisible()` returns false (the old list node is detached).
    - expect: `liHandle.isVisible()` returns false (the old item node is detached).
    - expect: `liHandle.textContent()` still returns "Item 1" from the detached node.
    - expect: Awaiting `liHandle.click({ timeout: 1000 })` rejects with an error message containing "Element is not attached to the DOM".
  4. Use fresh locators to inspect the rebuilt list.
    - expect: `page.locator('#items li')` has count 3 with texts "Item 1", "Item 2", "Item 3".
    - expect: The first fresh item's `data-index` is "1" and its class is "item".
    - expect: `#rerender` is still clickable and clicking it again shows "Rebuilt 2 times".

### 2. Timer mode (?interval query parameter)

**Seed:** `e2e/seed.spec.ts`

#### 2.1. Enabling the timer with ?interval=2000 rebuilds the list automatically

**File:** `e2e/stale-element/timer-2000ms.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/stale_element?interval=2000.
    - expect: `#timer-status` text is "Timer: every 2000 ms".
    - expect: `#render-count` text is "Rebuilt 0 times" on load.
    - expect: `#items li` count is 3 with texts "Item 1", "Item 2", "Item 3".
  2. Wait for the counter to change without clicking anything (poll with a timeout of ~5 s; observed "Rebuilt 1 time" after ~2.5 s).
    - expect: `#render-count` is no longer "Rebuilt 0 times".
    - expect: `#render-count` matches /^Rebuilt [1-9]\d* times?$/ (do not assert an exact count while the timer is running).
    - expect: `#items` still contains exactly 3 items with texts "Item 1", "Item 2", "Item 3" and `data-index` "1", "2", "3".
    - expect: `#rerender` is still visible and enabled.

#### 2.2. The minimum interval of 500 ms rebuilds repeatedly

**File:** `e2e/stale-element/timer-minimum-500ms.spec.ts`

**Steps:**
  1. Navigate to /stale_element?interval=500.
    - expect: `#timer-status` text is "Timer: every 500 ms".
    - expect: `#items li` count is 3.
  2. Poll the number parsed from `#render-count` ("Rebuilt N time(s)") until it reaches at least 2 (timeout ~4 s; observed "Rebuilt 2 times" after ~1.3 s).
    - expect: The parsed rebuild count is >= 2.
    - expect: `#timer-status` is still "Timer: every 500 ms".
    - expect: `#items` still has exactly one `ul` with 3 items: "Item 1", "Item 2", "Item 3".
  3. Inspect the rebuilding state after the wait.
    - expect: The first item still has class "item" and `data-index` "1".
    - expect: `#rerender` is still visible and enabled.

#### 2.3. Values below 500 ms and malformed intervals keep the timer off

**File:** `e2e/stale-element/timer-invalid-intervals.spec.ts`

**Steps:**
  1. For each value in ["499", "0", "-1000", "abc", "500.5", ""], navigate to `/stale_element?interval=<value>`.
    - expect: For every value `#timer-status` text is "Timer: off".
    - expect: For every value `#render-count` text is "Rebuilt 0 times" on load.
  2. Wait ~1.2 seconds on the last such page (or after each navigation) and re-read the counter.
    - expect: `#render-count` is still "Rebuilt 0 times" for each tested value (no automatic rebuilds occur).
    - expect: `#items li` count remains 3.
  3. Navigate to `/stale_element?interval` (parameter without a value) and wait ~1.2 seconds.
    - expect: `#timer-status` is "Timer: off" and `#render-count` remains "Rebuilt 0 times".
  4. Navigate to `/stale_element?interval=0500` (digits-only boundary value).
    - expect: `#timer-status` text is "Timer: every 0500 ms" (the raw string is preserved in the label).
    - expect: Polling `#render-count` shows the counter advances to at least 1 within ~3 s.
    - expect: `#items` still contains 3 items with texts "Item 1", "Item 2", "Item 3".

#### 2.4. Manual rebuilds combine with an active timer

**File:** `e2e/stale-element/manual-rebuild-with-timer.spec.ts`

**Steps:**
  1. Navigate to /stale_element?interval=6000 (timer enabled but no automatic tick expected during the test).
    - expect: `#timer-status` text is "Timer: every 6000 ms".
    - expect: `#render-count` text is "Rebuilt 0 times".
  2. Click "Rebuild the list" once.
    - expect: `#render-count` becomes "Rebuilt 1 time".
    - expect: `#timer-status` is still "Timer: every 6000 ms".
  3. Click "Rebuild the list" again.
    - expect: `#render-count` becomes "Rebuilt 2 times".
    - expect: `#timer-status` is still "Timer: every 6000 ms".
    - expect: `#items li` count is 3 with texts "Item 1", "Item 2", "Item 3" and `data-index` "1", "2", "3".

#### 2.5. The inline example link navigates to the timed page

**File:** `e2e/stale-element/inline-example-link.spec.ts`

**Steps:**
  1. Navigate to /stale_element.
    - expect: `#timer-status` is "Timer: off".
  2. Click the inline link with text "/stale_element?interval=2000" inside the explanatory paragraph.
    - expect: URL becomes https://the-internet.herokuapp.com/stale_element?interval=2000.
    - expect: Heading level 3 "Stale Element" is visible.
    - expect: `#timer-status` text is "Timer: every 2000 ms".
    - expect: `#render-count` starts at "Rebuilt 0 times".
  3. Wait/poll without clicking (timeout ~5 s).
    - expect: `#render-count` changes to a text matching /^Rebuilt [1-9]\d* times?$/ (observed "Rebuilt 1 time" after ~2.5 s).
    - expect: `#items li` count is 3 with texts "Item 1", "Item 2", "Item 3".

### 3. State reset

**Seed:** `e2e/seed.spec.ts`

#### 3.1. Reload and navigation reset the rebuild counter and timer

**File:** `e2e/stale-element/reload-and-navigation-reset.spec.ts`

**Steps:**
  1. Navigate to /stale_element and click "Rebuild the list" twice.
    - expect: `#render-count` is "Rebuilt 2 times".
    - expect: `#timer-status` is "Timer: off".
  2. Reload the page.
    - expect: `#render-count` is "Rebuilt 0 times".
    - expect: `#timer-status` is "Timer: off".
    - expect: `#items li` count is 3 with texts "Item 1", "Item 2", "Item 3".
    - expect: `#rerender` is enabled.
  3. Navigate to `/stale_element?interval=2000`.
    - expect: `#timer-status` text is "Timer: every 2000 ms".
    - expect: `#render-count` is "Rebuilt 0 times" on load.
  4. Navigate back to `/stale_element` (without the query parameter).
    - expect: `#timer-status` is "Timer: off".
    - expect: `#render-count` is "Rebuilt 0 times".
    - expect: Wait ~1.5 seconds and confirm `#render-count` is still "Rebuilt 0 times" (no leftover timer).
