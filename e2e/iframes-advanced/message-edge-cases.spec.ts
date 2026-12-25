// spec: specs/iframes-advanced.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('postMessage communication', () => {
  test('Message listener handles unknown and malformed messages', async ({ page }) => {
    await test.step("Navigate to /iframes_advanced and post { from: 'custom', text: 'payload' } to the page window.", async () => {
      await page.goto('/iframes_advanced');
      await page.evaluate(() => window.postMessage({ from: 'custom', text: 'payload' }, '*'));

      // expect: #message-log becomes 'Message from the custom frame: payload'.
      await expect(page.locator('#message-log')).toHaveText(
        'Message from the custom frame: payload',
      );
    });

    await test.step("Post a message without a from field, such as { text: 'hi' }.", async () => {
      await page.evaluate(() => window.postMessage({ text: 'hi' }, '*'));
      // eslint-disable-next-line playwright/no-wait-for-timeout -- timing window: malformed messages must be ignored
      await page.waitForTimeout(200);

      // expect: #message-log keeps its previous value and is not changed to an 'undefined' message.
      await expect(page.locator('#message-log')).toHaveText(
        'Message from the custom frame: payload',
      );
    });

    await test.step("Post { from: 'test' } with no text field.", async () => {
      await page.evaluate(() => window.postMessage({ from: 'test' }, '*'));

      // expect: #message-log becomes 'Message from the test frame: undefined'.
      await expect(page.locator('#message-log')).toHaveText(
        'Message from the test frame: undefined',
      );

      // expect: No exception is thrown.
      expect(await page.evaluate(() => document.querySelector('#message-log')?.textContent)).toBe(
        'Message from the test frame: undefined',
      );
    });

    await test.step("Post the plain string 'plain string' and then null.", async () => {
      await page.evaluate(() => {
        window.postMessage('plain string', '*');
        window.postMessage(null, '*');
      });
      // eslint-disable-next-line playwright/no-wait-for-timeout -- timing window: malformed messages must be ignored
      await page.waitForTimeout(200);

      // expect: #message-log keeps the value 'Message from the test frame: undefined'.
      await expect(page.locator('#message-log')).toHaveText(
        'Message from the test frame: undefined',
      );

      // expect: Non-object and null payloads are ignored.
      await expect(page.locator('#message-log')).toHaveText(
        'Message from the test frame: undefined',
      );
    });
  });
});
