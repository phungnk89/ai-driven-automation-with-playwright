// spec: specs/javascript-error.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { fullUrl } from '../../data/urls';

test.describe('JavaScript error page behavior', () => {
  test('Initial page render despite the onload error', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    const errors: Error[] = [];
    page.on('pageerror', (error) => errors.push(error));

    await test.step('Create a fresh page, attach a `pageerror` listener before navigation, and navigate to https://the-internet.herokuapp....', async () => {
      const response = await page.goto('/javascript_error');

      // expect: The main navigation response status is 200.
      expect(response).not.toBeNull();
      expect(response!.status()).toBe(200);

      // expect: Page URL is https://the-internet.herokuapp.com/javascript_error.
      expect(page.url()).toBe(fullUrl('/javascript_error'));

      // expect: Document title is 'Page with JavaScript errors on load' (not 'The Internet').
      await expect(page).toHaveTitle('Page with JavaScript errors on load');
      await expect(page).not.toHaveTitle('The Internet');
    });

    await test.step('Inspect the rendered content.', async () => {
      const paragraphs = page.locator('p');

      // expect: Exactly one paragraph (`p`) exists and is visible.
      await expect(paragraphs).toHaveCount(1);
      await expect(paragraphs).toBeVisible();

      // expect: Its text is 'This page has a JavaScript error in the onload event. This is often a problem to using normal Javascript injection techniques.'.
      await expect(paragraphs).toHaveText(
        'This page has a JavaScript error in the onload event. This is often a problem to using normal Javascript injection techniques.',
      );

      // expect: The paragraph's bounding box is non-empty and within the viewport (observed x=8, y=16, width=1264, height=21 at 1280x720).
      const box = await paragraphs.boundingBox();
      expect(box).not.toBeNull();
      expect(box!.width).toBeGreaterThan(0);
      expect(box!.height).toBeGreaterThan(0);
      expect(box!.x).toBeGreaterThanOrEqual(0);
      expect(box!.y).toBeGreaterThanOrEqual(0);
      expect(box!.x + box!.width).toBeLessThanOrEqual(1280);
      expect(box!.y + box!.height).toBeLessThanOrEqual(720);

      // expect: No headings (h1–h4), no links and no images exist on the page.
      await expect(page.locator('h1, h2, h3, h4')).toHaveCount(0);
      await expect(page.locator('a')).toHaveCount(0);
      await expect(page.locator('img')).toHaveCount(0);

      // expect: The body has attribute `onload="loadError()"`.
      await expect(page.locator('body')).toHaveAttribute('onload', 'loadError()');
    });

    await test.step('Check load completion.', async () => {
      // expect: `document.readyState` is 'complete'.
      expect(await page.evaluate(() => document.readyState)).toBe('complete');

      // expect: One uncaught error has been captured by the `pageerror` listener (the page still rendered normally).
      await expect.poll(() => errors.length).toBe(1);
      expect(errors).toHaveLength(1);
    });
  });
});
