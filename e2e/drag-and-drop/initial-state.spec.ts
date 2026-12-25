// spec: specs/drag-and-drop.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Real drag and drop interactions', () => {
  test('Initial page state', async ({ page }) => {
    await test.step('Navigate to https://the-internet.herokuapp.com/drag_and_drop (baseURL + /drag_and_drop).', async () => {
      await page.goto('/drag_and_drop');

      // expect: Page title is 'The Internet'.
      await expect(page).toHaveTitle('The Internet');

      // expect: Heading level 3 'Drag and Drop' is visible.
      await expect(page.getByRole('heading', { level: 3, name: 'Drag and Drop' })).toBeVisible();

      // expect: Container #columns contains exactly two .column tiles: #column-a with header text 'A' and #column-b with header text 'B'.
      await expect(page.locator('#columns .column')).toHaveCount(2);
      await expect(page.locator('#column-a header')).toHaveText('A');
      await expect(page.locator('#column-b header')).toHaveText('B');

      // expect: Both tiles are visible, enabled and have the draggable attribute set to 'true'.
      for (const id of ['#column-a', '#column-b']) {
        const tile = page.locator(id);
        await expect(tile).toBeVisible();
        await expect(tile).toBeEnabled();
        await expect(tile).toHaveAttribute('draggable', 'true');
      }

      // expect: #column-a is positioned to the left of #column-b (bounding box x of A is less than x of B, same vertical position).
      const aBox = await page.locator('#column-a').boundingBox();
      const bBox = await page.locator('#column-b').boundingBox();
      expect(aBox).not.toBeNull();
      expect(bBox).not.toBeNull();
      expect(aBox!.x).toBeLessThan(bBox!.x);
      expect(Math.abs(aBox!.y - bBox!.y)).toBeLessThanOrEqual(1);

      // expect: Neither tile has inline opacity set and neither has the 'over' class.
      const tileState = await page.evaluate(() => {
        const a = document.querySelector('#column-a') as HTMLElement;
        const b = document.querySelector('#column-b') as HTMLElement;
        return {
          aOpacity: a.style.opacity,
          bOpacity: b.style.opacity,
          aOver: a.classList.contains('over'),
          bOver: b.classList.contains('over'),
        };
      });
      expect(tileState.aOpacity).toBe('');
      expect(tileState.bOpacity).toBe('');
      expect(tileState.aOver).toBe(false);
      expect(tileState.bOver).toBe(false);
    });

    await test.step('Inspect the header and footer links.', async () => {
      // expect: 'Skip to content' link targets '#content', home link 'The Internet: home' points to '/', and footer 'Elemental Selenium' / 'Sauce Labs' links are visible.
      await expect(page.getByRole('link', { name: 'Skip to content' })).toHaveAttribute(
        'href',
        '#content',
      );
      await expect(page.getByRole('link', { name: 'The Internet: home' })).toHaveAttribute(
        'href',
        '/',
      );
      await expect(page.getByRole('link', { name: 'Elemental Selenium' })).toBeVisible();
      await expect(page.getByRole('link', { name: 'Sauce Labs' })).toBeVisible();
    });
  });
});
