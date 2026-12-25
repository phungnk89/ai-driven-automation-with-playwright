// spec: specs/exit-intent.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Exit intent modal behavior', () => {
  test('Reload resets the modal and it can be triggered again despite the cookie', async ({
    page,
  }) => {
    const modal = page.locator('#ouibounce-modal');
    const pageFooter = page.locator('#page-footer');

    await test.step("Navigate to /exit_intent, trigger the modal, click 'Close', then reload the page.", async () => {
      await page.goto('/exit_intent');
      await page.locator('html').dispatchEvent('mouseleave', { clientY: 0 });
      await expect(modal).toBeVisible({ timeout: 3000 });
      await modal.locator('.modal-footer').click();
      await expect(modal).toBeHidden();
      await page.reload();

      // expect: After reload #ouibounce-modal is hidden again and #page-footer is visible.
      await expect(modal).toBeHidden();
      await expect(pageFooter).toBeVisible();

      // expect: The viewedOuibounceModal cookie persists in document.cookie.
      expect(await page.evaluate(() => document.cookie)).toContain('viewedOuibounceModal=true');
    });

    await test.step('Trigger mouseleave with clientY 0 on document.documentElement.', async () => {
      await page.locator('html').dispatchEvent('mouseleave', { clientY: 0 });

      // expect: #ouibounce-modal becomes visible again because aggressive:true ignores the viewed cookie.
      await expect(modal).toBeVisible({ timeout: 3000 });

      // expect: #page-footer becomes hidden.
      await expect(pageFooter).toBeHidden();
    });
  });
});
