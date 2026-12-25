// spec: specs/context-menu.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Right-Click Alert Behavior', () => {
  test('Left-click and double-click inside the box do not trigger an alert', async ({ page }) => {
    let records: Array<{ type: string; message: string }>;
    let hotSpot: import('@playwright/test').Locator;

    await test.step('Navigate to https://the-internet.herokuapp.com/context_menu, attach a dialog listener, then left-click the center of...', async () => {
      records = [];
      page.on('dialog', async (dialog) => {
        records.push({ type: dialog.type(), message: dialog.message() });
        await dialog.accept();
      });

      await page.goto('/context_menu');
      hotSpot = page.locator('#hot-spot');
      await expect(hotSpot).toBeVisible();

      await hotSpot.click();
      // eslint-disable-next-line playwright/no-wait-for-timeout -- negative assertion: no dialog should fire
      await page.waitForTimeout(200);

      // expect: No dialog event is emitted.
      expect(records).toHaveLength(0);

      // expect: The page URL remains https://the-internet.herokuapp.com/context_menu.
      await expect(page).toHaveURL('/context_menu');
    });

    await test.step('Double-click the center of div#hot-spot.', async () => {
      await hotSpot.dblclick();
      // eslint-disable-next-line playwright/no-wait-for-timeout -- negative assertion: no dialog should fire
      await page.waitForTimeout(200);

      // expect: No dialog event is emitted and the page URL is unchanged.
      expect(records).toHaveLength(0);
      await expect(page).toHaveURL('/context_menu');

      // expect: heading 'Context Menu' and div#hot-spot remain visible.
      await expect(page.getByRole('heading', { level: 3, name: 'Context Menu' })).toBeVisible();
      await expect(hotSpot).toBeVisible();
    });
  });
});
