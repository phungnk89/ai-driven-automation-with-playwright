// spec: specs/context-menu.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Navigation and Page Chrome', () => {
  test('Header navigation works and returning to the page preserves the alert behavior', async ({
    page,
  }) => {
    const records: Array<{ type: string; message: string }> = [];
    const mode: 'accept' | 'dismiss' = 'accept';
    page.on('dialog', async (dialog) => {
      records.push({ type: dialog.type(), message: dialog.message() });
      if (mode === 'accept') {
        await dialog.accept();
      } else {
        await dialog.dismiss();
      }
    });

    await test.step("Navigate to https://the-internet.herokuapp.com/context_menu and click the 'Skip to content' link.", async () => {
      await page.goto('/context_menu');
      // The skip link is visually hidden until focused, so focus it with the keyboard first.
      await page.getByRole('link', { name: 'Skip to content' }).focus();
      await page.keyboard.press('Enter');

      // expect: The page URL becomes https://the-internet.herokuapp.com/context_menu#content.
      await expect(page).toHaveURL('/context_menu#content');

      // expect: Heading 'Context Menu' remains visible and no dialog appears.
      await expect(page.getByRole('heading', { level: 3, name: 'Context Menu' })).toBeVisible();
      expect(records).toHaveLength(0);
    });

    await test.step("Click the 'The Internet: home' link.", async () => {
      await page.getByRole('link', { name: 'The Internet: home' }).click();

      // expect: The page URL is https://the-internet.herokuapp.com/ and heading level 1 'Welcome to the-internet' is visible.
      await expect(page).toHaveURL('/');
      await expect(
        page.getByRole('heading', { level: 1, name: 'Welcome to the-internet' }),
      ).toBeVisible();
    });

    await test.step('Go back in history (page.goBack()) to /context_menu, attach a dialog handler, and right-click the center of div#hot-s...', async () => {
      await page.goBack();

      // expect: The page URL is https://the-internet.herokuapp.com/context_menu and heading 'Context Menu' is visible.
      // (The skip-link step added a #content fragment, so history may restore it.)
      await expect(page).toHaveURL(/\/context_menu(#content)?$/);
      await expect(page.getByRole('heading', { level: 3, name: 'Context Menu' })).toBeVisible();

      await page.locator('#hot-spot').click({ button: 'right' });
      await expect.poll(() => records.length).toBe(1);

      // expect: The right-click emits an alert dialog with message 'You selected a context menu'.
      expect(records[0]).toEqual({
        type: 'alert',
        message: 'You selected a context menu',
      });
    });
  });
});
