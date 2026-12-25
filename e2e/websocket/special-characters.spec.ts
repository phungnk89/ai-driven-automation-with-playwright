// spec: specs/websocket.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Sending and echoing messages', () => {
  test('Special characters, HTML-like content, empty, and whitespace messages', async ({
    page,
  }) => {
    const greeting = 'Connected. Send a message and the server sends it back.';
    let dialogFired = false;
    page.on('dialog', async (dialog) => {
      dialogFired = true;
      await dialog.dismiss();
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
      await expect(items.first()).toHaveClass('message received');
      await expect(items.first()).toHaveText(greeting);
    });

    await test.step("With #message empty, click 'Send' and press Enter in #message.", async () => {
      await send.click();
      await input.press('Enter');

      // expect: #messages still has exactly 1 item (the greeting); nothing is sent for an empty message.
      await expect(items).toHaveCount(1);

      // expect: #connection text remains 'Connected'.
      await expect(connection).toHaveText('Connected');
    });

    await test.step("Fill #message with three spaces (' ') and click 'Send'.", async () => {
      await input.fill('   ');
      await send.click();
      await expect(receivedItems).toHaveCount(2);

      // expect: An item with class 'message sent' is appended whose textContent is exactly '   '.
      await expect(sentItems).toHaveCount(1);
      await expect(sentItems.first()).toHaveClass('message sent');
      expect(await sentItems.first().evaluate((el) => el.textContent)).toBe('   ');

      // expect: An item with class 'message received' is appended whose textContent is exactly 'Echo:    ' (the 'Echo: ' prefix followed by the three spaces).
      await expect(receivedItems).toHaveCount(2);
      await expect(receivedItems.last()).toHaveClass('message received');
      expect(await receivedItems.last().evaluate((el) => el.textContent)).toBe('Echo: ' + '   ');

      // expect: #connection text remains 'Connected'.
      await expect(connection).toHaveText('Connected');
    });

    await test.step('Fill #message with `<script>alert("x")</script> & "quotes" \'single\' 😀 日本語` and click \'Send\'.', async () => {
      const htmlMessage = `<script>alert("x")</script> & "quotes" 'single' 😀 日本語`;
      await input.fill(htmlMessage);
      await send.click();
      await expect(receivedItems).toHaveCount(3);

      // expect: A sent item is appended with that exact textContent.
      await expect(sentItems).toHaveCount(2);
      expect(await sentItems.last().evaluate((el) => el.textContent)).toBe(htmlMessage);

      // expect: The received item has textContent `Echo: <script>alert("x")</script> & "quotes" 'single' 😀 日本語`.
      expect(await receivedItems.last().evaluate((el) => el.textContent)).toBe(
        `Echo: ${htmlMessage}`,
      );

      // expect: The received item's innerHTML is escaped (no `<script>` element is created inside #messages), no browser dialog opens, and #connection stays 'Connected'.
      const receivedHtml = await receivedItems.last().evaluate((el) => el.innerHTML);
      expect(receivedHtml).toContain('&lt;script&gt;');
      expect(receivedHtml).toContain('&amp;');
      await expect(page.locator('#messages script')).toHaveCount(0);
      expect(dialogFired).toBe(false);
      await expect(connection).toHaveText('Connected');
    });

    await test.step("Fill #message with 'Echo: nested' and click 'Send'.", async () => {
      await input.fill('Echo: nested');
      await send.click();
      await expect(receivedItems).toHaveCount(4);

      // expect: The received item textContent is exactly 'Echo: Echo: nested' (the server always adds one 'Echo: ' prefix).
      expect(await receivedItems.last().evaluate((el) => el.textContent)).toBe(
        'Echo: Echo: nested',
      );
    });
  });
});
