// spec: specs/dropdown.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Dropdown selection', () => {
  test('Reload resets the selection to the placeholder', async ({ page }) => {
    let dropdown: import('@playwright/test').Locator;

    await test.step("Navigate to /dropdown, select Option 2, and verify #dropdown value is '2'.", async () => {
      await page.goto('/dropdown');
      dropdown = page.locator('#dropdown');
      await page.selectOption('#dropdown', '2');

      // expect: #dropdown value is '2' and option[value='2'] has the selected attribute.
      await expect(dropdown).toHaveValue('2');
      await expect(page.locator('#dropdown option[value="2"]')).toHaveAttribute(
        'selected',
        'selected',
      );
    });

    await test.step('Reload the page (page.reload()).', async () => {
      await page.reload();

      // expect: Heading 'Dropdown List' is visible.
      await expect(page.getByRole('heading', { name: 'Dropdown List', level: 3 })).toBeVisible();

      // expect: #dropdown value is '' and selectedIndex is 0, showing 'Please select an option'.
      await expect(dropdown).toHaveValue('');
      expect(await dropdown.evaluate((el) => (el as HTMLSelectElement).selectedIndex)).toBe(0);
      expect(
        await dropdown.evaluate((el) =>
          (el as HTMLSelectElement).selectedOptions[0]?.textContent?.trim(),
        ),
      ).toBe('Please select an option');

      // expect: The placeholder option (value '') has the selected attribute again; options '1' and '2' do not (the selection is not persisted).
      await expect(page.locator('#dropdown option[value=""]')).toHaveAttribute(
        'selected',
        'selected',
      );
      await expect(page.locator('#dropdown option[value="1"]')).not.toHaveAttribute(
        'selected',
        'selected',
      );
      await expect(page.locator('#dropdown option[value="2"]')).not.toHaveAttribute(
        'selected',
        'selected',
      );
    });

    await test.step('After the reload, select Option 1 again.', async () => {
      await page.selectOption('#dropdown', '1');

      // expect: #dropdown value is '1' and option[value='1'] has the selected attribute (control remains functional after reload).
      await expect(dropdown).toHaveValue('1');
      await expect(page.locator('#dropdown option[value="1"]')).toHaveAttribute(
        'selected',
        'selected',
      );
    });
  });
});
