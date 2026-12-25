// spec: specs/network-console.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Console messages, JavaScript errors, CSP and reset', () => {
  test('CSP violation appends the image and logs the violation', async ({ page }) => {
    let consoleMessages: { type: string; text: string }[];
    let pageErrors: Error[];

    await test.step('Navigate to /network_console and start collecting console messages and `pageerror` events.', async () => {
      consoleMessages = [];
      pageErrors = [];
      page.on('console', (message) =>
        consoleMessages.push({ type: message.type(), text: message.text() }),
      );
      page.on('pageerror', (error) => pageErrors.push(error));
      await page.goto('/network_console');

      // expect: `#event-log` contains zero `<img>` elements.
      await expect(page.locator('#event-log img')).toHaveCount(0);
    });

    await test.step('Click `#csp-violation` ("Cause a CSP violation").', async () => {
      await page.locator('#csp-violation').click();

      // expect: `#event-log` gains one `<img>` element (the report-only policy does not block it), with `src` starting with `data:image/gif;base64,R0lGODlhAQABAAAAACw=`.
      const image = page.locator('#event-log img');
      await expect(image).toHaveCount(1);
      const src = await image.getAttribute('src');
      expect(src?.startsWith('data:image/gif;base64,R0lGODlhAQABAAAAACw=')).toBe(true);

      // expect: The event log has one item with class `csp-violation` and exact text `CSP violation: img-src (data)`.
      const items = page.locator('#event-log li');
      await expect(items).toHaveCount(1);
      await expect(items.first()).toHaveClass('csp-violation');
      await expect(items.first()).toHaveText('CSP violation: img-src (data)');
    });

    await test.step('Inspect the captured console messages.', async () => {
      const cspMessages = () =>
        consoleMessages.filter(
          (msg) =>
            msg.type === 'info' &&
            msg.text.includes('data:image/gif;base64,R0lGODlhAQABAAAAACw=') &&
            msg.text.includes('Content Security Policy') &&
            msg.text.includes("img-src 'self'") &&
            msg.text.includes('report-only'),
        );

      // expect: An `info` console message is captured that contains `data:image/gif;base64,R0lGODlhAQABAAAAACw=`, `Content Security Policy`, `img-src 'self'`, and `report-only`.
      await expect.poll(() => cspMessages().length).toBeGreaterThanOrEqual(1);

      // expect: No `pageerror` is emitted.
      expect(pageErrors).toHaveLength(0);

      // expect: The image is present in the DOM immediately after the click and the page remains interactive.
      await expect(page.locator('#event-log img')).toHaveCount(1);
      await expect(page.locator('#log-console')).toBeEnabled();
    });
  });
});
