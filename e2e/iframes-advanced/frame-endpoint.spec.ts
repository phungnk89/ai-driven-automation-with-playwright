// spec: specs/iframes-advanced.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Frame endpoint and edge cases', () => {
  test('Frame endpoint renders a standalone page', async ({ page }) => {
    await test.step('Navigate to /iframes_advanced/frame?name=alpha.', async () => {
      const response = await page.goto('/iframes_advanced/frame?name=alpha');

      // expect: The response status is 200.
      expect(response?.status()).toBe(200);

      // expect: The page title is 'Frame: alpha'.
      await expect(page).toHaveTitle('Frame: alpha');

      // expect: The page contains H4#frame-title 'Frame: alpha' and button#send-message 'Send a message to the page'.
      await expect(page.locator('h4#frame-title')).toHaveText('Frame: alpha');
      await expect(page.getByRole('heading', { level: 4, name: 'Frame: alpha' })).toBeVisible();
      await expect(page.locator('button#send-message')).toHaveText('Send a message to the page');
      await expect(page.getByRole('button', { name: 'Send a message to the page' })).toBeVisible();

      // expect: The standalone page has no links.
      await expect(page.locator('a')).toHaveCount(0);
    });

    await test.step("Click the 'Send a message to the page' button.", async () => {
      let navigations = 0;
      page.on('framenavigated', (frame) => {
        if (frame === page.mainFrame()) navigations++;
      });
      await page.locator('button#send-message').click();

      // expect: The button text changes to 'Message sent'.
      await expect(page.locator('button#send-message')).toHaveText('Message sent');

      // expect: The URL remains /iframes_advanced/frame?name=alpha and no navigation occurs.
      await expect(page).toHaveURL('/iframes_advanced/frame?name=alpha');
      expect(navigations).toBe(0);
    });
  });
});
