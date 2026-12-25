// spec: specs/javascript-error.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('JavaScript error page behavior', () => {
  test('Page remains functional after the uncaught error', async ({ page }) => {
    const errors: Error[] = [];
    page.on('pageerror', (error) => errors.push(error));

    await test.step('Navigate to /javascript_error with a `pageerror` listener attached and wait briefly for the load handler to run.', async () => {
      await page.goto('/javascript_error');
      await expect.poll(() => errors.length).toBe(1);
      await expect.poll(() => page.evaluate(() => document.readyState)).toBe('complete');

      // expect: One pageerror has been captured and `document.readyState` is 'complete'.
      expect(errors).toHaveLength(1);
    });

    await test.step('Evaluate expressions in the page (`page.evaluate`).', async () => {
      // expect: `2 + 2` returns 4 (script execution is still available after the error).
      expect(await page.evaluate(() => 2 + 2)).toBe(4);

      // expect: `typeof document.propertyThatDoesNotExist` returns 'undefined'.
      expect(
        await page.evaluate(
          () => typeof (document as unknown as Record<string, unknown>).propertyThatDoesNotExist,
        ),
      ).toBe('undefined');

      // expect: `document.title` returns 'Page with JavaScript errors on load'.
      expect(await page.evaluate(() => document.title)).toBe('Page with JavaScript errors on load');
    });

    await test.step('Re-check the visible paragraph.', async () => {
      // expect: The paragraph text is unchanged and visible.
      await expect(page.locator('p')).toBeVisible();
      await expect(page.locator('p')).toHaveText(
        'This page has a JavaScript error in the onload event. This is often a problem to using normal Javascript injection techniques.',
      );

      // expect: No dialog, alert overlay or injected error message is present (body innerText contains only the paragraph sentence).
      expect(await page.evaluate(() => document.body.innerText.trim())).toBe(
        'This page has a JavaScript error in the onload event. This is often a problem to using normal Javascript injection techniques.',
      );
      await expect(page.locator('[role="dialog"], [role="alert"], dialog')).toHaveCount(0);
    });
  });
});
