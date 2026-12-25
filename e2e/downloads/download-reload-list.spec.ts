// spec: specs/download.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('File Downloader', () => {
  test('Reload preserves the file list', async ({ page }) => {
    // 1. Navigate to https://the-internet.herokuapp.com/download and verify the "File Downloader" heading is visible.
    await page.goto('/download');
    await expect(page.getByRole('heading', { name: 'File Downloader' })).toBeVisible();

    // 2. Count the file links on the page and record the set of link labels, verifying at least one file link is visible.
    const fileLinks = page.locator('#content .example a');
    const countBefore = await fileLinks.count();
    expect(countBefore).toBeGreaterThan(0);
    const labelsBefore = await fileLinks.allTextContents();

    // 3. Reload the page and verify the "File Downloader" heading is visible, the file link count is unchanged, and the set of link labels is identical to the pre-reload set.
    await page.reload();
    await expect(page.getByRole('heading', { name: 'File Downloader' })).toBeVisible();
    const countAfter = fileLinks;
    await expect(countAfter).toHaveCount(countBefore);
    const labelsAfter = await fileLinks.allTextContents();
    expect(labelsAfter.sort()).toEqual([...labelsBefore].sort());
  });
});
