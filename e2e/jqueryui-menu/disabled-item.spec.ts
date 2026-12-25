// spec: specs/jqueryui-menu.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Page structure and mouse-driven submenus', () => {
  test('Disabled item cannot be activated and its submenu is never revealed', async ({ page }) => {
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
