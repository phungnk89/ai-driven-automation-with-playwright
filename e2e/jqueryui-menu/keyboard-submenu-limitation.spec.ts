// spec: specs/jqueryui-menu.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Keyboard behavior', () => {
  test('Keyboard opens the Enabled submenu visually but cannot enter it', async ({ page }) => {
    const menu = page.locator('#menu');
    const downloadsLink = page.locator('#menu a', { hasText: /^Downloads$/ });
    const backLink = page.locator('#menu a', { hasText: /^Back to JQuery UI$/ });
    const pdfLink = page.locator('#menu a', { hasText: /^PDF$/ });
    const csvLink = page.locator('#menu a', { hasText: /^CSV$/ });
    const excelLink = page.locator('#menu a', { hasText: /^Excel$/ });
    const pageErrors: string[] = [];
    page.on('pageerror', (error) => pageErrors.push(error.message));

    await test.step('Navigate to /jqueryui/menu, attach a `pageerror` listener, focus `#menu` and press ArrowDown.', async () => {
      await page.goto('/jqueryui/menu');
      await menu.focus();
      await page.keyboard.press('ArrowDown');

      // expect: The Enabled li (ui-id-3) has `ui-state-focus` and `aria-activedescendant="ui-id-3"`.
      await expect(page.locator('#ui-id-3')).toHaveClass(/ui-state-focus/);
      await expect(menu).toHaveAttribute('aria-activedescendant', 'ui-id-3');
    });

    await test.step('Press ArrowRight.', async () => {
      await page.keyboard.press('ArrowRight');

      // expect: 'Downloads' and 'Back to JQuery UI' become visible.
      await expect(downloadsLink).toBeVisible();
      await expect(backLink).toBeVisible();

      // expect: A pageerror is raised whose message contains 'getClientRects is not a function' (observed TypeError from jQuery UI position code; submenu still opens).
      await expect
        .poll(() =>
          pageErrors.some((message) => message.includes('getClientRects is not a function')),
        )
        .toBe(true);

      // expect: The highlight stays on the Enabled li (`ui-state-focus`, `aria-activedescendant="ui-id-3"`) and document.activeElement remains `ul#menu`.
      await expect(page.locator('#ui-id-3')).toHaveClass(/ui-state-focus/);
      await expect(menu).toHaveAttribute('aria-activedescendant', 'ui-id-3');
      expect(await page.evaluate(() => document.activeElement?.id)).toBe('menu');

      // expect: Page URL stays https://the-internet.herokuapp.com/jqueryui/menu.
      await expect(page).toHaveURL('/jqueryui/menu');
    });

    await test.step('Press ArrowDown.', async () => {
      await page.keyboard.press('ArrowDown');

      // expect: The submenu closes ('Downloads' and 'Back to JQuery UI' are hidden again).
      await expect(downloadsLink).toBeHidden();
      await expect(backLink).toBeHidden();

      // expect: The highlight moves to the Disabled li (ui-id-1, `aria-activedescendant="ui-id-1"`) — it does not enter the Downloads submenu.
      await expect(page.locator('#ui-id-1')).toHaveClass(/ui-state-focus/);
      await expect(menu).toHaveAttribute('aria-activedescendant', 'ui-id-1');
    });

    await test.step('Reload/navigate fresh, focus `#menu`, press ArrowDown (highlight Enabled) and press Enter.', async () => {
      pageErrors.length = 0;
      await page.goto('/jqueryui/menu');
      await menu.focus();
      await page.keyboard.press('ArrowDown');
      await expect(menu).toHaveAttribute('aria-activedescendant', 'ui-id-3');
      await page.keyboard.press('Enter');

      // expect: 'Downloads' and 'Back to JQuery UI' become visible and the `r.getClientRects is not a function` pageerror is raised again.
      await expect(downloadsLink).toBeVisible();
      await expect(backLink).toBeVisible();
      await expect
        .poll(() =>
          pageErrors.some((message) => message.includes('getClientRects is not a function')),
        )
        .toBe(true);

      // expect: The highlight stays on Enabled (ui-id-3) and the URL remains https://the-internet.herokuapp.com/jqueryui/menu without '#'.
      await expect(page.locator('#ui-id-3')).toHaveClass(/ui-state-focus/);
      await expect(menu).toHaveAttribute('aria-activedescendant', 'ui-id-3');
      await expect(page).toHaveURL('/jqueryui/menu');

      // expect: 'PDF', 'CSV' and 'Excel' never become visible and pressing ArrowDown moves the highlight to Disabled (ui-id-1) and closes the submenu (submenu items cannot be reached or activated by keyboard on this page).
      await expect(pdfLink).toBeHidden();
      await expect(csvLink).toBeHidden();
      await expect(excelLink).toBeHidden();
      await page.keyboard.press('ArrowDown');
      await expect(page.locator('#ui-id-1')).toHaveClass(/ui-state-focus/);
      await expect(menu).toHaveAttribute('aria-activedescendant', 'ui-id-1');
      await expect(downloadsLink).toBeHidden();
      await expect(backLink).toBeHidden();
      await expect(pdfLink).toBeHidden();
      await expect(csvLink).toBeHidden();
      await expect(excelLink).toBeHidden();
    });
  });
});
