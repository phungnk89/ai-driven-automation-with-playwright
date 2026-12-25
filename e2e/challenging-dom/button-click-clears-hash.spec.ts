// spec: specs/challenging-dom.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Action Button Behavior', () => {
  test('Clicking an action button while a hash is present reloads the clean URL', async ({
    page,
  }) => {
    let buttons: import('@playwright/test').Locator;
    let idsAfterEdit: string[];

    await test.step('Navigate to https://the-internet.herokuapp.com/challenging_dom and click the edit link in the first row.', async () => {
      await page.goto('/challenging_dom');
      buttons = page.locator('.large-2.columns a');
      const idsBeforeEdit = await buttons.evaluateAll((els) => els.map((el) => el.id));

      await page.locator('table tbody tr:nth-child(1) a[href="#edit"]').click();

      // expect: The URL becomes https://the-internet.herokuapp.com/challenging_dom#edit.
      await expect(page).toHaveURL('/challenging_dom#edit');

      // expect: No reload occurs (button ids stay identical to those captured before the click).
      idsAfterEdit = await buttons.evaluateAll((els) => els.map((el) => el.id));
      expect(idsAfterEdit).toEqual(idsBeforeEdit);
    });

    await test.step('Record the button ids, then click the plain action button and wait for navigation.', async () => {
      await Promise.all([
        page.waitForEvent('load'),
        page.locator('a.button:not(.alert):not(.success)').click(),
      ]);

      // expect: The resulting URL is https://the-internet.herokuapp.com/challenging_dom with no '#edit' fragment and no query string.
      await expect(page).toHaveURL('/challenging_dom');

      // expect: All three button ids are different from the recorded ids.
      const idsAfterReload = await buttons.evaluateAll((els) => els.map((el) => el.id));
      for (let i = 0; i < 3; i += 1) {
        expect(idsAfterReload[i]).not.toBe(idsAfterEdit[i]);
      }

      // expect: Heading 'Challenging DOM' and the table with ten rows are visible.
      await expect(page.getByRole('heading', { level: 3, name: 'Challenging DOM' })).toBeVisible();
      await expect(page.locator('table tbody tr')).toHaveCount(10);
    });
  });
});
