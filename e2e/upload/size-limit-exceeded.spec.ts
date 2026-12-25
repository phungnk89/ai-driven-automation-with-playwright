// spec: specs/upload.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('File upload behavior', () => {
  test('File larger than 2 MB is rejected with 413', async ({ page }) => {
    // 1. Navigate to /upload and submit a file named 'too-big.bin' with buffer size 2*1024*1024 + 1 bytes.
    await page.goto('/upload');
    await page.locator('#file-upload').setInputFiles({
      name: 'too-big.bin',
      mimeType: 'application/octet-stream',
      buffer: Buffer.alloc(2 * 1024 * 1024 + 1, 0x61),
    });
    const [response] = await Promise.all([
      page.waitForResponse(
        (r) => new URL(r.url()).pathname === '/upload' && r.request().method() === 'POST',
      ),
      page.locator('#file-submit').click(),
    ]);

    // expect: POST /upload returns HTTP 413.
    expect(response.status()).toBe(413);

    // expect: Heading 'File too large' is visible.
    await expect(page.getByRole('heading', { level: 3, name: 'File too large' })).toBeVisible();

    // expect: #upload-error shows 'Files can be up to 2 MB.'
    await expect(page.locator('#upload-error')).toHaveText('Files can be up to 2 MB.');

    // expect: Link 'Back to the File Uploader' points to /upload and no #uploaded-files element is present.
    const back = page.getByRole('link', { name: 'Back to the File Uploader' });
    await expect(back).toBeVisible();
    await expect(back).toHaveAttribute('href', '/upload');
    await expect(page.locator('#uploaded-files')).toHaveCount(0);
  });
});
