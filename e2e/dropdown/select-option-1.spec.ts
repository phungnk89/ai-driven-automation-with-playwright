// spec: specs/dropdown.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { fullUrl } from '../../data/urls';

test.describe('Dropdown selection', () => {
  test('Select Option 1 by value', async ({ page }) => {
    let dropdown: import('@playwright/test').Locator;

    await test.step("Navigate to /dropdown and select the value '1' with page.selectOption('#dropdown', '1').", async () => {
      await page.goto('/dropdown');
      let navigations = 0;
      page.on('framenavigated', (frame) => {
        if (frame === page.mainFrame()) navigations++;
      });
      await page.selectOption('#dropdown', '1');

      // expect: #dropdown value is '1' and selectedIndex is 1.
      dropdown = page.locator('#dropdown');
      await expect(dropdown).toHaveValue('1');
      expect(await dropdown.evaluate((el) => (el as HTMLSelectElement).selectedIndex)).toBe(1);

      // expect: The selected option's text is 'Option 1'.
      expect(
        await dropdown.evaluate((el) =>
          (el as HTMLSelectElement).selectedOptions[0]?.textContent?.trim(),
        ),
      ).toBe('Option 1');

      // expect: The option with value '1' now has the selected attribute, while the placeholder option (value '') no longer has it.
      await expect(page.locator('#dropdown option[value="1"]')).toHaveAttribute(
        'selected',
        'selected',
      );
      await expect(page.locator('#dropdown option[value=""]')).not.toHaveAttribute(
        'selected',
        'selected',
      );

      // expect: Options with value '2' still lacks the selected attribute.
      await expect(page.locator('#dropdown option[value="2"]')).not.toHaveAttribute(
        'selected',
        'selected',
      );

      // expect: The page URL remains https://the-internet.herokuapp.com/dropdown (no navigation).
      expect(page.url()).toBe(fullUrl('/dropdown'));
      expect(navigations).toBe(0);
    });

    await test.step('Verify the selection is visible through the control.', async () => {
      // expect: #dropdown is still visible and enabled, and its input value reads '1'.
      await expect(dropdown).toBeVisible();
      await expect(dropdown).toBeEnabled();
      await expect(dropdown).toHaveValue('1');
    });
  });
});
