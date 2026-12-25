// spec: specs/download.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('File Downloader', () => {
  test('Initial page state', async ({ page }) => {
    await test.step('Navigate to https://the-internet.herokuapp.com/download and verify the page heading "File Downloader" is visible.', async () => {
      await page.goto('/download');
      await expect(page.getByRole('heading', { name: 'File Downloader' })).toBeVisible();
    });

    await test.step('Verify the main content area renders a non-empty list of file links, each pointing at a download endpoint.', async () => {
      //    (The shared site's file list is dynamic, so we assert structural properties rather than specific filenames.)
      const fileLinks = page.locator('#content .example a');
      expect(await fileLinks.count()).toBeGreaterThan(0);
      const hrefs = (await fileLinks.evaluateAll((links) =>
        links.map((link) => link.getAttribute('href') ?? ''),
      )) as string[];
      for (const href of hrefs) {
        expect(href).toMatch(/^download\//);
      }
    });
  });
});
