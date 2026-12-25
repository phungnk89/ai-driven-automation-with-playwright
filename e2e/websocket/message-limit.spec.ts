// spec: specs/websocket.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Message limits and server-initiated closes', () => {
  test('Server closes the connection after 100 messages', async ({ page }) => {
    test.setTimeout(120000);
    const greeting = 'Connected. Send a message and the server sends it back.';
    const closedStatus = 'Disconnected (code 1000: Message limit (100) reached)';
    const connect = page.locator('#connect');
    const disconnect = page.locator('#disconnect');
    const connection = page.locator('#connection');
    const input = page.locator('#message');
    const send = page.locator('#send');
    const items = page.locator('#messages li');
    const receivedItems = page.locator('#messages li.message.received');

    await test.step("Navigate to /websocket, click 'Connect' and wait for #connection text 'Connected'.", async () => {
      await page.goto('/websocket');
      await connect.click();
      await expect(connection).toHaveText('Connected');

      // expect: #messages shows only the greeting.
      await expect(items).toHaveCount(1);
      await expect(receivedItems).toHaveCount(1);
      await expect(receivedItems.first()).toHaveText(greeting);
    });

    await test.step('Repeatedly send numbered messages using a loop: before each iteration check that #send is enabled; if enabled, fill #...', async () => {
      for (let n = 1; n <= 110; n++) {
        if (!(await send.isEnabled())) break;
        await input.fill('m' + n);
        try {
          await send.click({ timeout: 3000 });
        } catch {
          break;
        }
        // Wait until this message's echo is received or the connection has closed.
        await expect
          .poll(
            async () => {
              if (!(await send.isEnabled())) return true;
              const last = (await receivedItems.last().textContent()) ?? '';
              return last === `Echo: m${n}`;
            },
            { timeout: 10000 },
          )
          .toBe(true);
      }

      // expect: The loop exits because #send becomes disabled after the server closes the connection (at or before 110 sends); the loop must re-check that #send is enabled before each click so it never attempts to click the disabled button.
      await expect(send).toBeDisabled({ timeout: 15000 });
    });

    await test.step("Wait for the close to settle (status no longer 'Connected' and #send disabled).", async () => {
      await expect(connection).not.toHaveText('Connected', { timeout: 15000 });

      // expect: #connection exact text is 'Disconnected (code 1000: Message limit (100) reached)'.
      await expect(connection).toHaveText(closedStatus);

      // expect: #connect is enabled; #disconnect, #message and #send are disabled.
      await expect(connect).toBeEnabled();
      await expect(disconnect).toBeDisabled();
      await expect(input).toBeDisabled();
      await expect(send).toBeDisabled();

      // expect: #messages contains exactly 101 items with class 'message received' (the greeting plus 'Echo: m1' through 'Echo: m100') and the last received item's textContent is 'Echo: m100'.
      await expect(receivedItems).toHaveCount(101);
      await expect(receivedItems.last()).toHaveText('Echo: m100');

      // expect: #messages contains 100 'Echo: m<n>' received items; exact count of 'message sent' items is not asserted because sends issued while the server was closing may still be appended locally.
      const echoCount = await receivedItems.evaluateAll(
        (els) => els.filter((el) => (el.textContent ?? '').startsWith('Echo: ')).length,
      );
      expect(echoCount).toBe(100);
    });

    await test.step("Click 'Connect' again and wait for #connection text 'Connected'.", async () => {
      await connect.click();
      await expect(connection).toHaveText('Connected');

      // expect: #messages is reset to exactly 1 received greeting item.
      await expect(items).toHaveCount(1);
      await expect(receivedItems).toHaveCount(1);
      await expect(receivedItems.first()).toHaveText(greeting);

      // expect: Fill #message with 'after-limit' and click 'Send'; #messages shows received 'Echo: after-limit' and #connection stays 'Connected'.
      await input.fill('after-limit');
      await send.click();
      await expect(receivedItems).toHaveCount(2, { timeout: 10000 });
      await expect(receivedItems.last()).toHaveText('Echo: after-limit');
      await expect(connection).toHaveText('Connected');
    });
  });
});
