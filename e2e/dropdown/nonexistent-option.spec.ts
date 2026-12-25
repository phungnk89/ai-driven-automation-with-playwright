// spec: specs/dropdown.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Keyboard and edge cases', () => {
  test('Nonexistent option value or label is rejected (negative)', async ({ page }) => {
    let dropdown: import('@playwright/test').Locator;

    await test.step("Navigate to /dropdown and select Option 2 (value '2').", async () => {
      await page.goto('/dropdown');
      dropdown = page.locator('#dropdown');
      await page.selectOption('#dropdown', '2');

      // expect: #dropdown value is '2'.
      await expect(dropdown).toHaveValue('2');
    });

    await test.step("Attempt page.selectOption('#dropdown', '3', { timeout: 1500 }) and page.selectOption('#dropdown', { label: 'Option 3'...", async () => {
      // expect: Both calls reject/times out because no matching option exists.
      await expect(page.selectOption('#dropdown', '3', { timeout: 1500 })).rejects.toThrow();
      await expect(
        page.selectOption('#dropdown', { label: 'Option 3' }, { timeout: 1500 }),
      ).rejects.toThrow();

      // expect: #dropdown value remains '2', selectedIndex remains 2 and the option list still has exactly 3 entries.
      await expect(dropdown).toHaveValue('2');
      expect(await dropdown.evaluate((el) => (el as HTMLSelectElement).selectedIndex)).toBe(2);
      await expect(page.locator('#dropdown option')).toHaveCount(3);
    });
  });
});
