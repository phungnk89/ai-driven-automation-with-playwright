// spec: specs/multiple-dropdown.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Edge cases and negative handling', () => {
  test('Reload clears selection and selections never navigate', async ({ page }) => {
    let select: import('@playwright/test').Locator;
    let selectedValues: () => Promise<string[]>;
    let attrValues: () => Promise<string[]>;

    await test.step("Navigate to /multiple_dropdown, click 'Option 2', then Meta-click 'Option 4'.", async () => {
      await page.goto('/multiple_dropdown');
      select = page.locator('#multiple-dropdown');
      selectedValues = () =>
        select.evaluate((el) => [...(el as HTMLSelectElement).selectedOptions].map((o) => o.value));
      attrValues = () =>
        select.evaluate((el) =>
          [...(el as HTMLSelectElement).options]
            .filter((o) => o.hasAttribute('selected'))
            .map((o) => o.value),
        );

      await select.locator('option[value="2"]').click();
      await select.locator('option[value="4"]').click({ modifiers: ['Meta'] });

      // expect: Selected values are ['2','4'] and both options have the `selected` attribute.
      expect(await selectedValues()).toEqual(['2', '4']);
      expect(await attrValues()).toEqual(['2', '4']);

      // expect: URL remains https://the-internet.herokuapp.com/multiple_dropdown (no form submission or navigation).
      await expect(page).toHaveURL('/multiple_dropdown');
    });

    await test.step('Reload the page.', async () => {
      await page.reload();

      // expect: Selected values are [], `value` is '', `selectedIndex` is -1 and `selectedOptions.length` is 0.
      expect(await selectedValues()).toEqual([]);
      expect(await select.evaluate((el) => (el as HTMLSelectElement).value)).toBe('');
      expect(await select.evaluate((el) => (el as HTMLSelectElement).selectedIndex)).toBe(-1);
      expect(await select.evaluate((el) => (el as HTMLSelectElement).selectedOptions.length)).toBe(
        0,
      );

      // expect: No option has the `selected` attribute.
      expect(await attrValues()).toEqual([]);

      // expect: Heading 'Multiple Select Dropdown List' and the four options are still visible.
      await expect(
        page.getByRole('heading', { name: 'Multiple Select Dropdown List', level: 3 }),
      ).toBeVisible();
      const options = select.locator('option');
      await expect(options).toHaveCount(4);
      for (let i = 0; i < 4; i++) {
        await expect(options.nth(i)).toBeVisible();
      }
    });
  });
});
