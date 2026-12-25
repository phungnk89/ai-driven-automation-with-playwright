// spec: specs/download.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('File Downloader', () => {
  test('Reload preserves the file list', async ({ page }) => {
    let fileLinks: import('@playwright/test').Locator;
    let countBefore: number;
    let labelsBefore: string[];

    await test.step('Navigate to https://the-internet.herokuapp.com/download and verify the "File Downloader" heading is visible.', async () => {
      await page.goto('/download');
      await expect(page.getByRole('heading', { name: 'File Downloader' })).toBeVisible();
    });

    await test.step('Count the file links on the page and record the set of link labels, verifying at least one file link is visible.', async () => {
      fileLinks = page.locator('#content .example a');
      countBefore = await fileLinks.count();
      expect(countBefore).toBeGreaterThan(0);
      labelsBefore = await fileLinks.allTextContents();
    });

    await test.step('Reload the page and verify the "File Downloader" heading is visible, the file link count is unchanged, and the set of...', async () => {
      await page.reload();
      await expect(page.getByRole('heading', { name: 'File Downloader' })).toBeVisible();
      const countAfter = fileLinks;
      await expect(countAfter).toHaveCount(countBefore);
      const labelsAfter = await fileLinks.allTextContents();
      expect(labelsAfter.sort()).toEqual([...labelsBefore].sort());
    });
  });
});
