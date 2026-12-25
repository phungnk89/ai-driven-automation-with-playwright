// spec: specs/custom-dropdown.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Custom Dropdown', () => {
  test('Reload resets the dropdown state', async ({ page }) => {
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

    await test.step("Navigate to /custom_dropdown, open the combobox, and click getByRole('option', { name: 'Orange' }).", async () => {
      await page.goto('/custom_dropdown');
      await combo.click();
      await page.getByRole('option', { name: 'Orange' }).click();

      // expect: The combobox text is "Orange" with data-value="orange".
      await expect(combo).toHaveText('Orange');
      await expect(combo).toHaveAttribute('data-value', 'orange');

      // expect: #result is "Selected: orange" and Orange is the only option with aria-selected="true".
      await expect(result).toHaveText('Selected: orange');
      await expectSelected('fruit-orange');

      // expect: The listbox is hidden and the combobox has aria-expanded="false".
      await expect(page.getByRole('listbox')).toHaveCount(0);
      await expect(listbox).toBeHidden();
      await expect(combo).toHaveAttribute('aria-expanded', 'false');
    });

    await test.step('Reload the page (page.reload()).', async () => {
      await page.reload();

      // expect: The combobox text is "Choose a fruit" and it has no data-value attribute.
      await expect(combo).toHaveText('Choose a fruit');
      expect(await combo.getAttribute('data-value')).toBeNull();

      // expect: The combobox has aria-expanded="false" and no aria-activedescendant attribute.
      await expect(combo).toHaveAttribute('aria-expanded', 'false');
      expect(await combo.getAttribute('aria-activedescendant')).toBeNull();

      // expect: #fruit-listbox is in the DOM with the hidden attribute and getByRole('option') count is 0.
      await expect(listbox).toBeAttached();
      expect(await listbox.evaluate((el) => el.hasAttribute('hidden'))).toBe(true);
      await expect(page.getByRole('option')).toHaveCount(0);

      // expect: All five options (via includeHidden: true) have aria-selected="false" and no option has class current.
      const allOptions = page.getByRole('option', { includeHidden: true });
      await expect(allOptions).toHaveCount(5);
      for (let i = 0; i < 5; i++) {
        const option = allOptions.nth(i);
        await expect(option).toHaveAttribute('aria-selected', 'false');
        await expect(option).not.toHaveClass(/\bcurrent\b/);
      }

      // expect: #result text is "Selected: nothing".
      await expect(result).toHaveText('Selected: nothing');
    });

    await test.step('Focus the combobox, press ArrowDown, press ArrowDown twice, and press Enter to select Mango with the keyboard; then r...', async () => {
      await combo.focus();
      await page.keyboard.press('ArrowDown');
      await page.keyboard.press('ArrowDown');
      await page.keyboard.press('ArrowDown');
      await expect(combo).toHaveAttribute('aria-activedescendant', 'fruit-mango');
      await page.keyboard.press('Enter');

      // expect: Before the second reload, the combobox text is "Mango", data-value="mango", #result is "Selected: mango", and Mango is the only option with aria-selected="true".
      await expect(combo).toHaveText('Mango');
      await expect(combo).toHaveAttribute('data-value', 'mango');
      await expect(result).toHaveText('Selected: mango');
      await expectSelected('fruit-mango');

      await page.reload();

      // expect: After the second reload, the combobox text is "Choose a fruit" with no data-value, aria-expanded="false" and no aria-activedescendant.
      await expect(combo).toHaveText('Choose a fruit');
      expect(await combo.getAttribute('data-value')).toBeNull();
      await expect(combo).toHaveAttribute('aria-expanded', 'false');
      expect(await combo.getAttribute('aria-activedescendant')).toBeNull();

      // expect: getByRole('option') count is 0, all hidden options have aria-selected="false", and #result is "Selected: nothing".
      await expect(page.getByRole('option')).toHaveCount(0);
      const hiddenOptions = page.getByRole('option', { includeHidden: true });
      await expect(hiddenOptions).toHaveCount(5);
      for (let i = 0; i < 5; i++) {
        await expect(hiddenOptions.nth(i)).toHaveAttribute('aria-selected', 'false');
      }
      await expect(result).toHaveText('Selected: nothing');
    });
  });
});
