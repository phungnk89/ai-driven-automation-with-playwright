// spec: specs/download.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('File Downloader', () => {
  test('Hostile HTML file is downloaded, not rendered', async ({ page }) => {
    // Self-contained setup: the shared /download list only shows recently uploaded files,
    // so upload an HTML file containing active markup first via /upload.
    await page.goto('/upload');
    await page.locator('#file-upload').setInputFiles({
      name: 'hostile.html',
      mimeType: 'text/html',
      buffer: Buffer.from(
        '<!DOCTYPE html><html><body><script>document.body.innerHTML="executed"</script><h1>Hostile</h1></body></html>',
      ),
    });
    const [uploadResponse] = await Promise.all([
      page.waitForResponse(
        (r) => new URL(r.url()).pathname === '/upload' && r.request().method() === 'POST',
      ),
      page.locator('#file-submit').click(),
    ]);
    expect(uploadResponse.status()).toBe(200);
    await expect(page.getByRole('heading', { level: 3, name: 'File Uploaded!' })).toBeVisible();

    await test.step('Navigate to https://the-internet.herokuapp.com/download and verify the "File Downloader" heading is visible.', async () => {
      await page.goto('/download');
      await expect(page.getByRole('heading', { name: 'File Downloader' })).toBeVisible();
    });

    await test.step('Click the link with text "hostile.html" and verify a download is initiated with the suggested file name "hostile.html".', async () => {
      const link = page.getByRole('link', { name: 'hostile.html' });
      await expect(link).toBeVisible();
      const downloadPromise = page.waitForEvent('download');
      await link.click();
      const download = await downloadPromise;
      expect(download.suggestedFilename()).toBe('hostile.html');
    });

    await test.step('Inspect the page after the click and verify it is still on the download page with the "File Downloader" heading visib...', async () => {
      await expect(page.getByRole('heading', { name: 'File Downloader' })).toBeVisible();
      await expect(page).toHaveURL(/\/download$/);
      await expect(page.getByText('executed')).toHaveCount(0);
    });
  });
});
