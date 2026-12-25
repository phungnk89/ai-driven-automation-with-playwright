// spec: specs/pointer-events.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Sortable list', () => {
  test('Dragging First below the list moves it to the end and reports only on drop', async ({
    page,
  }) => {
    let first: import('@playwright/test').Locator;
    let firstBox: { x: number; y: number; width: number; height: number };
    let fourthBox: { x: number; y: number; width: number; height: number };
    let listBox: { x: number; y: number; width: number; height: number };

    await test.step('Navigate to /pointer_events, scroll #sortable into view, and read the bounding boxes of the First and Fourth items.', async () => {
      await page.goto('/pointer_events');
      const sortable = page.locator('#sortable');
      await sortable.scrollIntoViewIfNeeded();
      first = page.locator('#sortable li[data-id="1"]');
      const fourth = page.locator('#sortable li[data-id="4"]');
      firstBox = (await first.boundingBox()!)!;
      fourthBox = (await fourth.boundingBox()!)!;
      listBox = (await sortable.boundingBox()!)!;
      if (!firstBox || !fourthBox || !listBox) throw new Error('Sortable list is not visible');

      // expect: #order is Order: First, Second, Third, Fourth.
      await expect(page.locator('#order')).toHaveText('Order: First, Second, Third, Fourth');
    });

    await test.step('Move the mouse to the center of First, press and hold, and move down 8px.', async () => {
      const startX = firstBox.x + firstBox.width / 2;
      const startY = firstBox.y + firstBox.height / 2;
      await page.mouse.move(startX, startY);
      await page.mouse.down();
      await page.mouse.move(startX, startY + 8, { steps: 2 });

      // expect: The First list item has class dragging.
      await expect(first).toHaveClass(/\bdragging\b/);
    });

    await test.step('Move the mouse in steps to the horizontal center of the list at y = fourthBox.y + fourthBox.height + 40 (below the la...', async () => {
      const targetX = listBox.x + listBox.width / 2;
      const targetY = fourthBox.y + fourthBox.height + 40;
      await page.mouse.move(targetX, targetY, { steps: 10 });

      // expect: While the pointer is still down, #order still shows Order: First, Second, Third, Fourth (not updated during the drag).
      await expect(page.locator('#order')).toHaveText('Order: First, Second, Third, Fourth');

      // expect: The First item still has class dragging.
      await expect(first).toHaveClass(/\bdragging\b/);
    });

    await test.step('Release the mouse button.', async () => {
      await page.mouse.up();

      // expect: #order becomes Order: Second, Third, Fourth, First.
      await expect(page.locator('#order')).toHaveText('Order: Second, Third, Fourth, First');

      // expect: The list item texts are Second, Third, Fourth, First in DOM order.
      await expect(page.locator('#sortable > li')).toHaveText([
        'Second',
        'Third',
        'Fourth',
        'First',
      ]);

      // expect: The First item no longer has the dragging class.
      await expect(first).not.toHaveClass(/\bdragging\b/);
    });

    await test.step('Reload the page.', async () => {
      await page.reload();

      // expect: #order resets to Order: First, Second, Third, Fourth with items First, Second, Third, Fourth.
      await expect(page.locator('#order')).toHaveText('Order: First, Second, Third, Fourth');
      await expect(page.locator('#sortable > li')).toHaveText([
        'First',
        'Second',
        'Third',
        'Fourth',
      ]);

      // expect: #swipe-result resets to No swipe yet and #press-result resets to Not pressed yet.
      await expect(page.locator('#swipe-result')).toHaveText('No swipe yet');
      await expect(page.locator('#press-result')).toHaveText('Not pressed yet');
    });
  });
});
