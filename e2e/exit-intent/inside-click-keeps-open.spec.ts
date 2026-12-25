// spec: specs/exit-intent.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Exit intent modal behavior', () => {
  test('Clicking inside the modal does not dismiss it', async ({ page }) => {
    const modal = page.locator('#ouibounce-modal');
    const pageFooter = page.locator('#page-footer');

    await test.step('Navigate to /exit_intent and trigger the modal via mouseleave (clientY 0 or mouse move to y=-5).', async () => {
      await page.goto('/exit_intent');
      await page.locator('html').dispatchEvent('mouseleave', { clientY: 0 });

      // expect: #ouibounce-modal is visible and #page-footer is hidden.
      await expect(modal).toBeVisible({ timeout: 3000 });
      await expect(pageFooter).toBeHidden();
    });

    await test.step('Click the modal title and the modal body text.', async () => {
      await modal.locator('.modal-title').click();
      await modal.locator('.modal-body').click();

      // expect: #ouibounce-modal remains visible after both clicks because .modal stops click propagation.
      await expect(modal).toBeVisible();

      // expect: #page-footer remains hidden.
      await expect(pageFooter).toBeHidden();
    });

    await test.step("Click the 'Close' control afterward.", async () => {
      await modal.locator('.modal-footer').click();

      // expect: #ouibounce-modal becomes hidden and #page-footer becomes visible, confirming the modal remained interactive.
      await expect(modal).toBeHidden();
      await expect(pageFooter).toBeVisible();
    });
  });
});
