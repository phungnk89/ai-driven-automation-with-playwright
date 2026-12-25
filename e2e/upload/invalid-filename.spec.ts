// spec: specs/upload.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { type Page } from '@playwright/test';

async function upload(page: Page, name: string, content = 'sample content') {
  await page.goto('/upload');
  await page.locator('#file-upload').setInputFiles({
    name,
    mimeType: 'text/plain',
    buffer: Buffer.from(content),
  });
  const [response] = await Promise.all([
    page.waitForResponse(
      (r) => new URL(r.url()).pathname === '/upload' && r.request().method() === 'POST',
    ),
    page.locator('#file-submit').click(),
  ]);
  return response;
}

test.describe('File upload behavior', () => {
  test('Filename without any letter or digit is rejected', async ({ page }) => {
    await test.step("Navigate to /upload and submit a file named '-._-' (only dots, dashes and underscores).", async () => {
      const response = await upload(page, '-._-');

      // expect: POST /upload returns HTTP 422.
      expect(response.status()).toBe(422);

      // expect: Heading 'File name not allowed' is visible.
      await expect(
        page.getByRole('heading', { level: 3, name: 'File name not allowed' }),
      ).toBeVisible();

      // expect: #upload-error shows 'The file name needs at least one letter or digit.'.
      await expect(page.locator('#upload-error')).toHaveText(
        'The file name needs at least one letter or digit.',
      );

      // expect: 'Back to the File Uploader' link is visible.
      await expect(page.getByRole('link', { name: 'Back to the File Uploader' })).toBeVisible();
    });

    await test.step("Navigate to /upload and submit a file named '---.txt'.", async () => {
      const txtResponse = await upload(page, '---.txt');

      // expect: The sanitized name still contains letters from the .txt extension, so the server accepts it: HTTP 200 with heading 'File Uploaded!' and #uploaded-files '---.txt'.
      expect(txtResponse.status()).toBe(200);
      await expect(page.getByRole('heading', { level: 3, name: 'File Uploaded!' })).toBeVisible();
      await expect(page.locator('#uploaded-files')).toHaveText('---.txt');
    });

    // expect: This documents the live validation behavior on the full sanitized filename including extension.
  });
});
