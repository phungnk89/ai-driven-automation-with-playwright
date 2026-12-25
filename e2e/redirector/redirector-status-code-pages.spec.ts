// spec: specs/redirector.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { fullUrl } from '../../data/urls';

test.describe('Redirect Link', () => {
  test('Status-code detail pages return their named HTTP status', async ({ page }) => {
    const detailLinkExpectations = async (code: string) => {
      const heading = page.getByRole('heading', { name: 'Status Codes', level: 3 });
      const content = page.locator('#content');

      // expect: Heading 'Status Codes' is visible and body contains the status-code message.
      await expect(heading).toBeVisible();
      await expect(content).toContainText(`This page returned a ${code} status code.`);

      // expect: Each detail page contains one content link, text 'here' with href '/status_codes' (resolving to https://the-internet.herokuapp.com/status_codes).
      const links = page.locator('#content a');
      await expect(links).toHaveCount(1);
      await expect(links).toHaveText('here');
      await expect(links).toHaveAttribute('href', '/status_codes');
      expect(await links.evaluate((el) => (el as HTMLAnchorElement).href)).toBe(
        fullUrl('/status_codes'),
      );

      // expect: The detail page text includes 'For a definition and common list of HTTP status codes, go here'.
      await expect(content).toContainText(
        'For a definition and common list of HTTP status codes, go here',
      );
    };

    // 1. Navigate to https://the-internet.herokuapp.com/status_codes/200.
    const response200 = await page.goto('/status_codes/200');

    // expect: Response status is 200.
    expect(response200?.status()).toBe(200);
    await detailLinkExpectations('200');

    // 2. Navigate to https://the-internet.herokuapp.com/status_codes/301.
    const response301 = await page.goto('/status_codes/301');

    // expect: Response status is 301.
    expect(response301?.status()).toBe(301);
    await detailLinkExpectations('301');

    // 3. Navigate to https://the-internet.herokuapp.com/status_codes/404.
    const response404 = await page.goto('/status_codes/404');

    // expect: Response status is 404.
    expect(response404?.status()).toBe(404);
    await detailLinkExpectations('404');

    // 4. Navigate to https://the-internet.herokuapp.com/status_codes/500.
    const response500 = await page.goto('/status_codes/500');

    // expect: Response status is 500.
    expect(response500?.status()).toBe(500);
    await detailLinkExpectations('500');

    // 5. On each detail page, verify the 'here' link back to the Status Codes page.
    await page.goto('/status_codes/200');
    await detailLinkExpectations('200');
  });
});
