// spec: specs/jqueryui-menu.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Page structure and mouse-driven submenus', () => {
  test('Hovering Downloads opens the third-level download submenu and highlight moves', async ({
    page,
  }) => {
    const menu = page.locator('#menu');
    const enabledLink = page.locator('#menu > li > a', { hasText: /^Enabled$/ });
    const downloadsLink = page.locator('#menu a', { hasText: /^Downloads$/ });
    const backLink = page.locator('#menu a', { hasText: /^Back to JQuery UI$/ });
    const pdfLink = page.locator('#menu a', { hasText: /^PDF$/ });
    const csvLink = page.locator('#menu a', { hasText: /^CSV$/ });
    const excelLink = page.locator('#menu a', { hasText: /^Excel$/ });

    await test.step("Navigate to /jqueryui/menu, hover 'Enabled' and wait for 'Downloads' to become visible.", async () => {
      await page.goto('/jqueryui/menu');
      await enabledLink.hover();

      // expect: 'Downloads' and 'Back to JQuery UI' are visible.
      await expect(downloadsLink).toBeVisible();
      await expect(backLink).toBeVisible();
    });

    await test.step("Hover 'Downloads'.", async () => {
      await downloadsLink.hover();

      // expect: After the ~300 ms widget delay, 'PDF', 'CSV' and 'Excel' become visible inside the third-level menu.
      await expect(pdfLink).toBeVisible();
      await expect(csvLink).toBeVisible();
      await expect(excelLink).toBeVisible();

      // expect: The Enabled li has class `ui-state-active`; the Downloads li has class `ui-state-focus`; `#menu` has `aria-activedescendant="ui-id-4"`.
      await expect(page.locator('#ui-id-3')).toHaveClass(/ui-state-active/);
      await expect(page.locator('#ui-id-4')).toHaveClass(/ui-state-focus/);
      await expect(menu).toHaveAttribute('aria-activedescendant', 'ui-id-4');
    });

    await test.step("Hover 'PDF', then 'CSV', then 'Excel'.", async () => {
      await pdfLink.hover();

      // expect: While hovering 'PDF': the PDF li has `ui-state-focus`, Downloads has `ui-state-active`, Enabled has `ui-state-active`, and aria-activedescendant is 'ui-id-5'.
      await expect(page.locator('#ui-id-5')).toHaveClass(/ui-state-focus/);
      await expect(page.locator('#ui-id-4')).toHaveClass(/ui-state-active/);
      await expect(page.locator('#ui-id-3')).toHaveClass(/ui-state-active/);
      await expect(menu).toHaveAttribute('aria-activedescendant', 'ui-id-5');

      await csvLink.hover();

      // expect: While hovering 'CSV': the CSV li has `ui-state-focus` and aria-activedescendant is 'ui-id-6'.
      await expect(page.locator('#ui-id-6')).toHaveClass(/ui-state-focus/);
      await expect(menu).toHaveAttribute('aria-activedescendant', 'ui-id-6');

      await excelLink.hover();

      // expect: While hovering 'Excel': the Excel li has `ui-state-focus` and aria-activedescendant is 'ui-id-7'.
      await expect(page.locator('#ui-id-7')).toHaveClass(/ui-state-focus/);
      await expect(menu).toHaveAttribute('aria-activedescendant', 'ui-id-7');

      // expect: All three download links and 'Back to JQuery UI' stay visible throughout the sibling hovers, with exact hrefs '/download/jqueryui/menu/menu.pdf', '/download/jqueryui/menu/menu.csv' and '/download/jqueryui/menu/menu.xls'.
      for (const locator of [pdfLink, csvLink, excelLink, backLink]) {
        await expect(locator).toBeVisible();
      }
      await expect(pdfLink).toHaveAttribute('href', '/download/jqueryui/menu/menu.pdf');
      await expect(csvLink).toHaveAttribute('href', '/download/jqueryui/menu/menu.csv');
      await expect(excelLink).toHaveAttribute('href', '/download/jqueryui/menu/menu.xls');
    });
  });
});
