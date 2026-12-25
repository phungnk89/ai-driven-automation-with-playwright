// spec: specs/iframes-advanced.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('postMessage communication', () => {
  test('Sandboxed frame sends a message to the page', async ({ page }) => {
    let frame: import('@playwright/test').FrameLocator;

    await test.step("Navigate to /iframes_advanced and click the 'Send a message to the page' button inside #sandboxed-frame.", async () => {
      await page.goto('/iframes_advanced');
      frame = page.frameLocator('#sandboxed-frame');
      await frame.getByRole('button', { name: 'Send a message to the page' }).click();

      // expect: #message-log text becomes 'Message from the sandboxed frame: hello'.
      await expect(page.locator('#message-log')).toHaveText(
        'Message from the sandboxed frame: hello',
      );

      // expect: The button inside the frame changes to 'Message sent'.
      await expect(frame.getByRole('button', { name: 'Message sent' })).toBeVisible();

      // expect: #parent-access still reads 'The page can't read the sandboxed frame'.
      await expect(page.locator('#parent-access')).toHaveText(
        "The page can't read the sandboxed frame",
      );

      // expect: The top-level URL remains /iframes_advanced.
      await expect(page).toHaveURL('/iframes_advanced');
    });

    await test.step('Click the same frame button a second time.', async () => {
      await frame.getByRole('button', { name: 'Message sent' }).click();

      // expect: #message-log remains 'Message from the sandboxed frame: hello'.
      await expect(page.locator('#message-log')).toHaveText(
        'Message from the sandboxed frame: hello',
      );

      // expect: The frame button still reads 'Message sent' and no error is thrown.
      await expect(frame.getByRole('button', { name: 'Message sent' })).toBeVisible();
      await expect(page.locator('#message-log')).toHaveText(
        'Message from the sandboxed frame: hello',
      );
    });
  });
});
