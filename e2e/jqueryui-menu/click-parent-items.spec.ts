// spec: specs/jqueryui-menu.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Page structure and mouse-driven submenus', () => {
  test('Clicking parent items updates the hash and keeps submenus open', async ({ page }) => {
    const enabledLink = page.locator('#menu > li > a', { hasText: /^Enabled$/ });
    const downloadsLink = page.locator('#menu a', { hasText: /^Downloads$/ });
    const backLink = page.locator('#menu a', { hasText: /^Back to JQuery UI$/ });
    const pdfLink = page.locator('#menu a', { hasText: /^PDF$/ });
    const csvLink = page.locator('#menu a', { hasText: /^CSV$/ });
    const excelLink = page.locator('#menu a', { hasText: /^Excel$/ });

    await test.step("Navigate to /jqueryui/menu, hover 'Enabled' and wait for 'Downloads' to become visible.", async () => {
      await page.goto('/jqueryui/menu');
      await enabledLink.hover();

      // expect: 'Downloads' and 'Back to JQuery UI' are visible and URL has no '#'.
      await expect(downloadsLink).toBeVisible();
      await expect(backLink).toBeVisible();
      await expect(page).toHaveURL('/jqueryui/menu');
    });

    await test.step("Click 'Enabled'.", async () => {
      await enabledLink.click();

      // expect: URL becomes https://the-internet.herokuapp.com/jqueryui/menu# and `location.hash` is ''.
      await expect(page).toHaveURL('/jqueryui/menu#');
      expect(await page.evaluate(() => location.hash)).toBe('');

      // expect: The Enabled li keeps `ui-state-focus` and its submenu ('Downloads', 'Back to JQuery UI') stays/become visible after the delay.
      await expect(page.locator('#ui-id-3')).toHaveClass(/ui-state-focus/);
      await expect(downloadsLink).toBeVisible();
      await expect(backLink).toBeVisible();

      // expect: The page does not navigate away (title remains 'The Internet', heading 'JQueryUI - Menu' remains).
      await expect(page).toHaveTitle('The Internet');
      await expect(page.getByRole('heading', { name: 'JQueryUI - Menu', level: 3 })).toBeVisible();
    });

    await test.step("Hover 'Downloads', wait for 'PDF', 'CSV' and 'Excel' to become visible, then click 'Downloads'.", async () => {
      await downloadsLink.hover();
      await expect(pdfLink).toBeVisible();
      await expect(csvLink).toBeVisible();
      await expect(excelLink).toBeVisible();
      await downloadsLink.click();

      // expect: URL remains `https://the-internet.herokuapp.com/jqueryui/menu#` with `location.hash` ''.
      await expect(page).toHaveURL('/jqueryui/menu#');
      expect(await page.evaluate(() => location.hash)).toBe('');

      // expect: 'PDF', 'CSV', 'Excel' and 'Back to JQuery UI' remain visible (third-level submenu stays open).
      await expect(pdfLink).toBeVisible();
      await expect(csvLink).toBeVisible();
      await expect(excelLink).toBeVisible();
      await expect(backLink).toBeVisible();

      // expect: The Downloads li keeps `ui-state-focus` and Enabled li keeps `ui-state-active`.
      await expect(page.locator('#ui-id-4')).toHaveClass(/ui-state-focus/);
      await expect(page.locator('#ui-id-3')).toHaveClass(/ui-state-active/);
    });
  });
});
