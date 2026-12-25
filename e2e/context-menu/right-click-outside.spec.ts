// spec: specs/context-menu.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Right-Click Alert Behavior', () => {
  test('Right-clicking outside the box does not trigger an alert', async ({ page }) => {
    let records: Array<{ type: string; message: string }>;
    let box: { x: number; y: number; width: number; height: number } | null;

    await test.step('Navigate to https://the-internet.herokuapp.com/context_menu, attach a dialog listener, and read the bounding box of d...', async () => {
      records = [];
      page.on('dialog', async (dialog) => {
        records.push({ type: dialog.type(), message: dialog.message() });
        await dialog.accept();
      });

      await page.goto('/context_menu');
      const hotSpot = page.locator('#hot-spot');

      // expect: div#hot-spot is visible and the listener has recorded no dialogs.
      await expect(hotSpot).toBeVisible();
      expect(records).toHaveLength(0);
      box = await hotSpot.boundingBox();
      expect(box).not.toBeNull();
    });

    await test.step("Right-click the heading 'Context Menu', the first instruction paragraph, and with page.mouse.click at points just out...", async () => {
      await page
        .getByRole('heading', { level: 3, name: 'Context Menu' })
        .click({ button: 'right' });
      await page.locator('.example > p').first().click({ button: 'right' });
      await page.mouse.click(box!.x - 2, box!.y + 50, { button: 'right' });
      await page.mouse.click(box!.x + 50, box!.y + box!.height + 2, {
        button: 'right',
      });
      // eslint-disable-next-line playwright/no-wait-for-timeout -- negative assertion: no dialog should fire
      await page.waitForTimeout(300);

      // expect: No dialog event is emitted for any of these clicks.
      expect(records).toHaveLength(0);

      // expect: The page URL remains https://the-internet.herokuapp.com/context_menu and heading 'Context Menu' remains visible.
      await expect(page).toHaveURL('/context_menu');
      await expect(page.getByRole('heading', { level: 3, name: 'Context Menu' })).toBeVisible();
    });
  });
});
