// spec: specs/javascript-error.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('JavaScript error page behavior', () => {
  test('Uncaught TypeError is raised on load with the expected details', async ({ page }) => {
    let errors: Error[];
    let consoleErrors: string[];

    await test.step('Create a fresh page and attach both `pageerror` (collecting error objects) and `console` (collecting messages of type...', async () => {
      errors = [];
      consoleErrors = [];
      page.on('pageerror', (error) => errors.push(error));
      page.on('console', (message) => {
        if (message.type() === 'error') consoleErrors.push(message.text());
      });
    });

    await test.step('Navigate to /javascript_error and wait until the `pageerror` array has one entry.', async () => {
      await page.goto('/javascript_error');
      await expect.poll(() => errors.length).toBe(1);

      // expect: Exactly one `pageerror` is captured on initial load.
      expect(errors).toHaveLength(1);

      // expect: `error.name` is 'TypeError'.
      expect(errors[0].name).toBe('TypeError');

      // expect: `error.message` is "Cannot read properties of undefined (reading 'xyz')".
      expect(errors[0].message).toBe("Cannot read properties of undefined (reading 'xyz')");

      // expect: `error.stack` contains 'loadError' and the URL '/javascript_error'.
      expect(errors[0].stack).toContain('loadError');
      expect(errors[0].stack).toContain('/javascript_error');

      // expect: `error.stack` also references 'onload' (the body onload handler).
      expect(errors[0].stack).toContain('onload');

      // expect: The console-error collection is empty (in live Chromium the failure is delivered via pageerror, not console).
      // eslint-disable-next-line playwright/no-wait-for-timeout -- timing window: no additional pageerror/console error
      await page.waitForTimeout(200);
      expect(consoleErrors).toEqual([]);
    });

    await test.step('Verify the visible page is unaffected.', async () => {
      // expect: The paragraph is still visible with its full text and the title is still 'Page with JavaScript errors on load'.
      await expect(page.locator('p')).toBeVisible();
      await expect(page.locator('p')).toHaveText(
        'This page has a JavaScript error in the onload event. This is often a problem to using normal Javascript injection techniques.',
      );
      await expect(page).toHaveTitle('Page with JavaScript errors on load');
    });
  });
});
