// spec: specs/download.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('File Downloader', () => {
  test('All file links are well-formed and unique', async ({ page }) => {
    let hrefs: { href: string; text: string }[];

    await test.step('Navigate to https://the-internet.herokuapp.com/download and verify the "File Downloader" heading is visible.', async () => {
      await page.goto('/download');
      await expect(page.getByRole('heading', { name: 'File Downloader' })).toBeVisible();
    });

    await test.step('Collect the href and visible text of every file link in the main content area.', async () => {
      const fileLinks = page.locator('#content .example a');
      hrefs = (await fileLinks.evaluateAll((links) =>
        links.map((link) => ({
          href: link.getAttribute('href') ?? '',
          text: link.textContent?.trim() ?? '',
        })),
      )) as { href: string; text: string }[];

      expect(hrefs.length).toBeGreaterThan(0);
      for (const { href, text } of hrefs) {
        expect(href).toMatch(/^download\//);
        expect(text.length).toBeGreaterThan(0);
        const fileName = href.slice('download/'.length);
        expect(text).toBe(fileName);
      }
    });

    await test.step('Verify no two links share the same href.', async () => {
      expect(new Set(hrefs.map((link) => link.href)).size).toBe(hrefs.length);
    });
  });
});
