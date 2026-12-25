// spec: specs/jqueryui-menu.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Keyboard behavior', () => {
  test('Keyboard focus and top-level arrow navigation include the disabled item', async ({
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
