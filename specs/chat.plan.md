# Chat Page Test Plan

## Application Overview

Comprehensive Playwright test plan for the The Internet chat page at /chat. Covers room configuration, WebSocket connection status, joining and leaving, message send behavior, boundaries, validation, real-time delivery, room isolation, and ephemeral message persistence. All scenarios assume a fresh page/session unless another starting state is stated.

## Test Scenarios

### 1. Chat Page Core and Validation

**Seed:** ``

#### 1.1. Fresh page and connection status

**File:** `e2e/chat/core/core.spec.ts`

**Steps:**
  1. Navigate directly to https://the-internet.herokuapp.com/chat.
    - expect: The page heading is Chat.
    - expect: The Room line shows lobby.
    - expect: The Status line shows Connected.
    - expect: The Name textbox and Join button are enabled.
    - expect: The Message textbox and Send button are disabled.
    - expect: The Messages log is empty or contains no chat activity from the current session.
  2. Wait for the connection status and refresh the page once.
    - expect: The page returns to the fresh lobby state.
    - expect: A valid connection remains available and the join controls are enabled.
    - expect: Previous messages are not restored.

#### 1.2. Join with a valid name

**File:** `e2e/chat/core/core.spec.ts`

**Steps:**
  1. On a fresh lobby page, enter 30-character name "abcdefghijklmnopqrstuvwxyzABCD" in Name.
    - expect: The Name textbox accepts the text.
  2. Click Join.
    - expect: The join control is disabled and the Name textbox becomes disabled.
    - expect: The Message textbox and Send button become enabled.
    - expect: The Messages log shows "abcdefghijklmnopqrstuvwxyzABCD joined".

#### 1.3. Prevent joining with an empty name

**File:** `e2e/chat/core/core.spec.ts`

**Steps:**
  1. On a fresh lobby page, leave Name empty and click Join.
    - expect: No join is accepted.
    - expect: The Message textbox and Send button remain disabled.
    - expect: No join notice is added to the Messages log.
    - expect: The Name textbox remains available for correction.

#### 1.4. Prevent joining with whitespace-only name

**File:** `e2e/chat/core/core.spec.ts`

**Steps:**
  1. On a fresh lobby page, enter spaces in Name and click Join.
    - expect: No join is accepted.
    - expect: No join notice is added.
    - expect: Message controls remain disabled.
    - expect: The Name field remains available.

#### 1.5. Enforce 30-character name boundary

**File:** `e2e/chat/core/core.spec.ts`

**Steps:**
  1. Enter exactly 30 characters in Name and attempt to join.
    - expect: Joining succeeds.
    - expect: The exact 30-character name is shown in the join notice.
  2. Use a separate fresh session and enter 31 characters, then attempt to join.
    - expect: The UI does not allow the name to exceed 30 characters or the join is rejected.
    - expect: No join notice is emitted for an invalid over-limit name.

#### 1.6. Send a normal message after joining

**File:** `e2e/chat/core/core.spec.ts`

**Steps:**
  1. Join a fresh lobby session with name "Alice".
    - expect: The message controls become enabled.
  2. Enter "Hello from Alice" and click Send.
    - expect: The Messages log appends "Alice: Hello from Alice".
    - expect: The Message textbox is cleared.
    - expect: The Send button remains enabled for another message.
  3. Send another short message.
    - expect: The new message is appended after the previous message without replacing or duplicating earlier content.

#### 1.7. Send a message by keyboard

**File:** `e2e/chat/core/core.spec.ts`

**Steps:**
  1. Join with name "KeyboardUser".
    - expect: The message textbox is enabled.
  2. Enter "Sent with Enter" and press Enter.
    - expect: If Enter send is supported, the message appears once as "KeyboardUser: Sent with Enter" and the textbox clears.
    - expect: If Enter is not specified by the interface, the test should verify that no accidental send or duplicate occurs; do not assert behavior beyond observed contract.

#### 1.8. Prevent sending empty or whitespace-only messages

**File:** `e2e/chat/core/core.spec.ts`

**Steps:**
  1. Join a fresh lobby session.
    - expect: Joining succeeds.
  2. Leave Message empty and activate Send.
    - expect: No message line is added.
    - expect: The textbox remains usable.
  3. Enter only spaces and activate Send.
    - expect: No whitespace-only message line is added.
    - expect: No system notice or join state is altered.

#### 1.9. Enforce 500-character message boundary

**File:** `e2e/chat/core/core.spec.ts`

**Steps:**
  1. Join a fresh lobby session.
    - expect: The message controls are enabled.
  2. Enter exactly 500 characters and send.
    - expect: The complete 500-character message is delivered once.
  3. Use a separate fresh session and enter 501 characters, then attempt to send.
    - expect: The UI prevents the input from exceeding 500 characters or rejects the send.
    - expect: No partial or unexpected message is emitted.

### 2. Real-Time, Rooms, and Persistence

**Seed:** ``

#### 2.1. Broadcast a message to all users in the same room

**File:** `e2e/chat/real-time/real-time.spec.ts`

**Steps:**
  1. Open one browser context on /chat?room=shared-room and join as "Alice".
    - expect: Alice joins successfully and the log shows "Alice joined".
  2. Open a second independent browser context on the same room URL and join as "Bob".
    - expect: Alice's view appends "Bob joined".
    - expect: Bob's view initially shows the join notices for users that occurred after Bob joined; Bob does not receive older pre-join chat history.
  3. In Alice's tab, send "Shared hello".
    - expect: The message appears once in both tabs as "Alice: Shared hello".
  4. In Bob's tab, send "Shared reply".
    - expect: The message appears once in both tabs as "Bob: Shared reply".
    - expect: Neither tab duplicates either message.

#### 2.2. Keep different rooms isolated

**File:** `e2e/chat/real-time/real-time.spec.ts`

**Steps:**
  1. Open Context A on /chat?room=room-alpha and join as "AlphaUser".
    - expect: Alpha room is displayed and AlphaUser joins.
  2. Open Context B on /chat?room=room-beta and join as "BetaUser".
    - expect: Beta room is displayed and BetaUser joins.
  3. Send "Alpha only" from AlphaUser.
    - expect: The message appears in the Alpha context.
    - expect: The message does not appear in the Beta context.
  4. Send "Beta only" from BetaUser.
    - expect: The message appears in the Beta context.
    - expect: The message does not appear in the Alpha context.

#### 2.3. Verify supported custom room names

**File:** `e2e/chat/real-time/real-time.spec.ts`

**Steps:**
  1. Open /chat?room=room-1_Test and wait for Connected.
    - expect: The displayed room is room-1_Test.
    - expect: The Name and Join controls are ready.
  2. Join as "RoomTester" and send "Room works".
    - expect: The join and message remain in room-1_Test.
    - expect: No room-name characters are altered or normalized unexpectedly.

#### 2.4. Verify invalid custom room characters are handled safely

**File:** `e2e/chat/real-time/real-time.spec.ts`

**Steps:**
  1. Navigate to /chat?room=room with an invalid character such as a space or slash, if the URL permits it.
    - expect: The app either rejects/normalizes the room name with a safe outcome or shows lobby/specified room consistently.
    - expect: No script, error page, or cross-room chat leak occurs.
  2. Verify that joining and sending remain controlled by the resulting room.
    - expect: Only users in the resulting room exchange messages.
    - expect: Unexpected room fragments do not create an unintended room leak.

#### 2.5. Show join and leave notices

**File:** `e2e/chat/real-time/real-time.spec.ts`

**Steps:**
  1. Open two independent contexts in the same isolated room and join as "JoinUser" then "LeaveUser".
    - expect: Each user sees the other join notice once.
  2. In LeaveUser's context, reload or close the tab to end that user's session.
    - expect: JoinUser's log appends a leave notice for LeaveUser.
    - expect: LeaveUser is not shown as present or able to send afterward.

#### 2.6. Messages are ephemeral and not restored on reload

**File:** `e2e/chat/real-time/real-time.spec.ts`

**Steps:**
  1. Join a fresh isolated room as "EphemeralUser" and send "Temporary message".
    - expect: The message appears in the log.
  2. Reload the page.
    - expect: EphemeralUser is disconnected and returned to the fresh join state.
    - expect: The Name textbox is enabled and Message controls are disabled.
    - expect: The previous join notice and "Temporary message" are not restored.

#### 2.7. Prevent HTML and script content from executing

**File:** `e2e/chat/real-time/real-time.spec.ts`

**Steps:**
  1. Join a fresh isolated room and send text such as <script>alert('chat')</script> and <b>bold</b>.
    - expect: No script or alert executes.
    - expect: No HTML markup creates an unintended control or style.
    - expect: The message text is displayed literally or is visibly escaped/neutralized.

#### 2.8. Support Unicode and punctuation in names and messages

**File:** `e2e/chat/real-time/real-time.spec.ts`

**Steps:**
  1. Join in a fresh isolated room using a 30-character-compatible name containing Unicode or punctuation, such as "Nguyen Phung".
    - expect: The name joins and is shown exactly or clearly in join and message prefixes as supported.
  2. Send a message containing Unicode, emoji, quotes, and punctuation.
    - expect: The message is delivered exactly once and characters are rendered correctly without corruption.
