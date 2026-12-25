// spec: specs/download-modern.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('State, repeated downloads and errors', () => {
  test('Unknown file endpoint returns 404 (negative)', async ({ page, request }) => {
    await test.step('Using the request fixture (or page.goto), request https://the-internet.herokuapp.com/download_modern/file/does-not-ex...', async () => {
      const response = await request.get('/download_modern/file/does-not-exist');

      // expect: The response status is 404.
      expect(response.status()).toBe(404);

      // expect: The response body is empty (0 bytes) and has no Content-Disposition header.
      const body = await response.body();
      expect(body).toHaveLength(0);
      expect(response.headers()['content-disposition']).toBeUndefined();
    });

    await test.step('Navigate to the page /download_modern again.', async () => {
      await page.goto('/download_modern');

      // expect: Heading 'Modern File Download' is visible and #download-status shows 'Nothing downloaded yet' (the failed request does not affect the page).
      await expect(
        page.getByRole('heading', { level: 3, name: 'Modern File Download' }),
      ).toBeVisible();
      await expect(page.locator('#download-status')).toHaveText('Nothing downloaded yet');
    });
  });
});
