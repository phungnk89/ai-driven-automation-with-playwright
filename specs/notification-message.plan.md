# Notification Message Test Plan

## Application Overview

Test the Notification Message page at https://the-internet.herokuapp.com/notification_message (slug: `notification-message`). A live `GET /notification_message` responds with HTTP 303 and redirects to https://the-internet.herokuapp.com/notification_message_rendered (setting a `rack.session` cookie), so `page.goto('/notification_message')` ends on `/notification_message_rendered`. The document title is "The Internet" and the visible heading is level 3 "Notification Message". (The page body also contains a nested `<title>Notification Message</title>` element in its content, but `page.title()` is "The Internet"; assert the heading, not the title.) The content text includes a "Click here" link with `href="/notification_message"`, which when clicked triggers another redirect back to `/notification_message_rendered` with a newly generated notice.

The flash region is `div#flash-messages` with `role="region"`, `aria-label="Messages"`, `aria-live="polite"`. On a fresh load of `/notification_message`, it contains exactly one visible flash notice: `div#flash.flash.notice` with a `data-alert` attribute. The notice text is randomly chosen on each load from exactly two live-observed strings: `Action successful` or `Action unsuccesful, please try again` (note the exact spelling `unsuccesful` with one "s" in the page). Do not assert a specific message or that consecutive loads differ; both variants were observed repeatedly in random order (including repeats). Each notice contains a close link `a.close` with `href="#"`, text `×`, and `aria-label="Close"`. The flash notice is consumed by the server once rendered: a plain `page.reload()` after the notice has been displayed leaves `#flash-messages` empty with zero `.flash` elements. Visiting `/notification_message_rendered` directly in a fresh browser context (no prior `/notification_message` request) also renders no notice. `div#flash-messages` remains in the DOM even when empty (its text is empty).

Clicking the close link starts Foundation's alert fade-out animation (the notice's inline `opacity` drops over roughly 300–500 ms) and then removes `div#flash` from the DOM entirely; the URL stays on `/notification_message_rendered`, no hash is added, and `#flash-messages` becomes empty. A notice loaded by a fresh visit to `/notification_message` can be dismissed repeatedly: after dismissal, clicking "Click here" loads a new notice. Reloading after dismissal also shows no notice. The default state of a fresh page is random message + visible notice; the empty state occurs after reload or dismissal.

Playwright notes (live-verified unless marked API guidance): use `await page.goto('/notification_message')` and expect the final URL to be `https://the-internet.herokuapp.com/notification_message_rendered`; Playwright follows the 303 redirect automatically. To handle randomness, assert the notice text with a regular expression, e.g. `/^(Action successful|Action unsuccesful, please try again)$/` against `#flash` text content (the notice's `innerText` includes trailing whitespace and the `×` close link, so use `toContainText` or read `#flash` via a locator that excludes the link, or assert `#flash` has one of the two strings). For dismissal, use auto-waiting assertions such as `await expect(page.locator('#flash')).toHaveCount(0)` (or `.not.toBeVisible()`), because the close animation takes a few hundred milliseconds before the element is removed. Use `page.locator('#flash a.close')` (or `getByLabel('Close')` within `#flash`) for the dismiss link and `page.getByRole('link', { name: 'Click here' })` / `page.getByText('Click here')` for loading a new notice. After clicking "Click here", wait for navigation (Playwright's click auto-waits); then assert there is still exactly one `#flash`. Start each scenario from a fresh browser context or fresh `page.goto('/notification_message')`; do not rely on cookies left by another test.

## Test Scenarios

### 1. Initial notification display

**Seed:** `e2e/seed.spec.ts`

#### 1.1. Navigating to /notification_message redirects and shows a notification

**File:** `e2e/notification-message/initial-notification.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/notification_message.
    - expect: The browser ends on https://the-internet.herokuapp.com/notification_message_rendered.
    - expect: The document title is "The Internet".
    - expect: Heading level 3 "Notification Message" is visible.
  2. Inspect the flash region `#flash-messages`.
    - expect: `#flash-messages` is visible and has `role="region"`, `aria-label="Messages"` and `aria-live="polite"`.
    - expect: There is exactly one `.flash` notice: `#flash` with classes `flash notice` and a `data-alert` attribute.
    - expect: `#flash` is visible and its text matches either `Action successful` or `Action unsuccesful, please try again`.
  3. Inspect the close control inside the notice.
    - expect: There is exactly one `#flash a.close` link.
    - expect: It has text `×`, `href="#"`, and `aria-label="Close"`.

#### 1.2. Message is always one of the two expected notices across loads

**File:** `e2e/notification-message/message-randomness-set.spec.ts`

**Steps:**
  1. Navigate to /notification_message and read the notice text.
    - expect: The message is one of `Action successful` or `Action unsuccesful, please try again` (exact spelling).
    - expect: Exactly one `#flash` notice is visible.
  2. Repeat direct `page.goto('/notification_message')` five more times (fresh server flash on each navigation).
    - expect: On every load, the final URL is /notification_message_rendered.
    - expect: On every load, there is exactly one `#flash.flash.notice` element with a message from the same two-string set.
    - expect: No load ever shows two notices simultaneously or an empty flash region.
    - expect: Tests must not require the two variants to alternate or both appear, because the selection is random.

#### 1.3. Direct visit to /notification_message_rendered without a flash shows no notice

**File:** `e2e/notification-message/direct-rendered-no-notice.spec.ts`

**Steps:**
  1. In a fresh browser context, navigate directly to https://the-internet.herokuapp.com/notification_message_rendered.
    - expect: The response status is 200 and the URL is https://the-internet.herokuapp.com/notification_message_rendered.
    - expect: Heading level 3 "Notification Message" is visible.
    - expect: There are zero `#flash` elements and zero `.flash` elements.
    - expect: `#flash-messages` text is empty.
    - expect: The "Click here" link is still present.

### 2. Loading new notices

**Seed:** `e2e/seed.spec.ts`

#### 2.1. Clicking "Click here" loads a new notification

**File:** `e2e/notification-message/click-here-loads-new-message.spec.ts`

**Steps:**
  1. Navigate to /notification_message and confirm one notice is visible.
    - expect: URL is /notification_message_rendered and one `#flash.flash.notice` is visible with a message from the two-string set.
  2. Click the "Click here" link and wait for the page to finish loading.
    - expect: The URL remains https://the-internet.herokuapp.com/notification_message_rendered.
    - expect: Heading "Notification Message" is visible.
    - expect: Exactly one `#flash.flash.notice` is visible and its message is again one of `Action successful` or `Action unsuccesful, please try again`.
    - expect: The close link `#flash a.close` is present.
    - expect: Do not assert that the message text changed.

#### 2.2. Repeated "Click here" clicks always leave a single valid notice

**File:** `e2e/notification-message/repeated-click-here.spec.ts`

**Steps:**
  1. Navigate to /notification_message.
    - expect: One `#flash` notice is visible.
  2. Click "Click here" five times in a row, waiting for the reloaded page after each click.
    - expect: After each click the page is on /notification_message_rendered.
    - expect: After each click there is exactly one `#flash.flash.notice` element (never zero and never two).
    - expect: After each click the notice text matches one of the two expected strings.
  3. Verify the other page content is intact after the clicks.
    - expect: Heading "Notification Message" is visible.
    - expect: The "Click here" link is visible and enabled.

#### 2.3. Plain reload clears the displayed notification

**File:** `e2e/notification-message/reload-clears-notice.spec.ts`

**Steps:**
  1. Navigate to /notification_message.
    - expect: One `#flash.flash.notice` is visible on /notification_message_rendered.
  2. Reload the page with `page.reload()`.
    - expect: The URL is still /notification_message_rendered and heading "Notification Message" is visible.
    - expect: `#flash` is not present (zero `#flash` / `.flash` elements), and `#flash-messages` text is empty.
    - expect: The "Click here" link remains visible.
  3. Reload once more.
    - expect: The flash region remains empty with zero `.flash` elements.

### 3. Dismissing the notification

**Seed:** `e2e/seed.spec.ts`

#### 3.1. Close link dismisses the notification without leaving the page

**File:** `e2e/notification-message/close-dismisses-notice.spec.ts`

**Steps:**
  1. Navigate to /notification_message.
    - expect: One visible `#flash` notice is shown with the close link `a.close` (`aria-label="Close"`, text `×`).
    - expect: The URL is /notification_message_rendered.
  2. Click the close link `#flash a.close`.
    - expect: After the fade-out animation completes, `#flash` is removed from the DOM (`expect(page.locator('#flash')).toHaveCount(0)`); use auto-waiting assertions rather than a fixed sleep.
    - expect: `#flash-messages` has zero `.flash` children and its text is empty.
    - expect: The URL stays https://the-internet.herokuapp.com/notification_message_rendered and no hash fragment is added.
    - expect: Heading "Notification Message" and the "Click here" link remain visible.

#### 3.2. After dismissing, clicking "Click here" shows a new notification

**File:** `e2e/notification-message/dismiss-then-new-message.spec.ts`

**Steps:**
  1. Navigate to /notification_message and dismiss the notice by clicking `#flash a.close`.
    - expect: `#flash` is removed from the DOM (count 0).
  2. Click the "Click here" link and wait for the page to load.
    - expect: The URL is /notification_message_rendered.
    - expect: Exactly one `#flash.flash.notice` is visible again.
    - expect: Its text is one of `Action successful` or `Action unsuccesful, please try again`.
    - expect: Its close link is present.

#### 3.3. Dismissal remains cleared across a reload

**File:** `e2e/notification-message/dismiss-then-reload.spec.ts`

**Steps:**
  1. Navigate to /notification_message and click `#flash a.close`, then wait until `#flash` is removed from the DOM.
    - expect: `#flash` count is 0 and `#flash-messages` is empty.
  2. Reload the page.
    - expect: The page stays on /notification_message_rendered with heading "Notification Message" visible.
    - expect: `#flash` count remains 0 and `#flash-messages` text is empty.
    - expect: The "Click here" link is visible.
