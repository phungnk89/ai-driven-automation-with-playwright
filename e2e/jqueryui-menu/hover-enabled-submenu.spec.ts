// spec: specs/jqueryui-menu.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Page structure and mouse-driven submenus', () => {
  test('Hovering Enabled opens the first submenu after the widget delay', async ({ page }) => {
    let menu: import('@playwright/test').Locator;
    let enabledLink: import('@playwright/test').Locator;
    let downloadsLink: import('@playwright/test').Locator;
    let backLink: import('@playwright/test').Locator;
    let pdfLink: import('@playwright/test').Locator;
    let csvLink: import('@playwright/test').Locator;
    let excelLink: import('@playwright/test').Locator;

    await test.step('Navigate to /jqueryui/menu.', async () => {
      await page.goto('/jqueryui/menu');

      menu = page.locator('#menu');
      enabledLink = page.locator('#menu > li > a', { hasText: /^Enabled$/ });
      downloadsLink = page.locator('#menu a', { hasText: /^Downloads$/ });
      backLink = page.locator('#menu a', { hasText: /^Back to JQuery UI$/ });
      pdfLink = page.locator('#menu a', { hasText: /^PDF$/ });
      csvLink = page.locator('#menu a', { hasText: /^CSV$/ });
      excelLink = page.locator('#menu a', { hasText: /^Excel$/ });

      // expect: Only 'Disabled' and 'Enabled' are visible; 'Downloads' is hidden.
      await expect(page.locator('#menu > li > a').nth(0)).toBeVisible();
      await expect(enabledLink).toBeVisible();
      await expect(downloadsLink).toBeHidden();
    });

    await test.step("Hover the top-level 'Enabled' link (`#menu > li > a` with exact text 'Enabled').", async () => {
      await enabledLink.hover();

      // expect: After the ~300 ms widget delay, 'Downloads' and 'Back to JQuery UI' become visible (at +100 ms they may still be hidden; use a web-first assertion such as `expect(downloads).toBeVisible()` rather than an immediate check).
      await expect(downloadsLink).toBeVisible();
      await expect(backLink).toBeVisible();

      // expect: 'PDF', 'CSV' and 'Excel' remain hidden until 'Downloads' is hovered.
      await expect(pdfLink).toBeHidden();
      await expect(csvLink).toBeHidden();
      await expect(excelLink).toBeHidden();

      // expect: The Enabled li gains class `ui-state-focus` and `#menu` has `aria-activedescendant="ui-id-3"`.
      await expect(page.locator('#ui-id-3')).toHaveClass(/ui-state-focus/);
      await expect(menu).toHaveAttribute('aria-activedescendant', 'ui-id-3');

      // expect: Document.activeElement remains BODY (hover focus is tracked via widget classes, not DOM focus).
      expect(await page.evaluate(() => document.activeElement?.tagName)).toBe('BODY');
    });

    await test.step('Move the pointer to a neutral point outside the menu (e.g. `page.mouse.move(900, 500)`).', async () => {
      await page.mouse.move(900, 500);

      // expect: After the ~300 ms close delay, 'Downloads' and 'Back to JQuery UI' are hidden again.
      await expect(downloadsLink).toBeHidden();
      await expect(backLink).toBeHidden();

      // expect: Only 'Disabled' and 'Enabled' remain visible and `ui-state-focus` is removed from the menu items.
      await expect(page.locator('#menu > li > a')).toHaveCount(2);
      await expect(page.locator('#menu > li > a').nth(0)).toBeVisible();
      await expect(page.locator('#menu > li > a').nth(1)).toBeVisible();
      await expect(page.locator('#menu .ui-state-focus')).toHaveCount(0);
    });
  });
});
