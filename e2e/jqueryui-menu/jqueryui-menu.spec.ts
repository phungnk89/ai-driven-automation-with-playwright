// spec: specs/jqueryui-menu.plan.md
// seed: e2e/seed.spec.ts

import { expect, test } from '../../fixtures/baseTest';
import { readFile } from 'node:fs/promises';

// From back-to-jquery-ui.spec.ts
test.describe('back-to-jquery-ui', () => {
  test.describe('Link navigation, downloads and overlay behavior', () => {
    test('@regression Back to JQuery UI navigates to the jQuery UI page', async ({ page }) => {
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
});

// From click-parent-items.spec.ts
test.describe('click-parent-items', () => {
  test.describe('Page structure and mouse-driven submenus', () => {
    test('@regression Clicking parent items updates the hash and keeps submenus open', async ({
      page,
    }) => {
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
        await expect(
          page.getByRole('heading', { name: 'JQueryUI - Menu', level: 3 }),
        ).toBeVisible();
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
});

// From disabled-item.spec.ts
test.describe('disabled-item', () => {
  test.describe('Page structure and mouse-driven submenus', () => {
    test('@regression Disabled item cannot be activated and its submenu is never revealed', async ({
      page,
    }) => {
      let disabledLink: import('@playwright/test').Locator;
      let hiddenLink: import('@playwright/test').Locator;
      let downloadsLink: import('@playwright/test').Locator;

      await test.step('Navigate to /jqueryui/menu.', async () => {
        await page.goto('/jqueryui/menu');

        disabledLink = page.locator('#menu > li > a', { hasText: /^Disabled$/ });
        const disabledLi = page.locator('#menu > li').nth(0);
        hiddenLink = page.locator('#menu a', { hasText: /^Should not see this$/ });
        downloadsLink = page.locator('#menu a', { hasText: /^Downloads$/ });

        // expect: The 'Disabled' link is visible and its parent li has classes containing `ui-state-disabled` and attribute `aria-disabled="true"`.
        await expect(disabledLink).toBeVisible();
        await expect(disabledLi).toHaveClass(/ui-state-disabled/);
        await expect(disabledLi).toHaveAttribute('aria-disabled', 'true');

        // expect: 'Should not see this' exists in the DOM (text locator count 1) but is not visible and has no bounding box.
        await expect(hiddenLink).toHaveCount(1);
        await expect(hiddenLink).toBeHidden();
        expect(await hiddenLink.boundingBox()).toBeNull();
      });

      await test.step("Attempt a normal Playwright click on the 'Disabled' link with a short timeout (e.g. 1500–2000 ms).", async () => {
        let clickError: Error | undefined;
        try {
          await disabledLink.click({ timeout: 1500 });
        } catch (error) {
          clickError = error as Error;
        }

        // expect: The click rejects/times out because Playwright considers the element not enabled (`element is not enabled`).
        expect(clickError).toBeDefined();
        expect(clickError?.message).toMatch(/element is not enabled/i);

        // expect: URL remains https://the-internet.herokuapp.com/jqueryui/menu, no hash is appended and no submenu becomes visible.
        await expect(page).toHaveURL('/jqueryui/menu');
        expect(await page.evaluate(() => location.hash)).toBe('');
        await expect(hiddenLink).toBeHidden();
        await expect(downloadsLink).toBeHidden();
      });

      await test.step("Force-click the 'Disabled' link (`click({ force: true })`).", async () => {
        // eslint-disable-next-line playwright/no-force-option -- spec explicitly tests forced interaction with a disabled element
        await disabledLink.click({ force: true });

        // expect: URL becomes https://the-internet.herokuapp.com/jqueryui/menu# (location.hash is '').
        await expect(page).toHaveURL('/jqueryui/menu#');
        expect(await page.evaluate(() => location.hash)).toBe('');

        // expect: 'Should not see this' remains hidden (computed display 'none', isVisible false).
        await expect(hiddenLink).toBeHidden();
        await expect(page.locator('#ui-id-1 > ul')).toHaveCSS('display', 'none');
        await expect(hiddenLink).toBeHidden();

        // expect: Only 'Disabled' and 'Enabled' remain visible; no submenu opens.
        await expect(page.locator('#menu > li > a')).toHaveCount(2);
        await expect(page.locator('#menu > li > a').nth(0)).toBeVisible();
        await expect(page.locator('#menu > li > a').nth(1)).toBeVisible();
        await expect(downloadsLink).toBeHidden();
        await expect(page.locator('#menu a', { hasText: /^Back to JQuery UI$/ })).toBeHidden();
      });
    });
  });
});

// From download-items.spec.ts
test.describe('download-items', () => {
  test.describe('Link navigation, downloads and overlay behavior', () => {
    test('@regression PDF, CSV and Excel links download files without navigating', async ({
      page,
    }) => {
      const enabledLink = page.locator('#menu > li > a', { hasText: /^Enabled$/ });
      const downloadsLink = page.locator('#menu a', { hasText: /^Downloads$/ });
      const pdfLink = page.locator('#menu a', { hasText: /^PDF$/ });
      const csvLink = page.locator('#menu a', { hasText: /^CSV$/ });
      const excelLink = page.locator('#menu a', { hasText: /^Excel$/ });

      const openDownloadsSubmenu = async () => {
        await page.goto('/jqueryui/menu');
        await enabledLink.hover();
        await expect(downloadsLink).toBeVisible();
        await downloadsLink.hover();
        await expect(pdfLink).toBeVisible();
        await expect(csvLink).toBeVisible();
        await expect(excelLink).toBeVisible();
      };

      await test.step("Navigate to /jqueryui/menu, hover 'Enabled', wait for 'Downloads' visible, hover 'Downloads', wait for 'PDF', 'CSV' a...", async () => {
        await openDownloadsSubmenu();

        // expect: All three download links are visible and enabled.
        for (const link of [pdfLink, csvLink, excelLink]) {
          await expect(link).toBeVisible();
          await expect(link).toBeEnabled();
        }
      });

      await test.step("Start `page.waitForEvent('download')` and click the 'PDF' link.", async () => {
        const [pdfDownload] = await Promise.all([page.waitForEvent('download'), pdfLink.click()]);

        // expect: A download event fires with suggestedFilename 'menu.pdf'.
        expect(pdfDownload.suggestedFilename()).toBe('menu.pdf');

        // expect: Page URL remains https://the-internet.herokuapp.com/jqueryui/menu and no navigation occurs.
        await expect(page).toHaveURL('/jqueryui/menu');

        // expect: The downloaded file is non-empty (observed 12029 bytes) and its first bytes are '%PDF-1.3'.
        const pdfPath = await pdfDownload.path();
        expect(pdfPath).not.toBeNull();
        const pdfBytes = await readFile(pdfPath!);
        expect(pdfBytes.length).toBeGreaterThan(0);
        expect(pdfBytes.toString('utf8', 0, 8)).toBe('%PDF-1.3');
      });

      await test.step("Navigate to /jqueryui/menu again, open Enabled then Downloads as above, and click 'CSV' with the download listener.", async () => {
        await openDownloadsSubmenu();
        const [csvDownload] = await Promise.all([page.waitForEvent('download'), csvLink.click()]);

        // expect: A download event fires with suggestedFilename 'menu.csv'.
        expect(csvDownload.suggestedFilename()).toBe('menu.csv');

        // expect: Page URL remains /jqueryui/menu.
        await expect(page).toHaveURL('/jqueryui/menu');

        // expect: Reading the downloaded file as UTF-8 yields exactly 'number of items,subtotal,tax,total\r\n4,4.00,0.13,4.52' (observed 52 bytes).
        const csvPath = await csvDownload.path();
        expect(csvPath).not.toBeNull();
        const csvBytes = await readFile(csvPath!);
        expect(csvBytes.toString('utf8')).toBe(
          'number of items,subtotal,tax,total\r\n4,4.00,0.13,4.52',
        );
      });

      await test.step("Navigate to /jqueryui/menu again, open Enabled then Downloads as above, and click 'Excel' with the download listener.", async () => {
        await openDownloadsSubmenu();
        const [excelDownload] = await Promise.all([
          page.waitForEvent('download'),
          excelLink.click(),
        ]);

        // expect: A download event fires with suggestedFilename 'menu.xls'.
        expect(excelDownload.suggestedFilename()).toBe('menu.xls');

        // expect: Page URL remains /jqueryui/menu.
        await expect(page).toHaveURL('/jqueryui/menu');
      });

      await test.step("(Optional API-level check) Request '/download/jqueryui/menu/menu.pdf', '/download/jqueryui/menu/menu.csv' and '/downl...", async () => {
        const pdfResponse = await page.request.get('/download/jqueryui/menu/menu.pdf');
        const csvResponse = await page.request.get('/download/jqueryui/menu/menu.csv');
        const excelResponse = await page.request.get('/download/jqueryui/menu/menu.xls');

        // expect: Each returns status 200 with header `content-disposition` containing `attachment; filename="menu.<ext>"`.
        const pdfHeaders = await pdfResponse.headers();
        const csvHeaders = await csvResponse.headers();
        const excelHeaders = await excelResponse.headers();
        expect(pdfResponse.status()).toBe(200);
        expect(pdfHeaders['content-disposition']).toContain('attachment; filename="menu.pdf"');
        expect(csvResponse.status()).toBe(200);
        expect(csvHeaders['content-disposition']).toContain('attachment; filename="menu.csv"');
        expect(excelResponse.status()).toBe(200);
        expect(excelHeaders['content-disposition']).toContain('attachment; filename="menu.xls"');

        // expect: Content types are 'application/pdf', 'text/csv;charset=utf-8' and 'application/vnd.ms-excel' respectively.
        expect(pdfHeaders['content-type']).toBe('application/pdf');
        expect(csvHeaders['content-type']).toBe('text/csv;charset=utf-8');
        expect(excelHeaders['content-type']).toBe('application/vnd.ms-excel');
      });
    });
  });
});

// From hover-downloads-submenu.spec.ts
test.describe('hover-downloads-submenu', () => {
  test.describe('Page structure and mouse-driven submenus', () => {
    test('@regression Hovering Downloads opens the third-level download submenu and highlight moves', async ({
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
});

// From hover-enabled-submenu.spec.ts
test.describe('hover-enabled-submenu', () => {
  test.describe('Page structure and mouse-driven submenus', () => {
    test('@regression Hovering Enabled opens the first submenu after the widget delay', async ({
      page,
    }) => {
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
});

// From initial-state.spec.ts
test.describe('initial-state', () => {
  test.describe('Page structure and mouse-driven submenus', () => {
    test('@regression Initial page state and initialized menu structure', async ({ page }) => {
      let topLevelItems: import('@playwright/test').Locator;

      await test.step('Navigate to https://the-internet.herokuapp.com/jqueryui/menu (baseURL + /jqueryui/menu).', async () => {
        await page.goto('/jqueryui/menu');

        // expect: Document title is 'The Internet'.
        await expect(page).toHaveTitle('The Internet');

        // expect: Heading level 3 'JQueryUI - Menu' is visible.
        await expect(
          page.getByRole('heading', { name: 'JQueryUI - Menu', level: 3 }),
        ).toBeVisible();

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
});

// From keyboard-submenu-limitation.spec.ts
test.describe('keyboard-submenu-limitation', () => {
  test.describe('Keyboard behavior', () => {
    test('@regression Keyboard opens the Enabled submenu visually but cannot enter it', async ({
      page,
    }) => {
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
});

// From keyboard-top-level-navigation.spec.ts
test.describe('keyboard-top-level-navigation', () => {
  test.describe('Keyboard behavior', () => {
    test('@regression Keyboard focus and top-level arrow navigation include the disabled item', async ({
      page,
    }) => {
      let menu: import('@playwright/test').Locator;

      await test.step("Navigate to /jqueryui/menu and press Tab until the active element is `ul#menu` (observed order: 'Skip to content', ho...", async () => {
        await page.goto('/jqueryui/menu');
        menu = page.locator('#menu');
        for (let i = 0; i < 12; i++) {
          await page.keyboard.press('Tab');
          if (await page.evaluate(() => document.activeElement?.id === 'menu')) {
            break;
          }
        }

        // expect: document.activeElement is the `ul#menu` element.
        expect(await page.evaluate(() => document.activeElement?.id)).toBe('menu');

        // expect: Immediately after focus, the Disabled li (ui-id-1) has class `ui-state-focus` and `#menu` has `aria-activedescendant="ui-id-1"`.
        await expect(page.locator('#ui-id-1')).toHaveClass(/ui-state-focus/);
        await expect(menu).toHaveAttribute('aria-activedescendant', 'ui-id-1');

        // expect: The Disabled li keeps its `ui-state-disabled` class and `aria-disabled="true"`.
        await expect(page.locator('#ui-id-1')).toHaveClass(/ui-state-disabled/);
        await expect(page.locator('#ui-id-1')).toHaveAttribute('aria-disabled', 'true');
      });

      await test.step('Press ArrowDown, then ArrowDown again, then ArrowUp.', async () => {
        await page.keyboard.press('ArrowDown');

        // expect: First ArrowDown moves `ui-state-focus` to the Enabled li (ui-id-3) and sets `aria-activedescendant="ui-id-3"`.
        await expect(page.locator('#ui-id-3')).toHaveClass(/ui-state-focus/);
        await expect(menu).toHaveAttribute('aria-activedescendant', 'ui-id-3');

        await page.keyboard.press('ArrowDown');

        // expect: Second ArrowDown wraps back to the Disabled li (ui-id-1) and `aria-activedescendant="ui-id-1"` (the disabled item is not skipped).
        await expect(page.locator('#ui-id-1')).toHaveClass(/ui-state-focus/);
        await expect(menu).toHaveAttribute('aria-activedescendant', 'ui-id-1');

        await page.keyboard.press('ArrowUp');

        // expect: ArrowUp moves the highlight to the Enabled li (ui-id-3); only 'Disabled' and 'Enabled' remain visible and no submenu opens during top-level arrow navigation.
        await expect(page.locator('#ui-id-3')).toHaveClass(/ui-state-focus/);
        await expect(menu).toHaveAttribute('aria-activedescendant', 'ui-id-3');
        await expect(page.locator('#menu > li > a').nth(0)).toBeVisible();
        await expect(page.locator('#menu > li > a').nth(1)).toBeVisible();
        await expect(page.locator('#menu a', { hasText: /^Should not see this$/ })).toBeHidden();
        await expect(page.locator('#menu a', { hasText: /^Downloads$/ })).toBeHidden();
        await expect(page.locator('#menu a', { hasText: /^Back to JQuery UI$/ })).toBeHidden();
      });

      await test.step('Press End, then Home.', async () => {
        await page.keyboard.press('End');

        // expect: End highlights Enabled (ui-id-3); Home highlights Disabled (ui-id-1).
        await expect(page.locator('#ui-id-3')).toHaveClass(/ui-state-focus/);
        await expect(menu).toHaveAttribute('aria-activedescendant', 'ui-id-3');

        await page.keyboard.press('Home');
        await expect(page.locator('#ui-id-1')).toHaveClass(/ui-state-focus/);
        await expect(menu).toHaveAttribute('aria-activedescendant', 'ui-id-1');
      });

      await test.step('With Disabled highlighted (ui-id-1), press ArrowRight, then Enter, then Space.', async () => {
        await page.keyboard.press('ArrowRight');
        await page.keyboard.press('Enter');
        await page.keyboard.press('Space');

        // expect: None of these keys opens a submenu ('Should not see this' and 'Downloads' remain hidden; only 'Disabled' and 'Enabled' visible).
        await expect(page.locator('#menu a', { hasText: /^Should not see this$/ })).toBeHidden();
        await expect(page.locator('#menu a', { hasText: /^Downloads$/ })).toBeHidden();
        await expect(page.locator('#menu a', { hasText: /^Back to JQuery UI$/ })).toBeHidden();
        await expect(page.locator('#menu > li > a').nth(0)).toBeVisible();
        await expect(page.locator('#menu > li > a').nth(1)).toBeVisible();

        // expect: URL stays https://the-internet.herokuapp.com/jqueryui/menu (no '#' appended).
        await expect(page).toHaveURL('/jqueryui/menu');

        // expect: document.activeElement remains `ul#menu` and the Disabled li keeps `ui-state-focus`.
        expect(await page.evaluate(() => document.activeElement?.id)).toBe('menu');
        await expect(page.locator('#ui-id-1')).toHaveClass(/ui-state-focus/);
      });
    });
  });
});

// From submenu-overlays-back.spec.ts
test.describe('submenu-overlays-back', () => {
  test.describe('Link navigation, downloads and overlay behavior', () => {
    test('@regression Open Downloads submenu overlays and blocks Back to JQuery UI', async ({
      page,
    }) => {
      await page.setViewportSize({ width: 1280, height: 720 });

      const enabledLink = page.locator('#menu > li > a', { hasText: /^Enabled$/ });
      const downloadsLink = page.locator('#menu a', { hasText: /^Downloads$/ });
      const backLink = page.locator('#menu a', { hasText: /^Back to JQuery UI$/ });
      const pdfLink = page.locator('#menu a', { hasText: /^PDF$/ });
      const csvLink = page.locator('#menu a', { hasText: /^CSV$/ });
      const excelLink = page.locator('#menu a', { hasText: /^Excel$/ });

      await test.step("Navigate to /jqueryui/menu at 1280x720, hover 'Enabled', wait for 'Downloads' visible, hover 'Downloads', wait for 'P...", async () => {
        await page.goto('/jqueryui/menu');
        await enabledLink.hover();
        await expect(downloadsLink).toBeVisible();
        await downloadsLink.hover();
        await expect(pdfLink).toBeVisible();
        await expect(csvLink).toBeVisible();
        await expect(excelLink).toBeVisible();

        // expect: 'Back to JQuery UI' is still visible and 'PDF' is visible.
        await expect(backLink).toBeVisible();
        await expect(pdfLink).toBeVisible();

        // expect: The PDF link box (about x=166, y=355, 144x30) overlaps the Back to JQuery UI box (about x=162, y=356, 144x57).
        const pdfBox = await pdfLink.boundingBox();
        const backBox = await backLink.boundingBox();
        expect(pdfBox).not.toBeNull();
        expect(backBox).not.toBeNull();
        expect(pdfBox!.x).toBeGreaterThanOrEqual(backBox!.x);
        expect(pdfBox!.x).toBeLessThan(backBox!.x + backBox!.width);
        expect(pdfBox!.y).toBeLessThan(backBox!.y + backBox!.height);
        expect(backBox!.y).toBeLessThan(pdfBox!.y + pdfBox!.height);
        expect(pdfBox!.width).toBeCloseTo(144, 0);
        expect(backBox!.width).toBeCloseTo(144, 0);
        expect(pdfBox!.height).toBeGreaterThan(25);
        expect(pdfBox!.height).toBeLessThan(40);
        expect(backBox!.height).toBeGreaterThan(45);
        expect(backBox!.height).toBeLessThan(70);
      });

      await test.step("Attempt `click({ timeout: 1500 })` on 'Back to JQuery UI' (catching the error).", async () => {
        let clickError: Error | undefined;
        try {
          await backLink.click({ timeout: 1500 });
        } catch (error) {
          clickError = error as Error;
        }

        // expect: The click rejects/times out because the PDF link intercepts pointer events (error log mentions PDF and 'intercepts pointer events').
        expect(clickError).toBeDefined();
        expect(clickError?.message).toMatch(/PDF/);
        expect(clickError?.message).toMatch(/intercepts pointer events/i);

        // expect: Page URL stays https://the-internet.herokuapp.com/jqueryui/menu and the heading remains 'JQueryUI - Menu'.
        await expect(page).toHaveURL('/jqueryui/menu');
        await expect(
          page.getByRole('heading', { name: 'JQueryUI - Menu', level: 3 }),
        ).toBeVisible();

        // expect: 'PDF', 'CSV', 'Excel' and 'Back to JQuery UI' remain visible (nothing was activated).
        for (const locator of [pdfLink, csvLink, excelLink, backLink]) {
          await expect(locator).toBeVisible();
        }
      });

      await test.step("Move the pointer to a neutral point outside the menu and wait ~500 ms; then navigate to /jqueryui/menu fresh, hover '...", async () => {
        await page.mouse.move(900, 500);
        await page.goto('/jqueryui/menu');
        await enabledLink.hover();

        // expect: Back to JQuery UI is now unobstructed (no third-level submenu open).
        await expect(backLink).toBeVisible();
        await expect(pdfLink).toBeHidden();
        await expect(csvLink).toBeHidden();
        await expect(excelLink).toBeHidden();

        // expect: Clicking it with `waitForURL('**/jqueryui')` succeeds and navigates to https://the-internet.herokuapp.com/jqueryui.
        await Promise.all([page.waitForURL('**/jqueryui'), backLink.click()]);
        await expect(page).toHaveURL('/jqueryui');
      });
    });
  });
});
