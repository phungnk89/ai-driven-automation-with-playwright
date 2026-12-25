// spec: specs/jqueryui-menu.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Link navigation, downloads and overlay behavior', () => {
  test('Back to JQuery UI navigates to the jQuery UI page', async ({ page }) => {
    const enabledLink = page.locator('#menu > li > a', { hasText: /^Enabled$/ });
    const downloadsLink = page.locator('#menu a', { hasText: /^Downloads$/ });
    const backLink = page.locator('#menu a', { hasText: /^Back to JQuery UI$/ });

    await test.step("Navigate to /jqueryui/menu, hover 'Enabled' and wait for 'Downloads' and 'Back to JQuery UI' to become visible.", async () => {
      await page.goto('/jqueryui/menu');
      await enabledLink.hover();

      // expect: 'Back to JQuery UI' is visible with href '/jqueryui'.
      await expect(backLink).toBeVisible();
      await expect(downloadsLink).toBeVisible();
      await expect(backLink).toHaveAttribute('href', '/jqueryui');
    });

    await test.step("Without hovering 'Downloads', click 'Back to JQuery UI' and wait for navigation.", async () => {
      await Promise.all([page.waitForURL('**/jqueryui'), backLink.click()]);

      // expect: URL becomes https://the-internet.herokuapp.com/jqueryui.
      await expect(page).toHaveURL('/jqueryui');

      // expect: Document title is 'The Internet'.
      await expect(page).toHaveTitle('The Internet');

      // expect: Heading level 3 'JQuery UI' is visible.
      await expect(page.getByRole('heading', { name: 'JQuery UI', level: 3 })).toBeVisible();

      // expect: `#content` text contains 'JQuery UI is many things, but one thing specifically that causes automation challenges is their set of Widgets' and a 'Menu' item.
      const content = page.locator('#content');
      await expect(content).toContainText(
        'JQuery UI is many things, but one thing specifically that causes automation challenges is their set of Widgets',
      );
      await expect(content.getByRole('link', { name: 'Menu' })).toBeVisible();
    });
  });
});
