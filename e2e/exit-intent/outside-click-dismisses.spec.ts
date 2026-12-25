// spec: specs/exit-intent.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Exit intent modal behavior', () => {
  test('Clicking the backdrop outside the modal dismisses it', async ({ page }) => {
    const modal = page.locator('#ouibounce-modal');
    const pageFooter = page.locator('#page-footer');

    await test.step('Navigate to /exit_intent, trigger the modal, and click on the underlay backdrop outside the 600x400 dialog (e.g. page...', async () => {
      await page.goto('/exit_intent');
      await page.locator('html').dispatchEvent('mouseleave', { clientY: 0 });
      await expect(modal).toBeVisible({ timeout: 3000 });
      await expect
        .poll(async () => {
          const box = await modal.locator('.modal').boundingBox();
          return box ? `${Math.round(box.width)}x${Math.round(box.height)}` : '';
        })
        .toBe('600x400');

      // expect: The click target is .underlay and bubbles to the body click handler.
      const clickTargetClass = await page.evaluate(() => {
        const element = document.elementFromPoint(10, 300);
        return element?.className ?? '';
      });
      expect(clickTargetClass).toContain('underlay');
      await page.mouse.click(10, 300);

      // expect: #ouibounce-modal becomes hidden.
      await expect(modal).toBeHidden();

      // expect: #page-footer becomes visible.
      await expect(pageFooter).toBeVisible();
    });

    await test.step('Verify Escape is not required and inspect that the modal remains dismissed.', async () => {
      // expect: #ouibounce-modal stays hidden and no modal elements are visible.
      await expect(modal).toBeHidden();
      await expect(modal.locator('.modal')).toBeHidden();
      await expect(modal.locator('.underlay')).toBeHidden();
      await expect(modal.locator('.modal-title')).toBeHidden();
      await expect(modal.locator('.modal-footer')).toBeHidden();
    });
  });
});
