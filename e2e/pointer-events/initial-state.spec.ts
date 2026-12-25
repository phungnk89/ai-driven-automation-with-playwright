// spec: specs/pointer-events.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Sortable list', () => {
  test('Initial state of all pointer widgets', async ({ page }) => {
    await test.step('Navigate to https://the-internet.herokuapp.com/pointer_events.', async () => {
      const response = await page.goto('/pointer_events');

      // expect: The response status is 200 and the document title is "The Internet".
      expect(response?.status()).toBe(200);
      await expect(page).toHaveTitle('The Internet');

      // expect: Heading level 3 "Pointer Events" is visible.
      await expect(page.getByRole('heading', { name: 'Pointer Events', level: 3 })).toBeVisible();

      // expect: Level-4 headings are "Sortable list", "Swipe", and "Long press".
      await expect(page.locator('h4')).toHaveText(['Sortable list', 'Swipe', 'Long press']);
    });

    await test.step('Inspect the sortable list.', async () => {
      const items = page.locator('#sortable > li');

      // expect: #sortable has exactly four <li> children with texts First, Second, Third, Fourth and data-id values 1, 2, 3, 4 in that order.
      await expect(items).toHaveCount(4);
      expect(
        await items.evaluateAll((els) =>
          els.map((el) => ({
            text: el.textContent?.trim(),
            dataId: el.getAttribute('data-id'),
          })),
        ),
      ).toEqual([
        { text: 'First', dataId: '1' },
        { text: 'Second', dataId: '2' },
        { text: 'Third', dataId: '3' },
        { text: 'Fourth', dataId: '4' },
      ]);

      // expect: None of the list items has a draggable attribute.
      expect(await items.evaluateAll((els) => els.some((el) => el.hasAttribute('draggable')))).toBe(
        false,
      );

      // expect: No list item has the dragging class.
      expect(
        await items.evaluateAll((els) => els.some((el) => el.classList.contains('dragging'))),
      ).toBe(false);

      // expect: #order text is Order: First, Second, Third, Fourth.
      await expect(page.locator('#order')).toHaveText('Order: First, Second, Third, Fourth');

      // expect: The computed touch-action of #sortable is none.
      expect(
        await page.locator('#sortable').evaluate((el) => getComputedStyle(el).touchAction),
      ).toBe('none');
    });

    await test.step('Inspect the swipe area.', async () => {
      const swipeArea = page.locator('#swipe-area');

      // expect: #swipe-area is visible with text "Swipe left or right here" and computed touch-action: none.
      await expect(swipeArea).toBeVisible();
      await expect(swipeArea).toHaveText('Swipe left or right here');
      expect(await swipeArea.evaluate((el) => getComputedStyle(el).touchAction)).toBe('none');

      // expect: #swipe-result text is No swipe yet.
      await expect(page.locator('#swipe-result')).toHaveText('No swipe yet');
    });

    await test.step('Inspect the long-press control.', async () => {
      const longPress = page.locator('#long-press');

      // expect: #long-press is a <button> with type="button", text "Press and hold", and computed touch-action: none.
      expect(await longPress.evaluate((el) => el.tagName)).toBe('BUTTON');
      await expect(longPress).toHaveAttribute('type', 'button');
      await expect(longPress).toHaveText('Press and hold');
      expect(await longPress.evaluate((el) => getComputedStyle(el).touchAction)).toBe('none');

      // expect: #press-result text is Not pressed yet.
      await expect(page.locator('#press-result')).toHaveText('Not pressed yet');
    });
  });
});
