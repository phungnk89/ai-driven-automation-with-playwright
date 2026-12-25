// spec: specs/javascript-error.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('JavaScript error page behavior', () => {
  test('Manually calling loadError() throws the same TypeError', async ({ page }) => {
    let errors: Error[];

    await test.step('Navigate to /javascript_error with a `pageerror` listener and wait for the initial pageerror (count 1).', async () => {
      errors = [];
      page.on('pageerror', (error) => errors.push(error));
      await page.goto('/javascript_error');
      await expect.poll(() => errors.length).toBe(1);

      // expect: `typeof loadError` is 'function' (the inline function is defined globally).
      expect(
        await page.evaluate(() => typeof (window as unknown as Record<string, unknown>).loadError),
      ).toBe('function');
    });

    await test.step("Call `loadError()` inside `page.evaluate` wrapped in try/catch and return `e.name + ': ' + e.message`.", async () => {
      const manualError = await page.evaluate(() => {
        try {
          (window as unknown as { loadError: () => void }).loadError();
          return 'no error';
        } catch (e) {
          const error = e as Error;
          return error.name + ': ' + error.message;
        }
      });

      // expect: The returned string is "TypeError: Cannot read properties of undefined (reading 'xyz')".
      expect(manualError).toBe("TypeError: Cannot read properties of undefined (reading 'xyz')");

      // expect: Only the original load-time pageerror was reported to the listener (the caught call inside evaluate does not add an uncaught pageerror; count stays 1).
      // eslint-disable-next-line playwright/no-wait-for-timeout -- timing window: no additional pageerror/console error
      await page.waitForTimeout(100);
      expect(errors).toHaveLength(1);

      // expect: The paragraph remains visible and unchanged.
      await expect(page.locator('p')).toBeVisible();
      await expect(page.locator('p')).toHaveText(
        'This page has a JavaScript error in the onload event. This is often a problem to using normal Javascript injection techniques.',
      );
    });
  });
});
