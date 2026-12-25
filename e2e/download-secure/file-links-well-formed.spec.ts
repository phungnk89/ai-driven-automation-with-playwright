// spec: specs/download-secure.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { httpAuth } from '../../data/users';

test.describe('File list and downloads', () => {
  test.use({ httpCredentials: httpAuth });

  test('Authorized page lists well-formed unique file links', async ({ page }) => {
    let links: Array<{ href: string; label: string }>;

    // 1. With httpCredentials admin/admin, navigate to /download_secure.
    await test.step('With httpCredentials admin/admin, navigate to /download_secure.', async () => {
      await page.goto('/download_secure');

      // expect: Heading 'Secure File Downloader' is visible.
      await expect(
        page.getByRole('heading', { level: 3, name: 'Secure File Downloader' }),
      ).toBeVisible();
    });

    // 2. Collect every file link in #content (href attribute and visible text).
    await test.step('Collect every file link in #content (href attribute and visible text).', async () => {
      links = await page.locator('#content a').evaluateAll((anchors) =>
        anchors.map((anchor) => ({
          href: anchor.getAttribute('href') ?? '',
          label: (anchor.textContent ?? '').trim(),
        })),
      );

      // expect: At least one file link exists.
      expect(links.length).toBeGreaterThan(0);

      // expect: Every link's href starts with 'download_secure/' and has no leading slash.
      for (const link of links) {
        expect(link.href.startsWith('download_secure/')).toBe(true);
        expect(link.href.startsWith('/')).toBe(false);
      }

      // expect: Every link's visible label equals the file name portion of its href (text after 'download_secure/') and is non-empty.
      for (const link of links) {
        expect(link.label.length).toBeGreaterThan(0);
        expect(link.label).toBe(link.href.slice('download_secure/'.length));
      }

      // expect: No two links share the same href.
      const uniqueHrefs = new Set(links.map((link) => link.href));
      expect(uniqueHrefs.size).toBe(links.length);

      // The shared /download_secure list is dynamic: user-uploaded files appear and
      // previously observed sample files can be rotated out. Assert only the stable
      // structural invariants above (non-empty, relative, label-matching, unique links)
      // instead of hardcoding vanished sample file names.
    });
  });
});
