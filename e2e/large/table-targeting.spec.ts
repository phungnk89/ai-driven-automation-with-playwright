// spec: specs/large.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Large table headers and rows', () => {
  test('Table cell lookups work by role and class at the boundaries', async ({ page }) => {
    await test.step('Navigate to /large.', async () => {
      await page.goto('/large');
    });

    await test.step('Locate cells through semantic roles.', async () => {
      // expect: `getByRole('cell', { name: '1.1', exact: true })` resolves to exactly one cell with text '1.1'.
      const cell11 = page.getByRole('cell', { name: '1.1', exact: true });
      await expect(cell11).toHaveCount(1);
      await expect(cell11).toHaveText('1.1');

      // expect: `getByRole('cell', { name: '50.50', exact: true })` resolves to exactly one cell with text '50.50'.
      const cell5050 = page.getByRole('cell', { name: '50.50', exact: true });
      await expect(cell5050).toHaveCount(1);
      await expect(cell5050).toHaveText('50.50');

      // expect: `getByRole('cell', { name: '25.25', exact: true })` resolves to exactly one cell with text '25.25'.
      const cell2525 = page.getByRole('cell', { name: '25.25', exact: true });
      await expect(cell2525).toHaveCount(1);
      await expect(cell2525).toHaveText('25.25');
    });

    await test.step('Locate first and last cells through row/column classes.', async () => {
      // expect: `#large-table tr.row-1 td.column-1` has text '1.1'.
      await expect(page.locator('#large-table tr.row-1 td.column-1')).toHaveText('1.1');

      // expect: `#large-table tr.row-50 td.column-50` has text '50.50'.
      await expect(page.locator('#large-table tr.row-50 td.column-50')).toHaveText('50.50');

      // expect: `#large-table tr.row-50 td.column-1` has text '50.1'.
      await expect(page.locator('#large-table tr.row-50 td.column-1')).toHaveText('50.1');

      // expect: `#large-table tr.row-1 td.column-50` has text '1.50'.
      await expect(page.locator('#large-table tr.row-1 td.column-50')).toHaveText('1.50');
    });

    await test.step('Try out-of-range table locators.', async () => {
      // expect: `#large-table tr.row-51` has count 0.
      await expect(page.locator('#large-table tr.row-51')).toHaveCount(0);

      // expect: `#large-table td.column-51` has count 0.
      await expect(page.locator('#large-table td.column-51')).toHaveCount(0);

      // expect: `#header-0` and `#header-51` have count 0.
      await expect(page.locator('#header-0')).toHaveCount(0);
      await expect(page.locator('#header-51')).toHaveCount(0);

      // expect: `getByRole('cell', { name: '51.1', exact: true })` has count 0.
      await expect(page.getByRole('cell', { name: '51.1', exact: true })).toHaveCount(0);
    });
  });
});
