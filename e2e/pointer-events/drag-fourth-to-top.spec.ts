// spec: specs/pointer-events.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Sortable list', () => {
  test('Dragging Fourth to the top places it before First', async ({ page }) => {
    // 1. Navigate to /pointer_events, scroll #sortable into view, and read the boxes of Fourth and First.
    await page.goto('/pointer_events');
    const sortable = page.locator('#sortable');
    await sortable.scrollIntoViewIfNeeded();
    const fourth = page.locator('#sortable li[data-id="4"]');
    const first = page.locator('#sortable li[data-id="1"]');
    const fourthBox = await fourth.boundingBox();
    const firstBox = await first.boundingBox();
    const listBox = await sortable.boundingBox();
    if (!fourthBox || !firstBox || !listBox) throw new Error('Sortable list is not visible');

    // expect: #order is Order: First, Second, Third, Fourth.
    await expect(page.locator('#order')).toHaveText('Order: First, Second, Third, Fourth');

    // 2. Press on the center of Fourth, move in steps up to the horizontal center of the list at y = firstBox.y + 2, and release.
    await page.mouse.move(fourthBox.x + fourthBox.width / 2, fourthBox.y + fourthBox.height / 2);
    await page.mouse.down();
    await page.mouse.move(listBox.x + listBox.width / 2, firstBox.y + 2, { steps: 10 });

    // expect: During the drag Fourth has class dragging.
    await expect(fourth).toHaveClass(/\bdragging\b/);

    await page.mouse.up();

    // expect: After release #order is Order: Fourth, First, Second, Third.
    await expect(page.locator('#order')).toHaveText('Order: Fourth, First, Second, Third');

    // expect: The list item texts are Fourth, First, Second, Third.
    await expect(page.locator('#sortable > li')).toHaveText(['Fourth', 'First', 'Second', 'Third']);

    // expect: Fourth no longer has the dragging class.
    await expect(fourth).not.toHaveClass(/\bdragging\b/);
  });
});
