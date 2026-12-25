// spec: specs/custom-dropdown.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Custom Dropdown', () => {
  test('Keyboard selection with Enter and Space, and Escape preserves selection', async ({
    page,
  }) => {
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

    const expectClosed = async () => {
      await expect(page.getByRole('listbox')).toHaveCount(0);
      expect(await listbox.evaluate((el) => el.hasAttribute('hidden'))).toBe(true);
      await expect(combo).toHaveAttribute('aria-expanded', 'false');
      expect(await combo.getAttribute('aria-activedescendant')).toBeNull();
    };

    await test.step('Navigate to /custom_dropdown, focus the combobox, press ArrowDown to open (active Apple), then press Enter.', async () => {
      await page.goto('/custom_dropdown');
      await combo.focus();
      await page.keyboard.press('ArrowDown');
      await expect(combo).toHaveAttribute('aria-activedescendant', 'fruit-apple');
      await page.keyboard.press('Enter');

      // expect: The combobox text becomes "Apple" and it has data-value="apple".
      await expect(combo).toHaveText('Apple');
      await expect(combo).toHaveAttribute('data-value', 'apple');

      // expect: #result text is exactly "Selected: apple".
      await expect(result).toHaveText('Selected: apple');

      // expect: Apple has aria-selected="true" and all other options have aria-selected="false".
      await expectSelected('fruit-apple');

      // expect: The listbox is hidden, the combobox has aria-expanded="false" and no aria-activedescendant attribute, and no option has class current.
      await expectClosed();
      await expectCurrent(null);

      // expect: Focus remains on the combobox #fruit-combo.
      await expect(page.locator('#fruit-combo')).toBeFocused();
    });

    await test.step('Press ArrowDown (reopens with active Apple), press ArrowDown again (active Banana), then press Space.', async () => {
      await page.keyboard.press('ArrowDown');
      await expect(combo).toHaveAttribute('aria-activedescendant', 'fruit-apple');
      await page.keyboard.press('ArrowDown');

      // expect: The combobox has aria-activedescendant="fruit-banana" before Space is pressed.
      await expect(combo).toHaveAttribute('aria-activedescendant', 'fruit-banana');

      await page.keyboard.press('Space');

      // expect: After Space, the combobox text becomes "Banana" and it has data-value="banana".
      await expect(combo).toHaveText('Banana');
      await expect(combo).toHaveAttribute('data-value', 'banana');

      // expect: #result text is exactly "Selected: banana".
      await expect(result).toHaveText('Selected: banana');

      // expect: Banana has aria-selected="true", Apple has aria-selected="false", and all other options have aria-selected="false".
      await expectSelected('fruit-banana');
      await expect(page.locator('#fruit-apple')).toHaveAttribute('aria-selected', 'false');

      // expect: The listbox is hidden, aria-expanded="false", no aria-activedescendant, and focus is on the combobox #fruit-combo.
      await expectClosed();
      await expect(page.locator('#fruit-combo')).toBeFocused();
    });

    await test.step('Press ArrowDown to reopen (active Banana), press ArrowDown once more (active Mango), then press Escape.', async () => {
      await page.keyboard.press('ArrowDown');
      await expect(combo).toHaveAttribute('aria-activedescendant', 'fruit-banana');
      await page.keyboard.press('ArrowDown');

      // expect: Before Escape, aria-activedescendant="fruit-mango" and Mango has class current.
      await expect(combo).toHaveAttribute('aria-activedescendant', 'fruit-mango');
      await expect(page.locator('#fruit-mango')).toHaveClass(/\bcurrent\b/);

      await page.keyboard.press('Escape');

      // expect: After Escape, the listbox is hidden, aria-expanded="false", the combobox has no aria-activedescendant, and no option has class current.
      await expectClosed();
      await expectCurrent(null);

      // expect: The selection is unchanged: combobox text "Banana", data-value="banana", #result "Selected: banana", Banana is the only option with aria-selected="true".
      await expect(combo).toHaveText('Banana');
      await expect(combo).toHaveAttribute('data-value', 'banana');
      await expect(result).toHaveText('Selected: banana');
      await expectSelected('fruit-banana');
    });

    await test.step('With the combobox focused and the listbox closed, press Enter.', async () => {
      await page.keyboard.press('Enter');

      // expect: The listbox opens with aria-expanded="true" and aria-activedescendant="fruit-banana" (the selected option).
      await expect(listbox).toBeVisible();
      await expect(combo).toHaveAttribute('aria-expanded', 'true');
      await expect(combo).toHaveAttribute('aria-activedescendant', 'fruit-banana');

      // expect: The selection is unchanged: combobox text "Banana", #result "Selected: banana", Banana is the only option with aria-selected="true".
      await expect(combo).toHaveText('Banana');
      await expect(result).toHaveText('Selected: banana');
      await expectSelected('fruit-banana');
    });

    await test.step('Press ArrowDown (active Mango) and then Enter.', async () => {
      await page.keyboard.press('ArrowDown');

      // expect: aria-activedescendant="fruit-mango" before Enter.
      await expect(combo).toHaveAttribute('aria-activedescendant', 'fruit-mango');

      await page.keyboard.press('Enter');

      // expect: The combobox text becomes "Mango" and it has data-value="mango".
      await expect(combo).toHaveText('Mango');
      await expect(combo).toHaveAttribute('data-value', 'mango');

      // expect: #result text is exactly "Selected: mango".
      await expect(result).toHaveText('Selected: mango');

      // expect: Mango is the only option with aria-selected="true" and Banana has aria-selected="false".
      await expectSelected('fruit-mango');
      await expect(page.locator('#fruit-banana')).toHaveAttribute('aria-selected', 'false');

      // expect: The listbox is hidden, aria-expanded="false", no aria-activedescendant, and focus is on the combobox #fruit-combo.
      await expectClosed();
      await expect(page.locator('#fruit-combo')).toBeFocused();
    });
  });
});
