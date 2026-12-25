// spec: specs/redirector.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { fullUrl } from '../../data/urls';

test.describe('Redirect Link', () => {
  test('Initial redirect page content and link target', async ({ page }) => {
    let response: import('@playwright/test').Response | null;

    await test.step('Navigate to https://the-internet.herokuapp.com/redirector.', async () => {
      response = await page.goto('/redirector');

      // expect: Page title is 'The Internet'.
      await expect(page).toHaveTitle('The Internet');

      // expect: Heading 'Redirection' is visible.
      await expect(page.getByRole('heading', { name: 'Redirection', level: 3 })).toBeVisible();

      // expect: The paragraph explains the redirect and states to click "here" to trigger a redirect to the status codes page.
      const paragraph = page.locator('#content p');
      await expect(paragraph).toContainText(
        'This is separate from directly returning a redirection status code',
      );
      await expect(paragraph).toContainText(
        'to trigger a redirect (and be taken to the status codes page)',
      );
    });

    await test.step('Inspect the content link.', async () => {
      const contentLinks = page.locator('#content a');

      // expect: Exactly one content link exists: #redirect.
      await expect(contentLinks).toHaveCount(1);
      const redirect = page.locator('#content a#redirect');
      await expect(redirect).toHaveCount(1);

      // expect: Link text is 'here' and its href attribute is 'redirect'.
      await expect(redirect).toHaveText('here');
      await expect(redirect).toHaveAttribute('href', 'redirect');

      // expect: The resolved link URL is https://the-internet.herokuapp.com/redirect.
      expect(await redirect.evaluate((el) => (el as HTMLAnchorElement).href)).toBe(
        fullUrl('/redirect'),
      );
    });

    await test.step('Verify the page loaded successfully.', async () => {
      // expect: Navigation response status for /redirector is 200.
      expect(response?.status()).toBe(200);

      // expect: URL remains https://the-internet.herokuapp.com/redirector.
      await expect(page).toHaveURL('/redirector');
    });
  });
});
