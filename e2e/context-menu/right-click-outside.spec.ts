// spec: specs/context-menu.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Right-Click Alert Behavior', () => {
  test('Right-clicking outside the box does not trigger an alert', async ({ page }) => {
    // 1. Navigate to https://the-internet.herokuapp.com/context_menu, attach a dialog listener, and read the bounding box of div#hot-spot.
    const records: Array<{ type: string; message: string }> = [];
    page.on('dialog', async (dialog) => {
      records.push({ type: dialog.type(), message: dialog.message() });
      await dialog.accept();
    });

    await page.goto('/context_menu');
    const hotSpot = page.locator('#hot-spot');

    // expect: div#hot-spot is visible and the listener has recorded no dialogs.
    await expect(hotSpot).toBeVisible();
    expect(records).toHaveLength(0);
    const box = await hotSpot.boundingBox();
    expect(box).not.toBeNull();

    // 2. Right-click the heading 'Context Menu', the first instruction paragraph, and with page.mouse.click at points just outside the box: (box.x - 2, box.y + 50) and (box.x + 50, box.y + box.height + 2).
    await page.getByRole('heading', { level: 3, name: 'Context Menu' }).click({ button: 'right' });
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
