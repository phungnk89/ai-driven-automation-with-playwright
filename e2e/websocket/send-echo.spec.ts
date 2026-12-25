// spec: specs/websocket.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Sending and echoing messages', () => {
  test('Send a message with the Send button and receive its echo', async ({ page }) => {
    const greeting = 'Connected. Send a message and the server sends it back.';
    const sent: string[] = [];
    const received: string[] = [];
    page.on('websocket', (ws) => {
      ws.on('framesent', (event) => sent.push(String(event.payload)));
      ws.on('framereceived', (event) => received.push(String(event.payload)));
    });

    const connection = page.locator('#connection');
    const input = page.locator('#message');
    const send = page.locator('#send');
    const items = page.locator('#messages li');

    await test.step("Navigate to /websocket, click 'Connect' and wait for #connection text 'Connected'.", async () => {
      await page.goto('/websocket');
      await page.locator('#connect').click();
      await expect(connection).toHaveText('Connected');

      // expect: #messages has 1 received greeting item.
      await expect(items).toHaveCount(1);
      await expect(items.first()).toHaveClass('message received');
      await expect(items.first()).toHaveText(greeting);

      // expect: #message and #send are enabled.
      await expect(input).toBeEnabled();
      await expect(send).toBeEnabled();
    });

    await test.step("Fill #message with 'hello world' and click 'Send'.", async () => {
      await input.fill('hello world');
      await send.click();

      // expect: #message value is cleared immediately after sending.
      await expect(input).toHaveValue('');

      // expect: #message remains enabled and #connection text remains 'Connected'.
      await expect(input).toBeEnabled();
      await expect(connection).toHaveText('Connected');
    });

    await test.step('Wait for the echo to appear in #messages.', async () => {
      await expect(items).toHaveCount(3);

      // expect: #messages turns into the greeting plus two new items in order: an item with class 'message sent' and text 'hello world', then an item with class 'message received' and text 'Echo: hello world'.
      await expect(items.nth(0)).toHaveClass('message received');
      await expect(items.nth(0)).toHaveText(greeting);
      await expect(items.nth(1)).toHaveClass('message sent');
      await expect(items.nth(1)).toHaveText('hello world');
      await expect(items.nth(2)).toHaveClass('message received');
      await expect(items.nth(2)).toHaveText('Echo: hello world');

      // expect: Captured WebSocket frames include framesent payload 'hello world' and framereceived payload 'Echo: hello world'.
      await expect.poll(() => sent).toContain('hello world');
      await expect.poll(() => received).toContain('Echo: hello world');

      // expect: #messages contains exactly 3 items in total (greeting, sent, received).
      await expect(items).toHaveCount(3);
    });
  });
});
