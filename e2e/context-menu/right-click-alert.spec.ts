// spec: specs/context-menu.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Right-Click Alert Behavior', () => {
  test('Right-click inside the box triggers an alert with the expected message', async ({
    page,
  }) => {
    let observedDialogs: import('@playwright/test').Dialog[];
    let hotSpot: import('@playwright/test').Locator;

    await test.step('Navigate to https://the-internet.herokuapp.com/context_menu and wait for the page to be ready, with a dialog listener...', async () => {
      observedDialogs = [];
      page.on('dialog', (dialog) => {
        observedDialogs.push(dialog);
      });

      await page.goto('/context_menu');
      hotSpot = page.locator('#hot-spot');

      // expect: div#hot-spot is visible and no dialog has appeared yet.
      await expect(hotSpot).toBeVisible();
      expect(observedDialogs).toHaveLength(0);
    });

    await test.step("Right-click in the center of div#hot-spot (`locator('#hot-spot').click({ button: 'right' })`) and inspect the dialog...", async () => {
      const dialogPromise = page.waitForEvent('dialog');
      const clickPromise = hotSpot.click({ button: 'right' });
      const dialog = await dialogPromise;

      // expect: A dialog event is emitted.
      expect(observedDialogs).toHaveLength(1);

      // expect: The dialog type is 'alert' and its message is exactly 'You selected a context menu'.
      expect(dialog.type()).toBe('alert');
      expect(dialog.message()).toBe('You selected a context menu');

      await dialog.accept();
      await clickPromise;

      // expect: After accepting the dialog, the page URL is still https://the-internet.herokuapp.com/context_menu and heading 'Context Menu' remains visible.
      await expect(page).toHaveURL('/context_menu');
      await expect(page.getByRole('heading', { level: 3, name: 'Context Menu' })).toBeVisible();
    });
  });
});
