// spec: specs/websocket.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Message limits and server-initiated closes', () => {
  test('Message at the maximum accepted size (992 bytes) is echoed', async ({ page }) => {
    const greeting = 'Connected. Send a message and the server sends it back.';
    const connect = page.locator('#connect');
    const disconnect = page.locator('#disconnect');
    const connection = page.locator('#connection');
    const input = page.locator('#message');
    const send = page.locator('#send');
    const items = page.locator('#messages li');
    const sentItems = page.locator('#messages li.message.sent');
    const receivedItems = page.locator('#messages li.message.received');

    await test.step("Navigate to /websocket, click 'Connect' and wait for #connection text 'Connected'.", async () => {
      await page.goto('/websocket');
      await connect.click();
      await expect(connection).toHaveText('Connected');

      // expect: #connection text is 'Connected'.
      await expect(connection).toHaveText('Connected');
    });

    await test.step("Fill #message with exactly 992 ASCII characters ('a'.repeat(992)) and click 'Send'; wait for the echo.", async () => {
      const ascii = 'a'.repeat(992);
      await input.fill(ascii);
      await send.click();
      await expect(receivedItems).toHaveCount(2);

      // expect: #connection text remains 'Connected'.
      await expect(connection).toHaveText('Connected');

      // expect: #messages contains 3 items: the greeting, a sent item with textContent 'a'.repeat(992), and a received item with textContent 'Echo: ' + 'a'.repeat(992).
      await expect(items).toHaveCount(3);
      await expect(items.nth(0)).toHaveClass('message received');
      await expect(items.nth(0)).toHaveText(greeting);
      await expect(sentItems).toHaveCount(1);
      await expect(sentItems.first()).toHaveClass('message sent');
      expect(await sentItems.first().evaluate((el) => el.textContent)).toBe(ascii);
      await expect(receivedItems).toHaveCount(2);
      expect(await receivedItems.last().evaluate((el) => el.textContent)).toBe(`Echo: ${ascii}`);

      // expect: #disconnect and #send remain enabled.
      await expect(disconnect).toBeEnabled();
      await expect(send).toBeEnabled();
    });

    await test.step("Reload the page, reconnect, then fill #message with 248 emoji ('😀'.repeat(248), 992 UTF-8 bytes) and click 'Send'; w...", async () => {
      await page.reload({ waitUntil: 'load' });
      await connect.click();
      await expect(connection).toHaveText('Connected');
      const emoji = '😀'.repeat(248);
      await input.fill(emoji);
      await send.click();
      await expect(receivedItems).toHaveCount(2);

      // expect: #connection text remains 'Connected'.
      await expect(connection).toHaveText('Connected');

      // expect: The last received item's textContent is 'Echo: ' + '😀'.repeat(248).
      expect(await receivedItems.last().evaluate((el) => el.textContent)).toBe(`Echo: ${emoji}`);

      // expect: #messages has 3 items in total.
      await expect(items).toHaveCount(3);
    });

    await test.step("Reload the page, reconnect, then fill #message with 496 'é' characters ('é'.repeat(496), 992 UTF-8 bytes) and click '...", async () => {
      await page.reload({ waitUntil: 'load' });
      await connect.click();
      await expect(connection).toHaveText('Connected');
      const accented = 'é'.repeat(496);
      await input.fill(accented);
      await send.click();
      await expect(receivedItems).toHaveCount(2);

      // expect: #connection text remains 'Connected'.
      await expect(connection).toHaveText('Connected');

      // expect: The last received item's textContent is 'Echo: ' + 'é'.repeat(496).
      expect(await receivedItems.last().evaluate((el) => el.textContent)).toBe(`Echo: ${accented}`);

      // expect: The limit is byte-based, not character-based (992 bytes accepted regardless of character count).
      await expect(items).toHaveCount(3);
      expect(await sentItems.first().evaluate((el) => el.textContent)).toBe(accented);
    });
  });
});
