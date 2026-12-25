// spec: specs/large.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Stability and reload', () => {
  test('Reload preserves all deep DOM counts consistently', async ({ page }) => {
    const dialogs: string[] = [];
    page.on('dialog', async (dialog) => {
      dialogs.push(dialog.message());
      await dialog.dismiss();
    });

    await test.step('Navigate to /large and record counts.', async () => {
      await page.goto('/large');

      // expect: `#no-siblings` has text 'No siblings'.
      await expect(page.locator('#no-siblings')).toHaveText('No siblings');

      // expect: `[id^="sibling-"]` count is 150.
      await expect(page.locator('[id^="sibling-"]')).toHaveCount(150);

      // expect: `#large-table tbody tr` count is 50 and `#large-table tbody td` count is 2500.
      await expect(page.locator('#large-table tbody tr')).toHaveCount(50);
      await expect(page.locator('#large-table tbody td')).toHaveCount(2500);
    });

    await test.step('Reload the page.', async () => {
      await page.reload();

      // expect: All three section headings remain visible.
      await expect(
        page.getByRole('heading', { name: 'No Siblings', level: 4, exact: true }),
      ).toBeVisible();
      await expect(
        page.getByRole('heading', { name: 'Siblings', level: 4, exact: true }),
      ).toBeVisible();
      await expect(
        page.getByRole('heading', { name: 'Table', level: 4, exact: true }),
      ).toBeVisible();

      // expect: `[id^="sibling-"]` count is still 150 and `[id="sibling-50.3"]` is still visible.
      await expect(page.locator('[id^="sibling-"]')).toHaveCount(150);
      const deepest = page.locator('[id="sibling-50.3"]');
      await expect(deepest).toBeAttached();
      await expect(deepest).toHaveCSS('display', 'block');
      await expect(deepest).toHaveCSS('visibility', 'visible');

      // expect: `#large-table thead th` count is still 50, `tbody tr` count is 50 and `tbody td` count is 2500.
      await expect(page.locator('#large-table thead th')).toHaveCount(50);
      await expect(page.locator('#large-table tbody tr')).toHaveCount(50);
      await expect(page.locator('#large-table tbody td')).toHaveCount(2500);

      // expect: `tr.row-50 td.column-50` still has exact text '50.50'.
      await expect(page.locator('#large-table tr.row-50 td.column-50')).toHaveText('50.50');
    });

    await test.step('Confirm the page remains interactive after reload.', async () => {
      const firstSibling = page.locator('[id="sibling-1.1"]');

      // expect: `#sibling-1.1` can be scrolled into view and is visible.
      await firstSibling.scrollIntoViewIfNeeded();
      await expect(firstSibling).toBeVisible();

      // expect: No alert or navigation away from /large occurred.
      expect(dialogs).toEqual([]);
      await expect(page).toHaveURL('/large');
    });
  });
});
