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
  test('Original filenames with spaces and HTML characters are displayed safely', async ({
    page,
  }) => {
    await test.step("Navigate to /upload and upload a file named 'space name (1).txt' via #file-upload and #file-submit.", async () => {
      const response = await upload(page, 'space name (1).txt');

      // expect: Response is HTTP 200 and heading 'File Uploaded!' is visible.
      expect(response.status()).toBe(200);
      await expect(page.getByRole('heading', { level: 3, name: 'File Uploaded!' })).toBeVisible();

      // expect: #uploaded-files displays the original name 'space name (1).txt' verbatim (including spaces and parentheses).
      await expect(page.locator('#uploaded-files')).toHaveText('space name (1).txt');
    });

    await test.step("Navigate to /upload again and upload a file named 'angle<name>.txt'.", async () => {
      const response2 = await upload(page, 'angle<name>.txt');

      // expect: Response is HTTP 200 with heading 'File Uploaded!'.
      expect(response2.status()).toBe(200);
      await expect(page.getByRole('heading', { level: 3, name: 'File Uploaded!' })).toBeVisible();

      // expect: #uploaded-files textContent is exactly 'angle<name>.txt'.
      const uploaded = page.locator('#uploaded-files');
      await expect(uploaded).toHaveText('angle<name>.txt');
      expect(await uploaded.evaluate((el) => el.textContent?.trim())).toBe('angle<name>.txt');

      // expect: The innerHTML escapes the angle brackets (contains &lt; and &gt;, no actual <name> element is injected).
      const innerHTML = await uploaded.innerHTML();
      expect(innerHTML).toContain('&lt;');
      expect(innerHTML).toContain('&gt;');
      await expect(uploaded.locator('name')).toHaveCount(0);
    });
  });
});
