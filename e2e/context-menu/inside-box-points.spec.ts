// spec: specs/context-menu.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Right-Click Alert Behavior', () => {
  test('Right-clicking any point inside the box, including its dashed border, triggers the alert', async ({
    page,
  }) => {
    // 1. Navigate to https://the-internet.herokuapp.com/context_menu, attach a dialog handler that records and accepts dialogs, and read the bounding box of div#hot-spot.
    const records: Array<{ type: string; message: string }> = [];
    page.on('dialog', async (dialog) => {
      records.push({ type: dialog.type(), message: dialog.message() });
      await dialog.accept();
    });

    await page.goto('/context_menu');
    const hotSpot = page.locator('#hot-spot');
    const box = await hotSpot.boundingBox();

    // expect: div#hot-spot has a bounding box of width 250 and height 150.
    expect(box).not.toBeNull();
    expect(Math.round(box!.width)).toBe(250);
    expect(Math.round(box!.height)).toBe(150);

    // expect: No dialog has appeared yet.
    expect(records).toHaveLength(0);

    // 2. Right-click via page.mouse.click at the border top-left (box.x + 1, box.y + 1), the border bottom-right (box.x + 249, box.y + 149), the padding-box top-left (box.x + 6, box.y + 6), and the box center.
    const points: Array<[number, number]> = [
      [box!.x + 1, box!.y + 1],
      [box!.x + 249, box!.y + 149],
      [box!.x + 6, box!.y + 6],
      [box!.x + box!.width / 2, box!.y + box!.height / 2],
    ];
    for (let i = 0; i < points.length; i += 1) {
      const [x, y] = points[i];
      await page.mouse.click(x, y, { button: 'right' });
      await expect.poll(() => records.length).toBe(i + 1);
    }

    // expect: Each of the four right-clicks emits one dialog with type 'alert' and message 'You selected a context menu' (four dialogs total).
    expect(records).toHaveLength(4);
    for (const record of records) {
      expect(record).toEqual({
        type: 'alert',
        message: 'You selected a context menu',
      });
    }

    // expect: Right-click on the dashed border itself (1px inside the outer edge) triggers the alert just like the interior.
    expect(records).toHaveLength(4);

    // 3. Right-click using locator position { x: 10, y: 10 } inside div#hot-spot.
    await hotSpot.click({ button: 'right', position: { x: 10, y: 10 } });
    await expect.poll(() => records.length).toBe(5);

    // expect: One more dialog is emitted with message 'You selected a context menu' (five total), completing without an actionability timeout.
    expect(records).toHaveLength(5);
    expect(records[4]).toEqual({
      type: 'alert',
      message: 'You selected a context menu',
    });
  });
});
