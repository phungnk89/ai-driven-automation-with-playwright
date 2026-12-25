// spec: specs/windows.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Opening and managing new windows', () => {
  test('Direct navigation to /windows/new renders the new window page', async ({
    page,
    context,
  }) => {
    await test.step('Navigate directly to https://the-internet.herokuapp.com/windows/new (baseURL + /windows/new).', async () => {
      const response = await page.goto('/windows/new');

      // expect: The response status is 200.
      expect(response?.status()).toBe(200);

      // expect: The page URL is https://the-internet.herokuapp.com/windows/new.
      await expect(page).toHaveURL('/windows/new');

      // expect: Only one page exists in the context (no popup is triggered by a direct visit).
      expect(context.pages()).toHaveLength(1);
    });

    await test.step('Inspect the page.', async () => {
      // expect: The document title is "New Window".
      await expect(page).toHaveTitle('New Window');

      // expect: Heading level 3 "New Window" is visible.
      await expect(page.getByRole('heading', { level: 3, name: 'New Window' })).toBeVisible();

      // expect: Body text is exactly "New Window".
      expect((await page.locator('body').innerText()).trim()).toBe('New Window');

      // expect: There are zero links on the page.
      await expect(page.locator('a')).toHaveCount(0);
    });
  });
});
