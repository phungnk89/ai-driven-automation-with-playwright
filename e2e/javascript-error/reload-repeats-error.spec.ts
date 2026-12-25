// spec: specs/javascript-error.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('JavaScript error page behavior', () => {
  test('Reload raises the error again and still renders the paragraph', async ({ page }) => {
    let errors: Error[];

    await test.step('Attach a `pageerror` listener to a fresh page and navigate to /javascript_error.', async () => {
      errors = [];
      page.on('pageerror', (error) => errors.push(error));
      await page.goto('/javascript_error');
      await expect.poll(() => errors.length).toBe(1);

      // expect: One pageerror is captured with message "Cannot read properties of undefined (reading 'xyz')".
      expect(errors).toHaveLength(1);
      expect(errors[0].message).toBe("Cannot read properties of undefined (reading 'xyz')");

      // expect: The paragraph is visible with its full text.
      await expect(page.locator('p')).toBeVisible();
      await expect(page.locator('p')).toHaveText(
        'This page has a JavaScript error in the onload event. This is often a problem to using normal Javascript injection techniques.',
      );
    });

    await test.step('Reload the page (`page.reload()`).', async () => {
      const reloadResponse = await page.reload();
      await expect.poll(() => errors.length).toBe(2);

      // expect: The main response status is 200.
      expect(reloadResponse).not.toBeNull();
      expect(reloadResponse!.status()).toBe(200);

      // expect: A second pageerror is captured with the same TypeError message (each load triggers the error again).
      expect(errors).toHaveLength(2);
      expect(errors[1].name).toBe('TypeError');
      expect(errors[1].message).toBe("Cannot read properties of undefined (reading 'xyz')");

      // expect: Document title is still 'Page with JavaScript errors on load' and the paragraph is still visible with the full text.
      await expect(page).toHaveTitle('Page with JavaScript errors on load');
      await expect(page.locator('p')).toBeVisible();
      await expect(page.locator('p')).toHaveText(
        'This page has a JavaScript error in the onload event. This is often a problem to using normal Javascript injection techniques.',
      );
    });
  });
});
