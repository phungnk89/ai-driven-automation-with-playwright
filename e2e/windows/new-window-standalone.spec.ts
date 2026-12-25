// spec: specs/windows.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Opening and managing new windows', () => {
  test('Opened window is standalone with no history or links', async ({ page, context }) => {
    let newPage: import('@playwright/test').Page;

    await test.step('Navigate to /windows, prepare `context.waitForEvent(\'page\')`, click "Click Here", and await the new page.', async () => {
      await page.goto('/windows');
      const popupPromise = context.waitForEvent('page');
      await page.getByRole('link', { name: 'Click Here' }).click();
      newPage = await popupPromise;
      await newPage.waitForLoadState('load');

      // expect: The new page URL is https://the-internet.herokuapp.com/windows/new.
      await expect(newPage).toHaveURL('/windows/new');
    });

    await test.step('Evaluate the new page state in the browser.', async () => {
      // expect: `history.length` is 1 (there is no in-window back entry).
      expect(await newPage.evaluate(() => history.length)).toBe(1);

      // expect: `window.opener` is `null`.
      expect(await newPage.evaluate(() => window.opener === null)).toBe(true);
    });

    await test.step('Inspect the new page DOM.', async () => {
      // expect: It contains zero `<a>` elements.
      await expect(newPage.locator('a')).toHaveCount(0);

      // expect: It contains no "Click Here" link and no "Skip to content" link.
      await expect(newPage.getByRole('link', { name: 'Click Here' })).toHaveCount(0);
      await expect(newPage.getByRole('link', { name: 'Skip to content' })).toHaveCount(0);

      // expect: The only visible text is "New Window".
      expect((await newPage.locator('body').innerText()).trim()).toBe('New Window');

      await newPage.close();
    });
  });
});
