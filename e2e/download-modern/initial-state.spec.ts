// spec: specs/download-modern.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Made in the browser', () => {
  test('Initial page state', async ({ page }) => {
    await test.step('Navigate to https://the-internet.herokuapp.com/download_modern (baseURL + /download_modern).', async () => {
      await page.goto('/download_modern');

      // expect: Page title is 'The Internet'.
      await expect(page).toHaveTitle('The Internet');

      // expect: Heading level 3 'Modern File Download' is visible.
      await expect(
        page.getByRole('heading', { level: 3, name: 'Modern File Download' }),
      ).toBeVisible();

      // expect: Paragraph 'Downloads that don't come from a plain link to a file on the server.' is visible.
      await expect(
        page.getByText("Downloads that don't come from a plain link to a file on the server."),
      ).toBeVisible();

      // expect: Heading level 4 'Made in the browser' and heading level 4 'Content-Disposition from the server' are visible.
      await expect(
        page.getByRole('heading', { level: 4, name: 'Made in the browser' }),
      ).toBeVisible();
      await expect(
        page.getByRole('heading', { level: 4, name: 'Content-Disposition from the server' }),
      ).toBeVisible();
    });

    await test.step('Inspect the browser-made download controls and the status text.', async () => {
      // expect: Button 'Download a CSV made with a Blob' (#blob-download) is visible and enabled.
      const blobButton = page.locator('#blob-download');
      await expect(blobButton).toBeVisible();
      await expect(blobButton).toBeEnabled();
      await expect(blobButton).toHaveText('Download a CSV made with a Blob');

      // expect: Button 'Fetch JSON, then save it' (#fetch-download) is visible and enabled.
      const fetchButton = page.locator('#fetch-download');
      await expect(fetchButton).toBeVisible();
      await expect(fetchButton).toBeEnabled();
      await expect(fetchButton).toHaveText('Fetch JSON, then save it');

      // expect: Link 'Download from a data URL' (#data-url-download) is visible with href starting 'data:text/plain' and download attribute 'hello.txt'.
      const dataUrlLink = page.locator('#data-url-download');
      await expect(dataUrlLink).toBeVisible();
      await expect(dataUrlLink).toHaveText('Download from a data URL');
      const dataHref = await dataUrlLink.getAttribute('href');
      expect(dataHref).not.toBeNull();
      expect(dataHref!.startsWith('data:text/plain')).toBe(true);
      await expect(dataUrlLink).toHaveAttribute('download', 'hello.txt');

      // expect: The status element (role=status, #download-status) shows exactly 'Nothing downloaded yet'.
      const status = page.locator('#download-status');
      await expect(status).toHaveRole('status');
      await expect(status).toHaveText('Nothing downloaded yet');
    });

    await test.step('Inspect the Content-Disposition list (#disposition-links).', async () => {
      // expect: Four links are visible: 'inline.txt' (href /download_modern/file/inline), 'résumé.txt' (href /download_modern/file/utf8), 'my report 2026.txt' (href /download_modern/file/spaces) and 'no name' (href /download_modern/file/no_name).
      const links = page.locator('#disposition-links a');
      await expect(links).toHaveCount(4);
      const expectedLinks = [
        { name: 'inline.txt', href: '/download_modern/file/inline' },
        { name: 'résumé.txt', href: '/download_modern/file/utf8' },
        { name: 'my report 2026.txt', href: '/download_modern/file/spaces' },
        { name: 'no name', href: '/download_modern/file/no_name' },
      ];
      for (const { name, href } of expectedLinks) {
        const link = page.locator('#disposition-links').getByRole('link', { name, exact: true });
        await expect(link).toBeVisible();
        await expect(link).toHaveAttribute('href', href);
      }

      // expect: Header, footer and skip links are present (home link '/', footer 'Elemental Selenium' and 'Sauce Labs').
      await expect(page.getByRole('link', { name: 'Skip to content' })).toHaveAttribute(
        'href',
        '#content',
      );
      await expect(page.getByRole('link', { name: 'The Internet: home' })).toHaveAttribute(
        'href',
        '/',
      );
      await expect(page.getByRole('link', { name: 'Elemental Selenium' })).toBeVisible();
      await expect(page.getByRole('link', { name: 'Sauce Labs' })).toBeVisible();
    });
  });
});
