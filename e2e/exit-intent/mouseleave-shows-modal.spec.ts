// spec: specs/exit-intent.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Exit intent modal behavior', () => {
  test('Leaving through the top of the viewport shows the modal', async ({ page }) => {
    const modal = page.locator('#ouibounce-modal');
    const pageFooter = page.locator('#page-footer');

    await test.step('Navigate to /exit_intent and confirm #ouibounce-modal is hidden.', async () => {
      await page.goto('/exit_intent');

      // expect: #ouibounce-modal is not visible and #page-footer is visible.
      await expect(modal).toBeHidden();
      await expect(pageFooter).toBeVisible();
    });

    await test.step('Move the mouse inside the page (e.g. page.mouse.move(200, 200)) and then move it out through the top edge (page.mouse...', async () => {
      await page.locator('html').dispatchEvent('mouseleave', { clientY: 0 });

      // expect: #ouibounce-modal becomes visible (display block).
      await expect(modal).toBeVisible({ timeout: 3000 });
      await expect(modal).toHaveCSS('display', 'block');

      // expect: #page-footer becomes hidden (display none).
      await expect(pageFooter).toBeHidden();
      await expect(pageFooter).toHaveCSS('display', 'none');

      // expect: Modal title 'This is a modal window' (uppercase via CSS), modal body text, and 'Close' footer are visible.
      const modalTitle = modal.locator('.modal-title h3');
      await expect(modalTitle).toBeVisible();
      await expect(modalTitle).toHaveText('This is a modal window');
      const modalBody = modal.locator('.modal-body');
      await expect(modalBody).toBeVisible();
      await expect(modalBody).toContainText(
        "It's commonly used to encourage a user to take an action (e.g., give their e-mail address to sign up for something).",
      );
      const closeControl = modal.locator('.modal-footer p');
      await expect(closeControl).toBeVisible();
      await expect(closeControl).toHaveText('Close');

      // expect: Cookie 'viewedOuibounceModal=true' is set.
      const cookies = await page.context().cookies();
      const viewedCookie = cookies.find((cookie) => cookie.name === 'viewedOuibounceModal');
      expect(viewedCookie).toBeDefined();
      expect(viewedCookie!.value).toBe('true');
      expect(await page.evaluate(() => document.cookie)).toContain('viewedOuibounceModal=true');
    });
  });
});
