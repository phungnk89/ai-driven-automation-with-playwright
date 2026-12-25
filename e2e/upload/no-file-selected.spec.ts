// spec: specs/upload.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('File upload behavior', () => {
  test('Submitting with no file returns a 500 error page and recovery link', async ({ page }) => {
    let back: import('@playwright/test').Locator;

    await test.step('Navigate to /upload, leave #file-upload empty, and click #file-submit while capturing the POST response.', async () => {
      await page.goto('/upload');
      const [response] = await Promise.all([
        page.waitForResponse(
          (r) => new URL(r.url()).pathname === '/upload' && r.request().method() === 'POST',
        ),
        page.locator('#file-submit').click(),
      ]);

      // expect: POST /upload returns HTTP 500.
      expect(response.status()).toBe(500);

      // expect: Heading 'Internal Server Error' is visible.
      await expect(
        page.getByRole('heading', { level: 3, name: 'Internal Server Error' }),
      ).toBeVisible();

      // expect: #upload-error shows 'No file was chosen. Please choose a file to upload.'
      await expect(page.locator('#upload-error')).toHaveText(
        'No file was chosen. Please choose a file to upload.',
      );

      // expect: Link 'Back to the File Uploader' points to /upload.
      back = page.getByRole('link', { name: 'Back to the File Uploader' });
      await expect(back).toBeVisible();
      await expect(back).toHaveAttribute('href', '/upload');
    });

    await test.step("Click the 'Back to the File Uploader' link.", async () => {
      await back.click();

      // expect: URL is /upload and heading 'File Uploader' with the form and dropzone are visible again.
      expect(new URL(page.url()).pathname).toBe('/upload');
      await expect(page.getByRole('heading', { level: 3, name: 'File Uploader' })).toBeVisible();
      await expect(page.locator('#file-upload')).toBeVisible();
      await expect(page.locator('#drag-drop-upload')).toBeVisible();
    });
  });
});
