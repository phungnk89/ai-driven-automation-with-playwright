// spec: specs/iframes-advanced.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('postMessage communication', () => {
  test('Shadow DOM frame sends a message to the page', async ({ page }) => {
    await test.step('Navigate to /iframes_advanced and click the button inside the shadow DOM iframe.', async () => {
      await page.goto('/iframes_advanced');
      const shadowFrame = page.locator('#frame-host').locator('#shadow-frame').contentFrame();
      await shadowFrame.getByRole('button', { name: 'Send a message to the page' }).click();

      // expect: #message-log text becomes 'Message from the shadow frame: hello'.
      await expect(page.locator('#message-log')).toHaveText('Message from the shadow frame: hello');

      // expect: The button inside #shadow-frame changes to 'Message sent'.
      await expect(shadowFrame.getByRole('button', { name: 'Message sent' })).toBeVisible();
    });

    await test.step('Click the sandboxed frame button afterwards.', async () => {
      const sandboxFrame = page.frameLocator('#sandboxed-frame');
      await sandboxFrame.getByRole('button', { name: 'Send a message to the page' }).click();

      // expect: #message-log is replaced by 'Message from the sandboxed frame: hello' (the log shows only the last message).
      await expect(page.locator('#message-log')).toHaveText(
        'Message from the sandboxed frame: hello',
      );

      // expect: No duplicate log entries are created.
      const logState = await page.locator('#message-log').evaluate((el) => ({
        childNodes: el.childNodes.length,
        text: el.textContent,
        innerHTML: el.innerHTML,
      }));
      expect(logState.childNodes).toBe(1);
      expect(logState.text).toBe('Message from the sandboxed frame: hello');
      expect(logState.innerHTML).toBe('Message from the sandboxed frame: hello');
    });
  });
});
