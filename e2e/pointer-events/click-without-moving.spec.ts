// spec: specs/pointer-events.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Sortable list', () => {
  test('Clicking an item without moving leaves the order unchanged', async ({ page }) => {
    // 1. Navigate to /pointer_events and scroll #sortable into view.
    await page.goto('/pointer_events');
    await page.locator('#sortable').scrollIntoViewIfNeeded();

    // expect: #order is Order: First, Second, Third, Fourth.
    await expect(page.locator('#order')).toHaveText('Order: First, Second, Third, Fourth');

    // 2. Click the Second item (#sortable li[data-id="2"]) with a normal click (press and release at the same point, no move between).
    await page.locator('#sortable li[data-id="2"]').click();

    // expect: #order remains Order: First, Second, Third, Fourth.
    await expect(page.locator('#order')).toHaveText('Order: First, Second, Third, Fourth');

    // expect: List item texts remain First, Second, Third, Fourth.
    await expect(page.locator('#sortable > li')).toHaveText(['First', 'Second', 'Third', 'Fourth']);

    // expect: No list item retains the dragging class.
    expect(
      await page
        .locator('#sortable > li')
        .evaluateAll((els) => els.some((el) => el.classList.contains('dragging'))),
    ).toBe(false);
  });
});
