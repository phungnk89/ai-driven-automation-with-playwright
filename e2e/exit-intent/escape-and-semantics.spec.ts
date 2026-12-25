// spec: specs/exit-intent.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Exit intent modal behavior', () => {
  test('Escape key and non-semantic Close control', async ({ page }) => {
    const modal = page.locator('#ouibounce-modal');
    const pageFooter = page.locator('#page-footer');

    await test.step('Navigate to /exit_intent, trigger the modal, then press Escape.', async () => {
      await page.goto('/exit_intent');
      await page.locator('html').dispatchEvent('mouseleave', { clientY: 0 });
      await expect(modal).toBeVisible({ timeout: 3000 });
      await page.keyboard.press('Escape');

      // expect: #ouibounce-modal remains visible and #page-footer remains hidden.
      await expect(modal).toBeVisible();
      await expect(pageFooter).toBeHidden();
    });

    await test.step("Inspect the 'Close' control and the modal container.", async () => {
      const closeControl = modal.locator('.modal-footer p');
      await expect(closeControl).toHaveCount(1);

      // expect: The Close control is a <p> inside #ouibounce-modal .modal-footer with no role attribute and no tabindex.
      const closeInfo = await closeControl.evaluate((el) => ({
        tagName: el.tagName,
        parentClassName: el.parentElement?.className ?? '',
        role: el.getAttribute('role'),
        tabindex: el.getAttribute('tabindex'),
      }));
      expect(closeInfo.tagName).toBe('P');
      expect(closeInfo.parentClassName).toContain('modal-footer');
      expect(closeInfo.role).toBeNull();
      expect(closeInfo.tabindex).toBeNull();

      // expect: #ouibounce-modal has no role='dialog' or aria-modal attributes and body scrolling is not locked.
      expect(await modal.getAttribute('role')).toBeNull();
      expect(await modal.getAttribute('aria-modal')).toBeNull();
      const overflow = await modal.evaluate(() => ({
        body: getComputedStyle(document.body).overflow,
        html: getComputedStyle(document.documentElement).overflow,
      }));
      expect(overflow.body).not.toBe('hidden');
      expect(overflow.html).not.toBe('hidden');
    });
  });
});
