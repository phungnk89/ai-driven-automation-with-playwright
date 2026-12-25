// spec: specs/entry-ad.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Entry ad modal behavior', () => {
  test('Escape key does not close the modal and Close has no button semantics', async ({
    page,
  }) => {
    const modal = page.locator('#modal');
    const pageFooter = page.locator('#page-footer');
    const dismissalRequests: string[] = [];
    page.on('request', (request) => {
      if (request.method() === 'POST' && request.url().endsWith('/entry_ad')) {
        dismissalRequests.push(request.url());
      }
    });

    await test.step('Navigate to /entry_ad and wait for the modal to be visible.', async () => {
      await page.goto('/entry_ad');
      await expect(modal).toBeVisible({ timeout: 3000 });

      // expect: #modal is visible.
      await expect(modal).toBeVisible();
    });

    await test.step('Press the Escape key.', async () => {
      await page.keyboard.press('Escape');

      // expect: #modal remains visible.
      await expect(modal).toBeVisible();

      // expect: #page-footer remains hidden and no POST /entry_ad is sent.
      await expect(pageFooter).toBeHidden();
      expect(dismissalRequests).toHaveLength(0);
    });

    await test.step("Inspect the 'Close' control.", async () => {
      const closeControl = modal.locator('.modal-footer p');
      const closeTagName = await closeControl.evaluate((el) => el.tagName);

      // expect: The element is a <p> inside #modal .modal-footer, not a button or link, with no role attribute and no tabindex.
      expect(closeTagName).toBe('P');
      await expect(closeControl).toHaveText('Close');
      expect(await closeControl.getAttribute('role')).toBeNull();
      expect(await closeControl.getAttribute('tabindex')).toBeNull();

      // expect: The modal container has no role='dialog' or aria-modal attributes and page scrolling is not locked.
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
