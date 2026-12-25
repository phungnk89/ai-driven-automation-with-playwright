// spec: specs/websocket.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Sending and echoing messages', () => {
  test('Submit with Enter and send multiple messages in order', async ({ page }) => {
    const greeting = 'Connected. Send a message and the server sends it back.';
    const received: string[] = [];
    const sentFrames: string[] = [];
    page.on('websocket', (ws) => {
      ws.on('framesent', (event) => sentFrames.push(String(event.payload)));
      ws.on('framereceived', (event) => received.push(String(event.payload)));
    });

    const connection = page.locator('#connection');
    const input = page.locator('#message');
    const send = page.locator('#send');
    const items = page.locator('#messages li');
    const sentItems = page.locator('#messages li.message.sent');
    const receivedItems = page.locator('#messages li.message.received');

    await test.step("Navigate to /websocket, click 'Connect' and wait for #connection text 'Connected'.", async () => {
      await page.goto('/websocket');
      await page.locator('#connect').click();
      await expect(connection).toHaveText('Connected');

      // expect: #messages shows only the greeting.
      await expect(items).toHaveCount(1);
      await expect(receivedItems).toHaveCount(1);
      await expect(receivedItems.first()).toHaveText(greeting);
    });

    await test.step("Fill #message with 'first' and press Enter while focus is in #message.", async () => {
      await input.fill('first');
      await input.press('Enter');

      // expect: #message value is cleared.
      await expect(input).toHaveValue('');

      // expect: #messages gains a sent item 'first'.
      await expect(sentItems).toHaveCount(1);
      await expect(sentItems.first()).toHaveClass('message sent');
      await expect(sentItems.first()).toHaveText('first');
    });

    await test.step("Wait for the echo of 'first', then fill #message with 'second' and click 'Send'; wait for the echo of 'second'.", async () => {
      await expect(receivedItems).toHaveCount(2);

      // expect: After 'first' is echoed, #messages has 3 items: received greeting, sent 'first', received 'Echo: first'.
      await expect(items).toHaveCount(3);
      await expect(items.nth(0)).toHaveClass('message received');
      await expect(items.nth(0)).toHaveText(greeting);
      await expect(items.nth(1)).toHaveClass('message sent');
      await expect(items.nth(1)).toHaveText('first');
      await expect(items.nth(2)).toHaveClass('message received');
      await expect(items.nth(2)).toHaveText('Echo: first');

      await input.fill('second');
      await send.click();
      await expect(receivedItems).toHaveCount(3);

      // expect: After 'second' is echoed, #messages has 5 items: the previous 3, then sent 'second', received 'Echo: second'.
      await expect(items).toHaveCount(5);
      await expect(items.nth(3)).toHaveClass('message sent');
      await expect(items.nth(3)).toHaveText('second');
      await expect(items.nth(4)).toHaveClass('message received');
      await expect(items.nth(4)).toHaveText('Echo: second');

      // expect: #connection text stays 'Connected' throughout.
      await expect(connection).toHaveText('Connected');
    });

    await test.step("Without pausing, fill #message with 'third', then send 'fourth' and 'fifth' in quick succession (fill + click 'Send'...", async () => {
      for (const message of ['third', 'fourth', 'fifth']) {
        await input.fill(message);
        await send.click();
      }
      await expect(receivedItems).toHaveCount(6);

      // expect: The three new 'message sent' items read exactly 'third', 'fourth', 'fifth' in that order.
      await expect(sentItems).toHaveCount(5);
      expect(await sentItems.evaluateAll((els) => els.map((el) => el.textContent))).toEqual([
        'first',
        'second',
        'third',
        'fourth',
        'fifth',
      ]);

      // expect: The three new 'message received' items read exactly 'Echo: third', 'Echo: fourth', 'Echo: fifth' in that order.
      const echoes = ['Echo: first', 'Echo: second', 'Echo: third', 'Echo: fourth', 'Echo: fifth'];
      await expect(receivedItems).toHaveCount(6);
      expect(await receivedItems.evaluateAll((els) => els.map((el) => el.textContent))).toEqual([
        greeting,
        ...echoes,
      ]);

      // expect: Total #messages item count is 11 (greeting + 5 sent + 5 received).
      await expect(items).toHaveCount(11);

      // expect: Framereceived payloads for the run read 'Echo: first' through 'Echo: fifth' in send order.
      await expect.poll(() => received).toEqual([greeting, ...echoes]);

      // expect: Do not assert strict alternation of sent/received items for the rapid sends; assert sent items and received echo items separately.
      expect(sentFrames).toEqual(['first', 'second', 'third', 'fourth', 'fifth']);
      await expect(connection).toHaveText('Connected');
    });
  });
});
