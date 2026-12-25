// spec: specs/windows.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Opening and managing new windows', () => {
  test('Initial page state', async ({ page, context }) => {
    let link: import('@playwright/test').Locator;

    await test.step('Navigate to https://the-internet.herokuapp.com/windows.', async () => {
      await page.goto('/windows');

      // expect: The document title is "The Internet".
      await expect(page).toHaveTitle('The Internet');

      // expect: Heading level 3 "Opening a new window" is visible.
      await expect(
        page.getByRole('heading', { level: 3, name: 'Opening a new window' }),
      ).toBeVisible();

      // expect: Exactly one link named "Click Here" is visible.
      link = page.getByRole('link', { name: 'Click Here' });
      await expect(link).toHaveCount(1);
      await expect(link).toBeVisible();
    });

    await test.step('Inspect the attributes of the "Click Here" link.', async () => {
      // expect: Its `href` attribute is `/windows/new`.
      await expect(link).toHaveAttribute('href', '/windows/new');

      // expect: Its `target` attribute is `_blank`.
      await expect(link).toHaveAttribute('target', '_blank');

      // expect: It has no `rel` attribute.
      expect(await link.getAttribute('rel')).toBeNull();

      // expect: No new page has been opened yet (one page in the context).
      expect(context.pages()).toHaveLength(1);
    });
  });
});
