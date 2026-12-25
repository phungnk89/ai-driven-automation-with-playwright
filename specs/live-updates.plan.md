# Live Updates Test Plan

## Application Overview

Test the Live Updates page at https://the-internet.herokuapp.com/live_updates. The page contains `<h3>Live Updates</h3>`, a paragraph explaining that the server pushes updates via Server-Sent Events (`EventSource`) and that `?count=` (1 to 10) and `?interval=` (ms, 200 to 2000) control how many updates are sent and how often, a single button `#start` ('Start updates', `type="button"`), a status paragraph `#connection` with `role="status"` that starts as 'Not connected', and an empty `<ul id="updates"></ul>`. There are no other buttons and no pause/resume controls (verified). There are no timestamps in the UI and no updates are persisted or replayed: a fresh page load always shows 'Not connected' and an empty list.

Live-verified behavior:
- On click, the page disables `#start`, clears `#updates`, sets `#connection` to 'Connecting...', and opens `EventSource('/live_updates/events?' + query)`. It builds `query` from the page URL by reading `count` and `interval` via `URLSearchParams.get` (first occurrence wins) and forwarding each value only if it matches `/^\d+$/`. Omitted or non-numeric values are not forwarded, so the server applies defaults (`count=5`, `interval=1000` ms observed: default run delivered 5 updates over about 5.3 seconds).
- On SSE open, `#connection` becomes 'Connected, waiting for updates'. Each server message appends an `<li class="update">` to `#updates` with text equal to the SSE data ('Update N of M') and `data-id` equal to the SSE event id ('1', '2', ...). On the custom `done` event, the page closes the EventSource, sets `#connection` to 'Done: the server sent all updates', and re-enables `#start`. While running, `#start` remains disabled.
- Raw SSE endpoint verified with curl: `GET /live_updates/events?count=3&interval=200` returns HTTP 200 with `content-type: text/event-stream;charset=utf-8`, `cache-control: no-cache`, `x-accel-buffering: no`, and events formatted as `id: 1` / `data: Update 1 of 3` for each update, followed by `event: done` / `data: No more updates`. The response also sets a standard `rack.session` cookie from the server infrastructure (not used by the page logic).
- Valid query parameters: `?count=3&interval=200` forwards exactly `?count=3&interval=200` and yields 3 items 'Update 1 of 3' .. 'Update 3 of 3' with `data-id` '1'..'3' in order. `?count=1&interval=200` yields 1 item 'Update 1 of 1' (`data-id` '1'). `?count=10&interval=200` yields 10 items 'Update 1 of 10'..'Update 10 of 10' in about 2.3 seconds. `?count=2&interval=2000` shows 'Connected, waiting for updates' while the button stays disabled, delivers 'Update 1 of 2' then 'Update 2 of 2' over about 4.3 seconds, then shows the done message. `?count=2&interval=abc` forwards only `?count=2` (default interval about 1 second, total about 2.3 seconds). `?count=1&count=4&interval=200` forwards only `?count=1&interval=200` (first value wins) and yields 1 item.
- Boundary/out-of-range query parameters: `?count=0&interval=200` is forwarded as-is but the server clamps to 1, delivering a single item 'Update 1 of 1'; `?count=11&interval=200` is clamped to 10, delivering 'Update 1 of 10'..'Update 10 of 10'. `?count=abc&interval=200` omits count and defaults to 5 updates ('Update 1 of 5'..'Update 5 of 5'). `?count=-1&interval=-5` omits both (non-digit minus signs) and runs the default 5 updates. Pacing is controlled by interval: 2000 ms is visibly slower than 200 ms; do not assert exact wall-clock timings in tests.
- Restart after completion: clicking 'Start updates' again immediately clears all previous items (0 items), disables the button and sets 'Connecting...', opens a new EventSource request, and repeats the full sequence with fresh `data-id` values starting at '1'. Only one item list exists at a time.

Playwright notes: default `expect` timeout (5 s) is shorter than the default 5-update run (~5.3 s), so use a generous timeout (e.g. 15000–20000 ms) when waiting for the final 'Done: the server sent all updates' state. Capture the SSE request with `page.waitForRequest` or a `page.on('request')` listener and assert its URL. Prefer state-based assertions (`toHaveText`, `toHaveCount`) over fixed sleeps. For stable tests avoid asserting the transient 'Connected, waiting for updates' state with fast intervals; use `?count=2&interval=2000` when that intermediate state needs to be observed. Each scenario starts from a fresh navigation to `/live_updates` with the desired query string.

## Test Scenarios

### 1. Initial state

**Seed:** `e2e/seed.spec.ts`

#### 1.1. Fresh page shows disconnected state and no updates

**File:** `e2e/live-updates/initial-state.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/live_updates.
    - expect: Page title is 'The Internet'.
    - expect: Heading level 3 'Live Updates' is visible.
    - expect: Explanatory paragraph mentions Server-Sent Events, `?count=` (1 to 10) and `?interval=` (200 to 2000).
  2. Inspect the controls and status.
    - expect: Button 'Start updates' (`#start`) is visible and enabled.
    - expect: Only one button exists on the page (no pause or resume button).
    - expect: `#connection` is visible, has `role="status"`, and text 'Not connected'.
    - expect: `#updates` is an empty list with 0 `li` items.

### 2. Default and valid-parameter runs

**Seed:** `e2e/seed.spec.ts`

#### 2.1. Default run streams five updates and finishes

**File:** `e2e/live-updates/default-run.spec.ts`

**Steps:**
  1. Navigate to /live_updates and set up a request listener for URLs containing `/live_updates/events`.
  2. Click 'Start updates'.
    - expect: Immediately `#start` is disabled.
    - expect: `#connection` shows 'Connecting...'.
    - expect: `#updates` has 0 items (list was cleared).
  3. Wait for the SSE request to be issued.
    - expect: The request URL is `https://the-internet.herokuapp.com/live_updates/events?` (no query parameters).
  4. Wait with a timeout of at least 15 seconds for `#connection` to show 'Done: the server sent all updates'.
    - expect: `#updates li.update` has count 5.
    - expect: Items have texts 'Update 1 of 5', 'Update 2 of 5', 'Update 3 of 5', 'Update 4 of 5', 'Update 5 of 5' in DOM order.
    - expect: Each item's `data-id` is '1', '2', '3', '4', '5' respectively.
    - expect: `#start` is enabled again.

#### 2.2. Valid count and interval query parameters are forwarded and respected

**File:** `e2e/live-updates/valid-query-params.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/live_updates?count=3&interval=200 and set up a request listener for `/live_updates/events`.
  2. Click 'Start updates'.
    - expect: SSE request URL is `https://the-internet.herokuapp.com/live_updates/events?count=3&interval=200`.
    - expect: `#start` is disabled and `#connection` shows 'Connecting...'.
  3. Wait with a timeout of at least 15 seconds for 'Done: the server sent all updates'.
    - expect: `#updates li.update` has count 3.
    - expect: Texts are 'Update 1 of 3', 'Update 2 of 3', 'Update 3 of 3' in order.
    - expect: `data-id` values are '1', '2', '3' in order.
    - expect: Every `li` has class 'update', and `#start` is re-enabled.

#### 2.3. Minimum count boundary delivers exactly one update

**File:** `e2e/live-updates/count-minimum.spec.ts`

**Steps:**
  1. Navigate to /live_updates?count=1&interval=200 and click 'Start updates'.
    - expect: `#start` is disabled immediately after the click.
  2. Wait for `#connection` to show 'Done: the server sent all updates' (timeout at least 10 seconds).
    - expect: SSE request URL contains `count=1&interval=200`.
    - expect: `#updates li.update` has count 1.
    - expect: The single item has text 'Update 1 of 1' and `data-id` '1'.
    - expect: `#start` is enabled again.

#### 2.4. Maximum count boundary streams ten updates in order

**File:** `e2e/live-updates/count-maximum.spec.ts`

**Steps:**
  1. Navigate to /live_updates?count=10&interval=200 and click 'Start updates'.
    - expect: `#start` is disabled and `#connection` shows 'Connecting...'.
  2. Wait for the first update to appear.
    - expect: `#updates li.update` has count at least 1.
    - expect: The first item has text 'Update 1 of 10' and `data-id` '1'.
    - expect: `#start` is still disabled until all updates finish.
  3. Wait for `#connection` to show 'Done: the server sent all updates' (timeout at least 20 seconds).
    - expect: `#updates li.update` has count 10.
    - expect: Texts are 'Update 1 of 10' through 'Update 10 of 10' in order.
    - expect: `data-id` values are '1' through '10' in order.
    - expect: SSE request URL contains `count=10&interval=200`, and `#start` is enabled again.

#### 2.5. Slow interval exposes the intermediate connected state

**File:** `e2e/live-updates/slow-interval-connection-state.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/live_updates?count=2&interval=2000 and click 'Start updates'.
    - expect: `#connection` shows 'Connecting...' and `#start` is disabled.
  2. Wait for `#connection` to show 'Connected, waiting for updates' (timeout at least 10 seconds).
    - expect: `#start` is still disabled while updates are in progress.
    - expect: The SSE request URL is `https://the-internet.herokuapp.com/live_updates/events?count=2&interval=2000`.
    - expect: The first item 'Update 1 of 2' with `data-id` '1' appears (list count is 1 or 2 at this stage, never more than 2).
  3. Wait for `#connection` to show 'Done: the server sent all updates' (timeout at least 15 seconds).
    - expect: `#updates li.update` has count 2 with texts 'Update 1 of 2', 'Update 2 of 2' and `data-id` '1', '2'.
    - expect: `#start` is enabled again.

### 3. Query edge cases and error handling

**Seed:** `e2e/seed.spec.ts`

#### 3.1. Out-of-range count values are clamped to 1 and 10

**File:** `e2e/live-updates/count-out-of-range.spec.ts`

**Steps:**
  1. Navigate to /live_updates?count=0&interval=200, capture the SSE request and click 'Start updates'.
    - expect: SSE request URL includes `count=0&interval=200` (the page forwards digits as-is).
    - expect: Wait for 'Done: the server sent all updates' (timeout at least 15 seconds): list has exactly 1 item, text 'Update 1 of 1', `data-id` '1'.
  2. Navigate to /live_updates?count=11&interval=200, capture the SSE request and click 'Start updates'.
    - expect: SSE request URL includes `count=11&interval=200`.
    - expect: Wait for 'Done: the server sent all updates' (timeout at least 20 seconds): list has exactly 10 items with texts 'Update 1 of 10'..'Update 10 of 10' and `data-id` '1'..'10'.
    - expect: `#start` is enabled after completion.

#### 3.2. Non-numeric count and interval fall back to server defaults

**File:** `e2e/live-updates/invalid-params-fallback.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/live_updates?count=abc&interval=abc and set up a request listener for `/live_updates/events`.
  2. Click 'Start updates' and wait for the request.
    - expect: SSE request URL is `https://the-internet.herokuapp.com/live_updates/events?` with no `count` or `interval` parameters (invalid values are omitted).
    - expect: `#start` is disabled and `#connection` shows 'Connecting...'.
  3. Wait for 'Done: the server sent all updates' (timeout at least 20 seconds).
    - expect: List has 5 items 'Update 1 of 5'..'Update 5 of 5' with `data-id` '1'..'5'.
  4. Navigate to `/live_updates?count=-1&interval=-5` and click 'Start updates'.
    - expect: SSE request URL has no query parameters (negative values fail the digits-only check).
    - expect: Wait for completion: list has 5 items 'Update 1 of 5'..'Update 5 of 5' within 20 seconds.

#### 3.3. Partially valid and repeated query parameters use first valid value

**File:** `e2e/live-updates/partial-and-duplicate-params.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/live_updates?count=2&interval=abc, capture the SSE request, click 'Start updates'.
    - expect: SSE request URL is `https://the-internet.herokuapp.com/live_updates/events?count=2` (only count is forwarded).
    - expect: Wait for 'Done: the server sent all updates' (timeout at least 15 seconds): list has 2 items 'Update 1 of 2', 'Update 2 of 2' with `data-id` '1', '2'.
  2. Navigate to https://the-internet.herokuapp.com/live_updates?count=1&count=4&interval=200, capture the SSE request, click 'Start updates'.
    - expect: SSE request URL is `https://the-internet.herokuapp.com/live_updates/events?count=1&interval=200` (only the first `count` value is used).
    - expect: Wait for completion: list has exactly 1 item 'Update 1 of 1' with `data-id` '1'.

### 4. Restart behavior

**Seed:** `e2e/seed.spec.ts`

#### 4.1. Starting again after completion clears the list and reruns the stream

**File:** `e2e/live-updates/restart-clears-and-reruns.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/live_updates?count=2&interval=200 and set up a request listener for `/live_updates/events`.
  2. Click 'Start updates' and wait for 'Done: the server sent all updates' (timeout at least 15 seconds).
    - expect: List has 2 items 'Update 1 of 2', 'Update 2 of 2' and `#start` is enabled.
    - expect: One SSE request has been recorded.
  3. Click 'Start updates' a second time.
    - expect: Immediately the previous items are cleared (`#updates li.update` count is 0).
    - expect: `#start` is disabled and `#connection` shows 'Connecting...'.
  4. Wait for 'Done: the server sent all updates' again (timeout at least 15 seconds).
    - expect: A second SSE request to `/live_updates/events?count=2&interval=200` was issued.
    - expect: List again has exactly 2 items 'Update 1 of 2', 'Update 2 of 2' with `data-id` '1', '2' (ids restart, no duplicates from the first run).
    - expect: `#start` is enabled again.
