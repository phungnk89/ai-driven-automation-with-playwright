// spec: specs/upload.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('File upload behavior', () => {
  test('Drag-and-drop area uploads via Dropzone without navigating', async ({ page }) => {
    // 1. Navigate to /upload and trigger a drop on #drag-drop-upload by dispatching dragover and drop DragEvents with a DataTransfer containing new File(['dropped content'], 'dropped-file.txt', { type: 'text/plain' }) (or set the file on .dz-hidden-input) while listening for POST /upload.
    await page.goto('/upload');
    const responsePromise = page.waitForResponse(
      (r) => new URL(r.url()).pathname === '/upload' && r.request().method() === 'POST',
      { timeout: 15000 },
    );
    await page.evaluate(() => {
      const dt = new DataTransfer();
      dt.items.add(new File(['dropped content'], 'dropped-file.txt', { type: 'text/plain' }));
      const target = document.querySelector('#drag-drop-upload')!;
      for (const type of ['dragenter', 'dragover', 'drop']) {
        target.dispatchEvent(
          new DragEvent(type, { bubbles: true, cancelable: true, dataTransfer: dt }),
        );
      }
    });
    const response = await responsePromise;

    // expect: A POST /upload XHR is sent with multipart data and returns HTTP 200.
    expect(response.status()).toBe(200);
    const contentType = response.request().headers()['content-type'] ?? '';
    expect(contentType).toContain('multipart/form-data');

    // 2. Wait for the Dropzone preview to finish processing.
    const dropzone = page.locator('#drag-drop-upload');
    const preview = dropzone.locator('.dz-preview');

    // expect: Page URL remains https://the-internet.herokuapp.com/upload (no navigation to the File Uploaded results page).
    await expect(page).toHaveURL('/upload');

    // expect: A .dz-preview element is rendered inside #drag-drop-upload showing the filename 'dropped-file.txt' and a '✔' success mark.
    await expect(preview).toHaveCount(1, { timeout: 10000 });
    await expect(preview.locator('.dz-filename')).toContainText('dropped-file.txt');
    await expect(preview.locator('.dz-success-mark')).toContainText('✔');

    // expect: The preview has classes dz-processing, dz-success and dz-complete.
    await expect(preview).toHaveClass(/\bdz-processing\b/);
    await expect(preview).toHaveClass(/\bdz-success\b/);
    await expect(preview).toHaveClass(/\bdz-complete\b/);

    // expect: The original form with #file-upload and #file-submit is still visible on the page.
    await expect(page.locator('#file-upload')).toBeVisible();
    await expect(page.locator('#file-submit')).toBeVisible();
  });
});
