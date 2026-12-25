// spec: specs/custom-dropdown.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Custom Dropdown', () => {
  test('Select and change the fruit with the mouse', async ({ page }) => {
    const combo = page.getByRole('combobox', { name: 'Fruit' });
    const listbox = page.locator('#fruit-listbox');
    const result = page.locator('#result');
    const optionIds = [
      'fruit-apple',
      'fruit-banana',
      'fruit-cherry',
      'fruit-mango',
      'fruit-orange',
    ];

    const expectSelected = async (selectedId: string) => {
      for (const id of optionIds) {
        await expect(page.locator(`#${id}`)).toHaveAttribute(
          'aria-selected',
          id === selectedId ? 'true' : 'false',
        );
      }
    };

    await test.step("Navigate to /custom_dropdown, click the combobox, then click getByRole('option', { name: 'Banana' }).", async () => {
      await page.goto('/custom_dropdown');
      await combo.click();
      await page.getByRole('option', { name: 'Banana' }).click();

      // expect: The combobox text becomes "Banana" and it has data-value="banana".
      await expect(combo).toHaveText('Banana');
      await expect(combo).toHaveAttribute('data-value', 'banana');

      // expect: The listbox is hidden, the combobox has aria-expanded="false", and it has no aria-activedescendant attribute.
      await expect(page.getByRole('listbox')).toHaveCount(0);
      expect(await listbox.evaluate((el) => el.hasAttribute('hidden'))).toBe(true);
      await expect(combo).toHaveAttribute('aria-expanded', 'false');
      expect(await combo.getAttribute('aria-activedescendant')).toBeNull();

      // expect: #result text is exactly "Selected: banana" (uses the option's data-value, not its label).
      await expect(result).toHaveText('Selected: banana');

      // expect: Banana has aria-selected="true" and all other options have aria-selected="false".
      await expectSelected('fruit-banana');

      // expect: Focus is on the combobox #fruit-combo.
      await expect(page.locator('#fruit-combo')).toBeFocused();
    });

    await test.step("Click the combobox again, then click getByRole('option', { name: 'Mango' }).", async () => {
      await combo.click();

      // expect: On reopen, the combobox has aria-activedescendant="fruit-banana" and Banana has class current.
      await expect(combo).toHaveAttribute('aria-activedescendant', 'fruit-banana');
      await expect(page.locator('#fruit-banana')).toHaveClass(/\bcurrent\b/);

      await page.getByRole('option', { name: 'Mango' }).click();

      // expect: After clicking Mango, the combobox text becomes "Mango" and it has data-value="mango".
      await expect(combo).toHaveText('Mango');
      await expect(combo).toHaveAttribute('data-value', 'mango');

      // expect: The listbox is hidden and the combobox has aria-expanded="false" and no aria-activedescendant attribute.
      await expect(page.getByRole('listbox')).toHaveCount(0);
      expect(await listbox.evaluate((el) => el.hasAttribute('hidden'))).toBe(true);
      await expect(combo).toHaveAttribute('aria-expanded', 'false');
      expect(await combo.getAttribute('aria-activedescendant')).toBeNull();

      // expect: #result text is exactly "Selected: mango".
      await expect(result).toHaveText('Selected: mango');

      // expect: Mango has aria-selected="true", Banana has aria-selected="false", and the other three options have aria-selected="false".
      await expectSelected('fruit-mango');
      await expect(page.locator('#fruit-banana')).toHaveAttribute('aria-selected', 'false');

      // expect: Focus is back on the combobox #fruit-combo.
      await expect(page.locator('#fruit-combo')).toBeFocused();
    });

    await test.step("Click the combobox, then click getByRole('option', { name: 'Mango' }) again.", async () => {
      await combo.click();
      await page.getByRole('option', { name: 'Mango' }).click();

      // expect: The state is unchanged: combobox text "Mango", data-value="mango", #result "Selected: mango".
      await expect(combo).toHaveText('Mango');
      await expect(combo).toHaveAttribute('data-value', 'mango');
      await expect(result).toHaveText('Selected: mango');

      // expect: Mango is still the only option with aria-selected="true".
      await expectSelected('fruit-mango');

      // expect: The listbox is hidden and the combobox has aria-expanded="false".
      await expect(page.getByRole('listbox')).toHaveCount(0);
      expect(await listbox.evaluate((el) => el.hasAttribute('hidden'))).toBe(true);
      await expect(combo).toHaveAttribute('aria-expanded', 'false');
    });
  });
});
