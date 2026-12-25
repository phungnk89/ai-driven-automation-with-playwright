// spec: specs/entry-ad.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Entry ad modal behavior', () => {
  test('Clicking inside the modal does not dismiss it', async ({ page }) => {
    const modal = page.locator('#modal');
    const pageFooter = page.locator('#page-footer');
    const dismissalRequests: string[] = [];
    page.on('request', (request) => {
      if (request.method() === 'POST' && request.url().endsWith('/entry_ad')) {
        dismissalRequests.push(request.url());
      }
    });

    // 1. Navigate to /entry_ad and wait for the modal to be visible.
    await page.goto('/entry_ad');
    await expect(modal).toBeVisible({ timeout: 3000 });

    // expect: #modal is visible and #page-footer is hidden.
    await expect(modal).toBeVisible();
    await expect(pageFooter).toBeHidden();

    // 2. Click on the modal title and on the modal body paragraph.
    await modal.locator('.modal-title').click();
    await modal.locator('.modal-body').click();

    // expect: #modal remains visible after both clicks.
    await expect(modal).toBeVisible();

    // expect: #page-footer remains hidden.
    await expect(pageFooter).toBeHidden();

    // expect: No POST /entry_ad request is sent.
    expect(dismissalRequests).toHaveLength(0);

    // 3. Click the 'Close' control afterward.
    await modal.locator('.modal-footer').click();

    // expect: #modal hides and #page-footer becomes visible, confirming the modal was still interactive.
    await expect(modal).toBeHidden();
    await expect(pageFooter).toBeVisible();
  });
});
