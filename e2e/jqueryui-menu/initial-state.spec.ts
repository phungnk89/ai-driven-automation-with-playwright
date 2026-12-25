// spec: specs/jqueryui-menu.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Page structure and mouse-driven submenus', () => {
  test('Initial page state and initialized menu structure', async ({ page }) => {
    let topLevelItems: import('@playwright/test').Locator;

    await test.step('Navigate to https://the-internet.herokuapp.com/jqueryui/menu (baseURL + /jqueryui/menu).', async () => {
      await page.goto('/jqueryui/menu');

      // expect: Document title is 'The Internet'.
      await expect(page).toHaveTitle('The Internet');

      // expect: Heading level 3 'JQueryUI - Menu' is visible.
      await expect(page.getByRole('heading', { name: 'JQueryUI - Menu', level: 3 })).toBeVisible();

      // expect: The two description paragraphs are visible and the first contains link 'JQuery UI Menus' with href 'http://api.jqueryui.com/menu/'.
      const description = page.locator('.description');
      const paragraphs = description.locator('p');
      await expect(paragraphs).toHaveCount(2);
      await expect(paragraphs.nth(0)).toBeVisible();
      await expect(paragraphs.nth(1)).toBeVisible();
      const menusLink = paragraphs.nth(0).getByRole('link', { name: 'JQuery UI Menus' });
      await expect(menusLink).toBeVisible();
      await expect(menusLink).toHaveAttribute('href', 'http://api.jqueryui.com/menu/');

      // expect: Header 'Skip to content', home link and footer links 'Elemental Selenium' and 'Sauce Labs' are present.
      await expect(page.getByRole('link', { name: 'Skip to content' })).toBeVisible();
      await expect(page.getByRole('link', { name: 'Skip to content' })).toHaveAttribute(
        'href',
        '#content',
      );
      await expect(page.getByRole('link', { name: 'The Internet: home' })).toHaveAttribute(
        'href',
        '/',
      );
      await expect(page.getByRole('link', { name: 'Elemental Selenium' })).toBeVisible();
      await expect(page.getByRole('link', { name: 'Sauce Labs' })).toBeVisible();
    });

    await test.step('Inspect `ul#menu` after widget initialization.', async () => {
      const menu = page.locator('ul#menu');

      // expect: `#menu` has role 'menu', tabindex '0' and classes containing 'ui-menu'.
      await expect(menu).toHaveAttribute('role', 'menu');
      await expect(menu).toHaveAttribute('tabindex', '0');
      await expect(menu).toHaveClass(/ui-menu/);

      // expect: Only the two top-level items 'Disabled' and 'Enabled' are visible.
      topLevelItems = page.locator('#menu > li');
      await expect(topLevelItems).toHaveCount(2);
      const topLevelLinks = page.locator('#menu > li > a');
      await expect(topLevelLinks).toHaveCount(2);
      await expect(topLevelLinks.nth(0)).toHaveText('Disabled');
      await expect(topLevelLinks.nth(1)).toHaveText('Enabled');
      await expect(topLevelLinks.nth(0)).toBeVisible();
      await expect(topLevelLinks.nth(1)).toBeVisible();

      // expect: All nested submenu `ul` elements are hidden (computed display 'none', aria-hidden 'true', aria-expanded 'false').
      const nestedMenus = page.locator('#menu ul');
      await expect(nestedMenus).toHaveCount(3);
      for (let i = 0; i < 3; i++) {
        await expect(nestedMenus.nth(i)).toBeHidden();
        await expect(nestedMenus.nth(i)).toHaveCSS('display', 'none');
        await expect(nestedMenus.nth(i)).toHaveAttribute('aria-hidden', 'true');
        await expect(nestedMenus.nth(i)).toHaveAttribute('aria-expanded', 'false');
      }

      // expect: Every parent li has `aria-haspopup="true"` and contains a `span.ui-menu-icon` carat.
      const parentItems = page.locator('#menu li:has(> ul)');
      await expect(parentItems).toHaveCount(3);
      for (let i = 0; i < 3; i++) {
        const parent = parentItems.nth(i);
        await expect(parent).toHaveAttribute('aria-haspopup', 'true');
        const icon = parent.locator('> span.ui-menu-icon');
        await expect(icon).toHaveCount(1);
        await expect(icon).toHaveClass('ui-menu-icon ui-icon ui-icon-carat-1-e');
        expect(
          await parent.evaluate((el) =>
            el.firstElementChild?.matches('span.ui-menu-icon.ui-icon.ui-icon-carat-1-e'),
          ),
        ).toBe(true);
      }
    });

    await test.step('Inspect disabled and nested items in the DOM.', async () => {
      // expect: The first top-level li has classes `ui-state-disabled ui-menu-item` and `aria-disabled="true"`.
      const disabledLi = topLevelItems.nth(0);
      await expect(disabledLi).toHaveClass('ui-state-disabled ui-menu-item');
      await expect(disabledLi).toHaveAttribute('aria-disabled', 'true');

      // expect: Its child submenu contains the anchor 'Should not see this' (href '#'), which is in the DOM but not visible and has boundingBox null.
      const hiddenLink = page.locator('#menu a', { hasText: /^Should not see this$/ });
      await expect(hiddenLink).toHaveCount(1);
      await expect(hiddenLink).toHaveAttribute('href', '#');
      await expect(hiddenLink).toBeHidden();
      expect(await hiddenLink.boundingBox()).toBeNull();

      // expect: The Enabled submenu contains links 'Downloads' (href '#') and 'Back to JQuery UI' (href '/jqueryui').
      const downloadsLink = page.locator('#menu a', { hasText: /^Downloads$/ });
      await expect(downloadsLink).toHaveCount(1);
      await expect(downloadsLink).toHaveAttribute('href', '#');
      const backLink = page.locator('#menu a', { hasText: /^Back to JQuery UI$/ });
      await expect(backLink).toHaveCount(1);
      await expect(backLink).toHaveAttribute('href', '/jqueryui');

      // expect: The Downloads submenu contains links 'PDF' ('/download/jqueryui/menu/menu.pdf'), 'CSV' ('/download/jqueryui/menu/menu.csv') and 'Excel' ('/download/jqueryui/menu/menu.xls').
      const pdfLink = page.locator('#menu a', { hasText: /^PDF$/ });
      const csvLink = page.locator('#menu a', { hasText: /^CSV$/ });
      const excelLink = page.locator('#menu a', { hasText: /^Excel$/ });
      await expect(pdfLink).toHaveAttribute('href', '/download/jqueryui/menu/menu.pdf');
      await expect(csvLink).toHaveAttribute('href', '/download/jqueryui/menu/menu.csv');
      await expect(excelLink).toHaveAttribute('href', '/download/jqueryui/menu/menu.xls');

      // expect: None of 'Downloads', 'Back to JQuery UI', 'PDF', 'CSV', 'Excel' or 'Should not see this' is visible.
      for (const locator of [downloadsLink, backLink, pdfLink, csvLink, excelLink, hiddenLink]) {
        await expect(locator).toBeHidden();
      }
    });
  });
});
