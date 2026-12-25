// spec: specs/custom-dropdown.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Custom Dropdown', () => {
  test('Open and close the dropdown with the mouse', async ({ page }) => {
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

    const expectCurrent = async (currentId: string | null) => {
      for (const id of optionIds) {
        const option = page.locator(`#${id}`);
        if (id === currentId) {
          await expect(option).toHaveClass(/\bcurrent\b/);
        } else {
          await expect(option).not.toHaveClass(/\bcurrent\b/);
        }
      }
    };

    const expectNoSelection = async () => {
      for (const id of optionIds) {
        await expect(page.locator(`#${id}`)).toHaveAttribute('aria-selected', 'false');
      }
    };

    await test.step("Navigate to /custom_dropdown and click the combobox getByRole('combobox', { name: 'Fruit' }).", async () => {
      await page.goto('/custom_dropdown');
      await combo.click();

      // expect: getByRole('listbox', { name: 'Fruit' }) becomes visible and #fruit-listbox no longer has the hidden attribute.
      await expect(page.getByRole('listbox', { name: 'Fruit' })).toBeVisible();
      expect(await listbox.evaluate((el) => el.hasAttribute('hidden'))).toBe(false);

      // expect: The combobox has aria-expanded="true" and aria-activedescendant="fruit-apple".
      await expect(combo).toHaveAttribute('aria-expanded', 'true');
      await expect(combo).toHaveAttribute('aria-activedescendant', 'fruit-apple');

      // expect: getByRole('option') count is 5 and the option names are "Apple", "Banana", "Cherry (out of stock)", "Mango", "Orange".
      const options = page.getByRole('option');
      await expect(options).toHaveCount(5);
      await expect(options).toHaveText([
        'Apple',
        'Banana',
        'Cherry (out of stock)',
        'Mango',
        'Orange',
      ]);

      // expect: Apple has class current and no other option has class current.
      await expectCurrent('fruit-apple');

      // expect: No option has aria-selected="true" and #result is still "Selected: nothing".
      await expectNoSelection();
      await expect(result).toHaveText('Selected: nothing');
    });

    await test.step('Click the combobox again.', async () => {
      await combo.click();

      // expect: The listbox is hidden (getByRole('listbox') count is 0, #fruit-listbox has hidden).
      await expect(page.getByRole('listbox')).toHaveCount(0);
      expect(await listbox.evaluate((el) => el.hasAttribute('hidden'))).toBe(true);

      // expect: The combobox has aria-expanded="false", no aria-activedescendant attribute, and text "Choose a fruit".
      await expect(combo).toHaveAttribute('aria-expanded', 'false');
      expect(await combo.getAttribute('aria-activedescendant')).toBeNull();
      await expect(combo).toHaveText('Choose a fruit');

      // expect: No option has class current, no option has aria-selected="true", and #result is "Selected: nothing".
      await expectCurrent(null);
      await expectNoSelection();
      await expect(result).toHaveText('Selected: nothing');
    });

    await test.step('Click the combobox to open it again, then click the heading "Custom Dropdown" (outside #fruit-select).', async () => {
      await combo.click();
      await expect(page.getByRole('listbox', { name: 'Fruit' })).toBeVisible();
      await page.getByRole('heading', { level: 3, name: 'Custom Dropdown' }).click();

      // expect: The listbox closes: aria-expanded="false", #fruit-listbox has hidden, and getByRole('option') count is 0.
      await expect(combo).toHaveAttribute('aria-expanded', 'false');
      expect(await listbox.evaluate((el) => el.hasAttribute('hidden'))).toBe(true);
      await expect(page.getByRole('option')).toHaveCount(0);

      // expect: The combobox has no aria-activedescendant attribute and no option has class current.
      expect(await combo.getAttribute('aria-activedescendant')).toBeNull();
      await expectCurrent(null);

      // expect: The combobox text is still "Choose a fruit" and #result is still "Selected: nothing".
      await expect(combo).toHaveText('Choose a fruit');
      await expect(result).toHaveText('Selected: nothing');
    });

    await test.step('Click the label div #fruit-label ("Fruit").', async () => {
      await page.locator('#fruit-label').click();

      // expect: The listbox remains hidden and the combobox keeps aria-expanded="false" (clicking the label does not open the listbox).
      await expect(page.getByRole('listbox')).toHaveCount(0);
      expect(await listbox.evaluate((el) => el.hasAttribute('hidden'))).toBe(true);
      await expect(combo).toHaveAttribute('aria-expanded', 'false');
    });
  });
});
