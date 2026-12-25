// spec: specs/websocket.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Message limits and server-initiated closes', () => {
  test('Server closes the connection after 30 seconds without messages', async ({ page }) => {
    test.setTimeout(90000);
    const greeting = 'Connected. Send a message and the server sends it back.';
    const closedStatus = 'Disconnected (code 1000: No messages for 30 seconds)';
    const connect = page.locator('#connect');
    const disconnect = page.locator('#disconnect');
    const connection = page.locator('#connection');
    const input = page.locator('#message');
    const send = page.locator('#send');
    const items = page.locator('#messages li');
    const receivedItems = page.locator('#messages li.message.received');

    let connectedAt: number;

    await test.step("Navigate to /websocket, click 'Connect' and wait for #connection text 'Connected'.", async () => {
      await page.goto('/websocket');
      await connect.click();
      await expect(connection).toHaveText('Connected');
      connectedAt = Date.now();

      // expect: #messages shows only the greeting; #message is enabled.
      await expect(items).toHaveCount(1);
      await expect(receivedItems).toHaveCount(1);
      await expect(receivedItems.first()).toHaveText(greeting);
      await expect(input).toBeEnabled();

      // expect: Allow an increased test timeout (e.g. 60 seconds) because this scenario waits about 30 seconds.
    });

    await test.step("Do not send any message; wait for #connection text to start with 'Disconnected'.", async () => {
      await expect(connection).toHaveText(/^Disconnected/, { timeout: 45000 });
      const elapsed = Date.now() - connectedAt;

      // expect: The close occurs about 30 seconds after connecting (observed at roughly 30.7 seconds).
      expect(elapsed).toBeGreaterThanOrEqual(25000);

      // expect: #connection exact text is 'Disconnected (code 1000: No messages for 30 seconds)'.
      await expect(connection).toHaveText(closedStatus);

      // expect: #connect is enabled; #disconnect, #message and #send are disabled.
      await expect(connect).toBeEnabled();
      await expect(disconnect).toBeDisabled();
      await expect(input).toBeDisabled();
      await expect(send).toBeDisabled();

      // expect: #messages still contains only the greeting received item (1 item); no echo items were added.
      await expect(items).toHaveCount(1);
      await expect(receivedItems).toHaveCount(1);
      await expect(receivedItems.first()).toHaveText(greeting);
    });

    await test.step("Click 'Connect' again and wait for #connection text 'Connected'.", async () => {
      await connect.click();
      await expect(connection).toHaveText('Connected');

      // expect: #messages shows exactly 1 received greeting item.
      await expect(items).toHaveCount(1);
      await expect(receivedItems).toHaveCount(1);
      await expect(receivedItems.first()).toHaveText(greeting);

      // expect: Fill #message with 'after-idle' and click 'Send' and wait for the echo; #messages shows received 'Echo: after-idle' and #connection stays 'Connected'.
      await input.fill('after-idle');
      await send.click();
      await expect(receivedItems).toHaveCount(2, { timeout: 10000 });
      await expect(receivedItems.last()).toHaveText('Echo: after-idle');
      await expect(connection).toHaveText('Connected');
    });
  });
});
