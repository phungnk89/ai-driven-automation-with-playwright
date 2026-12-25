// spec: specs/drag-and-drop.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Persistence and accessibility', () => {
  test('Reload restores the initial A/B arrangement', async ({ page }) => {
    await test.step('Navigate to /drag_and_drop and drag #column-a onto #column-b.', async () => {
      await page.goto('/drag_and_drop');
      await page.locator('#column-a').dragTo(page.locator('#column-b'));

      // expect: The letters swap: column-a shows 'B' and column-b shows 'A'.
      await expect(page.locator('#column-a header')).toHaveText('B');
      await expect(page.locator('#column-b header')).toHaveText('A');
    });

    await test.step('Reload the page (page.reload()).', async () => {
      await page.reload();

      // expect: Heading 'Drag and Drop' is visible.
      await expect(page.getByRole('heading', { level: 3, name: 'Drag and Drop' })).toBeVisible();

      // expect: #column-a shows 'A' and #column-b shows 'B' again (state is not persisted).
      await expect(page.locator('#column-a header')).toHaveText('A');
      await expect(page.locator('#column-b header')).toHaveText('B');

      // expect: Neither tile has inline opacity or the 'over' class.
      const stateAfterReload = await page.evaluate(() => {
        const a = document.querySelector('#column-a') as HTMLElement;
        const b = document.querySelector('#column-b') as HTMLElement;
        return {
          aOpacity: a.style.opacity,
          bOpacity: b.style.opacity,
          aOver: a.classList.contains('over'),
          bOver: b.classList.contains('over'),
        };
      });
      expect(stateAfterReload.aOpacity).toBe('');
      expect(stateAfterReload.bOpacity).toBe('');
      expect(stateAfterReload.aOver).toBe(false);
      expect(stateAfterReload.bOver).toBe(false);
    });

    await test.step('Drag #column-a onto #column-b again after the reload.', async () => {
      await page.locator('#column-a').dragTo(page.locator('#column-b'));

      // expect: The swap works again: column-a shows 'B' and column-b shows 'A'.
      await expect(page.locator('#column-a header')).toHaveText('B');
      await expect(page.locator('#column-b header')).toHaveText('A');
    });
  });
});
