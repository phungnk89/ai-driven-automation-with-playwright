// spec: specs/dropdown.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Keyboard and edge cases', () => {
  test('Disabled placeholder cannot be re-selected (negative)', async ({ page }) => {
    let dropdown: import('@playwright/test').Locator;

    await test.step("Navigate to /dropdown and select Option 1 so the current value is '1'.", async () => {
      await page.goto('/dropdown');
      dropdown = page.locator('#dropdown');
      await page.selectOption('#dropdown', '1');

      // expect: #dropdown value is '1'.
      await expect(dropdown).toHaveValue('1');
    });

    await test.step("Attempt page.selectOption('#dropdown', '') with a short timeout ({ timeout: 1500 }) and catch the rejection.", async () => {
      // expect: The call rejects/times out because the placeholder option (value '') is disabled and Playwright waits for an enabled option.
      await expect(page.selectOption('#dropdown', '', { timeout: 1500 })).rejects.toThrow();

      // expect: #dropdown value is still '1' and the selection was not changed.
      await expect(dropdown).toHaveValue('1');
    });

    await test.step("Attempt page.selectOption('#dropdown', { label: 'Please select an option' }, { timeout: 1500 }).", async () => {
      // expect: The call rejects/times out for the same reason.
      await expect(
        page.selectOption('#dropdown', { label: 'Please select an option' }, { timeout: 1500 }),
      ).rejects.toThrow();

      // expect: #dropdown value is still '1' and option[value='1'] still holds the selected attribute.
      await expect(dropdown).toHaveValue('1');
      await expect(page.locator('#dropdown option[value="1"]')).toHaveAttribute(
        'selected',
        'selected',
      );
    });
  });
});
