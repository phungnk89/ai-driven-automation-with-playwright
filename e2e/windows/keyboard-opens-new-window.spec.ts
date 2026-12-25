// spec: specs/windows.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { fullUrl } from '../../data/urls';

test.describe('Opening and managing new windows', () => {
  test('Keyboard activation of the link opens a new window', async ({ page, context }) => {
    await test.step('Navigate to /windows and focus the "Click Here" link.', async () => {
      await page.goto('/windows');
      const link = page.getByRole('link', { name: 'Click Here' });
      await link.focus();

      // expect: The link is focused.
      await expect(link).toBeFocused();
    });

    await test.step("Register `context.waitForEvent('page')` before pressing `Enter`, then press `Enter` on the focused link and await the...", async () => {
      const popupPromise = context.waitForEvent('page');
      await page.keyboard.press('Enter');
      const newPage = await popupPromise;
      await newPage.waitForLoadState('load');

      // expect: A new page opens with URL https://the-internet.herokuapp.com/windows/new.
      await expect(newPage).toHaveURL('/windows/new');

      // expect: The context now contains two pages.
      expect(context.pages()).toHaveLength(2);

      // expect: The new page title is "New Window" and heading "New Window" is visible.
      await expect(newPage).toHaveTitle('New Window');
      await expect(newPage.getByRole('heading', { level: 3, name: 'New Window' })).toBeVisible();

      // expect: The original page remains at /windows.
      expect(page.url()).toBe(fullUrl('/windows'));

      await newPage.close();
    });
  });
});
