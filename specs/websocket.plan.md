# WebSocket Test Plan

## Application Overview

Test the WebSocket page at https://the-internet.herokuapp.com/websocket (baseURL + /websocket). The page has heading level 3 "WebSocket" (document title "The Internet") and an explanatory paragraph: "The page talks to the server over a WebSocket. Connect, send a message, and the server sends it back as Echo: <message>. The server closes the connection after 30 seconds without messages, after 100 messages, or if a message is longer than 1000 characters." (where "Echo: <message>" is a `<code>` element). Note: the copy says "longer than 1000 characters", but live behavior is byte-based and the effective limit is 992 bytes (see below). The page also has a "Skip to content" link (#content), a home link (`.home-link` to "/"), a GitHub "Fork me" image link, and footer links "Elemental Selenium" and "Sauce Labs".

The UI inside `#content .example` consists of:
- `#connect` button ("Connect", type=button) — enabled in the initial state.
- `#disconnect` button ("Disconnect", type=button) — disabled in the initial state.
- `#connection` paragraph with `role="status"` — initial text is exactly `Disconnected`.
- `#send-form` containing a label "Message" (`for="message"`), input `#message` (type=text, autocomplete=off, no maxlength, no placeholder), and submit button `#send` ("Send", type=submit). `#message` and `#send` are disabled in the initial state.
- `#messages` unordered list (`ul`, `aria-live="polite"`), empty in the initial state; every entry is an `<li>` with class `message sent` or `message received`.

The inline page script drives everything client-side:
- Clicking Connect: disables `#connect`, clears `#messages` (`innerHTML = ''`), sets `#connection` to `Connecting...`, then opens a WebSocket to `wss://the-internet.herokuapp.com/websocket/echo` (scheme is `wss://` on https, `ws://` on http; host is `location.host`). On open: status becomes `Connected`, `#connect` is disabled, `#disconnect`, `#message` and `#send` become enabled, and `#message` receives focus. The server immediately sends a first frame `Connected. Send a message and the server sends it back.` which the page appends as `message received`.
- The status sequence observed during connect is `Disconnected` → `Connecting...` → `Connected`; `Connecting...` is transient (only observable via a mutation observer / polling that catches it before the socket opens) and should not be a hard assertion in normal tests.
- Submitting `#send-form` (clicking Send or pressing Enter in `#message`): `preventDefault()`; if there is no open socket or `#message` is empty, it does nothing; otherwise it appends an `<li class="message sent">` whose textContent is the raw message, sends the raw message text as a single WebSocket frame (no JSON wrapping), and clears `#message`. Echoes arrive asynchronously as separate `framereceived` frames `Echo: <message>` and are appended as `<li class="message received">` with textContent `Echo: <message>`. The sent entry is appended synchronously on submit while the echo arrives later, so with rapid sends the list is NOT strictly alternating (e.g. several `sent` entries can precede the first `received` echo); `sent` entries stay in send order and echoes stay in send order.
- Echo format: the server echoes the exact text prefixed with `Echo: ` (six characters: "Echo:" + one space). Whitespace is preserved by the server and the page: sending `"   "` (three spaces) yields a sent entry with textContent `"   "` and a received entry with textContent `"Echo:    "` (prefix space plus three spaces). The echoed text is inserted with `textContent`, so HTML/script-like content is displayed literally (innerHTML is escaped), no elements are injected and no dialogs fire. Sending a message that already begins with `Echo: ` (e.g. `Echo: nested`) yields `Echo: Echo: nested`.
- Clicking Disconnect calls `socket.close(1000, 'Closed by the page')`; the status becomes `Disconnected (code 1000: Closed by the page)`, `#connect` is re-enabled, `#disconnect`, `#message` and `#send` are disabled, `#message` is cleared, and the existing `#messages` entries remain in the list.
- Server-initiated closes use the same status format `Disconnected (code <code>: <reason>)` and re-enable `#connect` while disabling the other controls and keeping existing messages:
  - Idle timeout: observed at ~30.7 seconds after connect with no messages — `Disconnected (code 1000: No messages for 30 seconds)`.
  - Message limit: after 100 client messages — `Disconnected (code 1000: Message limit (100) reached)` (echoes for messages 1 through 100 are received, so the list contains the greeting plus 100 echo entries; a few extra `sent` entries may be appended while the browser races the close, so exact sent count is not deterministic).
  - Oversized message: any message whose UTF-8 payload exceeds 992 bytes closes the socket with `Disconnected (code 1009: WebSocket frame length too large)`. The oversized `sent` entry is appended and the input is cleared, but no echo arrives. Boundary verified live: 992 ASCII chars accepted; 993 ASCII chars closed. Byte-based, not character-based: 248 emoji (992 bytes) accepted, 249 emoji (996 bytes) closed; 496 "é" (992 bytes) accepted, 497 "é" (994 bytes) closed.
- Clicking Connect again after any close clears the message log, reconnects, restores `Connected`, shows the greeting entry again and messaging works normally (verified after manual disconnect, after code 1009 close, after the 100-message close, and after the 30-second idle close). There is no automatic reconnection.
- Reloading the page (page.reload()) or navigating back to /websocket returns to the initial state: `#connection` text `Disconnected`, `#messages` empty, only `#connect` enabled.
- Sending an empty message is a no-op (no new entry, no frame). A whitespace-only message is sent (the check is only `input.value === ''`). An input type=text has no maxlength, so 1000+ characters can be typed/pasted; newlines are not preserved in the field (filling `line1\nline2` produced the value `line1 line2`), while a tab character was preserved.

Playwright notes (API-only guidance, not product behavior):
- Capture the socket with `page.on('websocket', ws => ...)` before clicking Connect. Live-observed: `ws.url()` is `wss://the-internet.herokuapp.com/websocket/echo`; each Connect click creates one new WebSocket. `ws.on('framesent', e => e.payload)` receives the raw sent message string; `ws.on('framereceived', e => e.payload)` receives the greeting frame and `Echo: <message>` frames as plain text strings. `ws.on('close')` fires for manual and server-initiated closes but its event carries no close code/reason, so assert close code and reason from the `#connection` status text instead.
- Use `page.waitForFunction` or `expect(locator).toHaveText(...)` on `#connection` for `Connected` / `Disconnected (...)` instead of fixed sleeps; for rapid multi-message sends, wait for the expected `#messages li.message.received` count via `expect(locator).toHaveCount(...)`.
- Do not depend on the order between `sent` and `received` entries for rapid sends; assert the `sent` entries in send order and `received` entries (greeting followed by echoes) in send order separately, or wait between messages when strict interleaving is needed.
- The 100-message and 30-second-idle scenarios are slow (the idle test takes ~31 seconds and needs an increased test timeout, e.g. `test.setTimeout(60_000)`); the 100-message loop must re-check `#send` disabled state before each click to avoid clicking a disabled button once the server closes.
- The page makes a third-party analytics request that fails in some environments (console error `Failed to load resource: net::ERR_NAME_NOT_RESOLVED` for an optimizely host); it is unrelated to the WebSocket feature and tests should not fail on console errors. Navigating away from the page did not emit a Playwright `websocket` `close` event in observation, so do not assert on that. Simulating a failed initial connection (unreachable WS endpoint) was not observed live; `page.routeWebSocket` exists as API-only guidance for such a test and is not covered below.
- Each scenario assumes a fresh `page.goto('/websocket')` (baseURL is https://the-internet.herokuapp.com) and performs its own Connect setup; tests are independent and leave nothing behind.

## Test Scenarios

### 1. Connection lifecycle

**Seed:** `e2e/seed.spec.ts`

#### 1.1. Initial page state is disconnected

**File:** `e2e/websocket/initial-state.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/websocket (baseURL + /websocket).
    - expect: Page title is 'The Internet'.
    - expect: Heading level 3 'WebSocket' is visible.
    - expect: Intro paragraph is visible and contains the text 'The page talks to the server over a WebSocket.' and the code text 'Echo: <message>'.
  2. Inspect the connection controls.
    - expect: 'Connect' button (#connect) is visible and enabled.
    - expect: 'Disconnect' button (#disconnect) is visible and disabled.
    - expect: #connection has role='status' and exact text 'Disconnected'.
  3. Inspect the message form and list.
    - expect: 'Message' label and #message text input are present; #message is disabled and empty, has type='text', autocomplete='off' and no maxlength attribute.
    - expect: 'Send' button (#send, type='submit') is visible and disabled.
    - expect: #messages list has aria-live='polite' and contains no list items.
  4. Check that no WebSocket connection is opened on page load.
    - expect: No websocket event was emitted before any Connect click (register the listener before navigating; keep a counter).
    - expect: Header home link points to '/' and footer links 'Elemental Selenium' and 'Sauce Labs' are visible.

#### 1.2. Connect establishes the WebSocket connection

**File:** `e2e/websocket/connect.spec.ts`

**Steps:**
  1. Navigate to /websocket and register a `page.on('websocket')` listener that collects the URL, framesent payloads and framereceived payloads.
    - expect: #connection text is 'Disconnected' and #connect is enabled.
  2. Click 'Connect' (#connect).
    - expect: #connection text becomes 'Connected'.
    - expect: #connect is disabled and #disconnect, #message and #send are enabled.
    - expect: #message is focused (document.activeElement is the message input).
    - expect: Page URL remains https://the-internet.herokuapp.com/websocket (no navigation).
  3. Inspect the captured WebSocket and the message list.
    - expect: Exactly one WebSocket was created with URL 'wss://the-internet.herokuapp.com/websocket/echo'.
    - expect: The first framereceived payload is exactly 'Connected. Send a message and the server sends it back.'.
    - expect: #messages contains exactly one list item with class 'message received' and text 'Connected. Send a message and the server sends it back.'.
    - expect: No framesent payloads have been captured yet.
  4. Verify the connection is live by sending a message (fill #message with 'ping' and click 'Send').
    - expect: A framesent payload 'ping' is captured.
    - expect: A framereceived payload 'Echo: ping' is captured.
    - expect: #messages now has 3 items: received greeting, sent 'ping', received 'Echo: ping'.

#### 1.3. Disconnect, reconnect, and reload lifecycle

**File:** `e2e/websocket/disconnect-reconnect-reload.spec.ts`

**Steps:**
  1. Navigate to /websocket, click 'Connect' and wait for #connection text 'Connected'.
    - expect: #messages shows the greeting entry.
  2. Fill #message with 'one' and click 'Send'; wait for the 'Echo: one' list item.
    - expect: #messages has 3 items (greeting, sent 'one', received 'Echo: one').
  3. Click 'Disconnect' (#disconnect).
    - expect: #connection exact text is 'Disconnected (code 1000: Closed by the page)'.
    - expect: #connect is enabled; #disconnect, #message and #send are disabled.
    - expect: The 3 existing #messages items remain visible and unchanged.
    - expect: #message value is empty and the input is not editable (disabled).
  4. Click 'Connect' again and wait for #connection text 'Connected'.
    - expect: A new WebSocket to 'wss://the-internet.herokuapp.com/websocket/echo' is created.
    - expect: The previous message history is cleared; #messages has exactly one item, the received greeting 'Connected. Send a message and the server sends it back.'.
    - expect: #message, #send and #disconnect are enabled and #connect is disabled.
  5. Send 'after-reconnect' (fill #message and click 'Send').
    - expect: #messages contains 'Echo: after-reconnect' as a received item.
  6. Reload the page (page.reload()) and wait for the page to finish loading.
    - expect: #connection text is 'Disconnected' (no code suffix).
    - expect: #messages is empty.
    - expect: Only #connect is enabled; #disconnect, #message and #send are disabled.

### 2. Sending and echoing messages

**Seed:** `e2e/seed.spec.ts`

#### 2.1. Send a message with the Send button and receive its echo

**File:** `e2e/websocket/send-echo.spec.ts`

**Steps:**
  1. Navigate to /websocket, click 'Connect' and wait for #connection text 'Connected'.
    - expect: #messages has 1 received greeting item.
    - expect: #message and #send are enabled.
  2. Fill #message with 'hello world' and click 'Send'.
    - expect: #message value is cleared immediately after sending.
    - expect: #message remains enabled and #connection text remains 'Connected'.
  3. Wait for the echo to appear in #messages.
    - expect: #messages turns into the greeting plus two new items in order: an item with class 'message sent' and text 'hello world', then an item with class 'message received' and text 'Echo: hello world'.
    - expect: Captured WebSocket frames include framesent payload 'hello world' and framereceived payload 'Echo: hello world'.
    - expect: #messages contains exactly 3 items in total (greeting, sent, received).

#### 2.2. Submit with Enter and send multiple messages in order

**File:** `e2e/websocket/multiple-messages.spec.ts`

**Steps:**
  1. Navigate to /websocket, click 'Connect' and wait for #connection text 'Connected'.
    - expect: #messages shows only the greeting.
  2. Fill #message with 'first' and press Enter while focus is in #message.
    - expect: #message value is cleared.
    - expect: #messages gains a sent item 'first'.
  3. Wait for the echo of 'first', then fill #message with 'second' and click 'Send'; wait for the echo of 'second'.
    - expect: After 'first' is echoed, #messages has 3 items: received greeting, sent 'first', received 'Echo: first'.
    - expect: After 'second' is echoed, #messages has 5 items: the previous 3, then sent 'second', received 'Echo: second'.
    - expect: #connection text stays 'Connected' throughout.
  4. Without pausing, fill #message with 'third', then send 'fourth' and 'fifth' in quick succession (fill + click 'Send' each), then wait for all echoes.
    - expect: The three new 'message sent' items read exactly 'third', 'fourth', 'fifth' in that order.
    - expect: The three new 'message received' items read exactly 'Echo: third', 'Echo: fourth', 'Echo: fifth' in that order.
    - expect: Total #messages item count is 11 (greeting + 5 sent + 5 received).
    - expect: Framereceived payloads for the run read 'Echo: first' through 'Echo: fifth' in send order.
    - expect: Do not assert strict alternation of sent/received items for the rapid sends; assert sent items and received echo items separately.

#### 2.3. Special characters, HTML-like content, empty, and whitespace messages

**File:** `e2e/websocket/special-characters.spec.ts`

**Steps:**
  1. Navigate to /websocket, click 'Connect' and wait for #connection text 'Connected'.
    - expect: #messages shows only the greeting.
  2. With #message empty, click 'Send' and press Enter in #message.
    - expect: #messages still has exactly 1 item (the greeting); nothing is sent for an empty message.
    - expect: #connection text remains 'Connected'.
  3. Fill #message with three spaces ('   ') and click 'Send'.
    - expect: An item with class 'message sent' is appended whose textContent is exactly '   '.
    - expect: An item with class 'message received' is appended whose textContent is exactly 'Echo:    ' (the 'Echo: ' prefix followed by the three spaces).
    - expect: #connection text remains 'Connected'.
  4. Fill #message with `<script>alert("x")</script> & "quotes" 'single' 😀 日本語` and click 'Send'.
    - expect: A sent item is appended with that exact textContent.
    - expect: The received item has textContent `Echo: <script>alert("x")</script> & "quotes" 'single' 😀 日本語`.
    - expect: The received item's innerHTML is escaped (no `<script>` element is created inside #messages), no browser dialog opens, and #connection stays 'Connected'.
  5. Fill #message with 'Echo: nested' and click 'Send'.
    - expect: The received item textContent is exactly 'Echo: Echo: nested' (the server always adds one 'Echo: ' prefix).

### 3. Message limits and server-initiated closes

**Seed:** `e2e/seed.spec.ts`

#### 3.1. Message at the maximum accepted size (992 bytes) is echoed

**File:** `e2e/websocket/max-size-accepted.spec.ts`

**Steps:**
  1. Navigate to /websocket, click 'Connect' and wait for #connection text 'Connected'.
    - expect: #connection text is 'Connected'.
  2. Fill #message with exactly 992 ASCII characters ('a'.repeat(992)) and click 'Send'; wait for the echo.
    - expect: #connection text remains 'Connected'.
    - expect: #messages contains 3 items: the greeting, a sent item with textContent 'a'.repeat(992), and a received item with textContent 'Echo: ' + 'a'.repeat(992).
    - expect: #disconnect and #send remain enabled.
  3. Reload the page, reconnect, then fill #message with 248 emoji ('😀'.repeat(248), 992 UTF-8 bytes) and click 'Send'; wait for the echo.
    - expect: #connection text remains 'Connected'.
    - expect: The last received item's textContent is 'Echo: ' + '😀'.repeat(248).
    - expect: #messages has 3 items in total.
  4. Reload the page, reconnect, then fill #message with 496 'é' characters ('é'.repeat(496), 992 UTF-8 bytes) and click 'Send'; wait for the echo.
    - expect: #connection text remains 'Connected'.
    - expect: The last received item's textContent is 'Echo: ' + 'é'.repeat(496).
    - expect: The limit is byte-based, not character-based (992 bytes accepted regardless of character count).

#### 3.2. Message over the size limit closes the connection with code 1009

**File:** `e2e/websocket/message-too-long.spec.ts`

**Steps:**
  1. Navigate to /websocket, click 'Connect' and wait for #connection text 'Connected'.
    - expect: #messages shows only the greeting; #message, #send and #disconnect are enabled.
  2. Fill #message with 993 ASCII characters ('a'.repeat(993)) and click 'Send'.
    - expect: #message value is cleared.
  3. Wait for #connection text to change from 'Connected'.
    - expect: #connection exact text is 'Disconnected (code 1009: WebSocket frame length too large)'.
    - expect: #connect is enabled; #disconnect, #message and #send are disabled.
    - expect: #messages has exactly 2 items: the greeting and one 'message sent' item with textContent 'a'.repeat(993); no 'Echo:' item is present.
  4. Click 'Connect' again and wait for #connection text 'Connected'.
    - expect: The oversized sent entry is cleared; #messages has exactly 1 item, the received greeting.
    - expect: Fill #message with 'after-1009' and click 'Send' and wait for the echo; #messages shows received 'Echo: after-1009' and #connection stays 'Connected'.
  5. Reload, reconnect, and repeat the oversize check with 249 emoji ('😀'.repeat(249), 996 UTF-8 bytes).
    - expect: After clicking 'Send', #connection becomes 'Disconnected (code 1009: WebSocket frame length too large)'.
    - expect: No received echo item is added; #connect is enabled again.
  6. Reload, reconnect, and repeat the oversize check with a 1000-character ASCII message ('b'.repeat(1000)).
    - expect: After clicking 'Send', #connection becomes 'Disconnected (code 1009: WebSocket frame length too large)'.
    - expect: #messages contains only the greeting and the sent item; #connect is enabled again.

#### 3.3. Server closes the connection after 100 messages

**File:** `e2e/websocket/message-limit.spec.ts`

**Steps:**
  1. Navigate to /websocket, click 'Connect' and wait for #connection text 'Connected'.
    - expect: #messages shows only the greeting.
  2. Repeatedly send numbered messages using a loop: before each iteration check that #send is enabled; if enabled, fill #message with 'm' + n, click 'Send' and increment n (start n at 1); stop when #send becomes disabled or when 110 messages have been sent.
    - expect: The loop exits because #send becomes disabled after the server closes the connection (at or before 110 sends); the loop must re-check that #send is enabled before each click so it never attempts to click the disabled button.
  3. Wait for the close to settle (status no longer 'Connected' and #send disabled).
    - expect: #connection exact text is 'Disconnected (code 1000: Message limit (100) reached)'.
    - expect: #connect is enabled; #disconnect, #message and #send are disabled.
    - expect: #messages contains exactly 101 items with class 'message received' (the greeting plus 'Echo: m1' through 'Echo: m100') and the last received item's textContent is 'Echo: m100'.
    - expect: #messages contains 100 'Echo: m<n>' received items; exact count of 'message sent' items is not asserted because sends issued while the server was closing may still be appended locally.
    - expect: This is a slow scenario (about 100 sends); allow an appropriate test timeout.
  4. Click 'Connect' again and wait for #connection text 'Connected'.
    - expect: #messages is reset to exactly 1 received greeting item.
    - expect: Fill #message with 'after-limit' and click 'Send'; #messages shows received 'Echo: after-limit' and #connection stays 'Connected'.

#### 3.4. Server closes the connection after 30 seconds without messages

**File:** `e2e/websocket/idle-timeout.spec.ts`

**Steps:**
  1. Navigate to /websocket, click 'Connect' and wait for #connection text 'Connected'.
    - expect: #messages shows only the greeting; #message is enabled.
    - expect: Allow an increased test timeout (e.g. 60 seconds) because this scenario waits about 30 seconds.
  2. Do not send any message; wait for #connection text to start with 'Disconnected'.
    - expect: The close occurs about 30 seconds after connecting (observed at roughly 30.7 seconds).
    - expect: #connection exact text is 'Disconnected (code 1000: No messages for 30 seconds)'.
    - expect: #connect is enabled; #disconnect, #message and #send are disabled.
    - expect: #messages still contains only the greeting received item (1 item); no echo items were added.
  3. Click 'Connect' again and wait for #connection text 'Connected'.
    - expect: #messages shows exactly 1 received greeting item.
    - expect: Fill #message with 'after-idle' and click 'Send' and wait for the echo; #messages shows received 'Echo: after-idle' and #connection stays 'Connected'.
