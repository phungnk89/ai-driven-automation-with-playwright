// spec: specs/custom-dropdown.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Custom Dropdown', () => {
  test('Open and close the dropdown with the keyboard', async ({ page }) => {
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

    const expectClosed = async () => {
      await expect(page.getByRole('listbox')).toHaveCount(0);
      await expect(listbox).toBeHidden();
      expect(await listbox.evaluate((el) => el.hasAttribute('hidden'))).toBe(true);
      await expect(combo).toHaveAttribute('aria-expanded', 'false');
      expect(await combo.getAttribute('aria-activedescendant')).toBeNull();
      await expectCurrent(null);
    };

    await test.step("Navigate to /custom_dropdown, focus getByRole('combobox', { name: 'Fruit' }), and press ArrowDown.", async () => {
      await page.goto('/custom_dropdown');
      await combo.focus();
      await page.keyboard.press('ArrowDown');

      // expect: The listbox becomes visible and the combobox has aria-expanded="true".
      await expect(page.getByRole('listbox', { name: 'Fruit' })).toBeVisible();
      await expect(listbox).toBeVisible();
      await expect(combo).toHaveAttribute('aria-expanded', 'true');

      // expect: The combobox has aria-activedescendant="fruit-apple" and Apple has class current.
      await expect(combo).toHaveAttribute('aria-activedescendant', 'fruit-apple');
      await expectCurrent('fruit-apple');

      // expect: #result is still "Selected: nothing".
      await expect(result).toHaveText('Selected: nothing');
    });

    await test.step('Press Escape.', async () => {
      await page.keyboard.press('Escape');

      // expect: The listbox is hidden and the combobox has aria-expanded="false".
      await expectClosed();

      // expect: The combobox has no aria-activedescendant attribute and no option has class current.
      expect(await combo.getAttribute('aria-activedescendant')).toBeNull();
      await expectCurrent(null);

      // expect: The combobox text is "Choose a fruit" and #result is "Selected: nothing".
      await expect(combo).toHaveText('Choose a fruit');
      await expect(result).toHaveText('Selected: nothing');
    });

    await test.step('With the combobox focused, press Space, then press Escape.', async () => {
      await combo.focus();
      await page.keyboard.press('Space');

      // expect: Space opens the listbox: visible, aria-expanded="true", aria-activedescendant="fruit-apple", Apple has class current.
      await expect(listbox).toBeVisible();
      await expect(combo).toHaveAttribute('aria-expanded', 'true');
      await expect(combo).toHaveAttribute('aria-activedescendant', 'fruit-apple');
      await expectCurrent('fruit-apple');

      await page.keyboard.press('Escape');

      // expect: After Escape the listbox is hidden, aria-expanded="false", and there is no aria-activedescendant and no current class.
      await expectClosed();
    });

    await test.step('With the combobox focused, press Enter, then press Escape.', async () => {
      await combo.focus();
      await page.keyboard.press('Enter');

      // expect: Enter opens the listbox (aria-expanded="true", aria-activedescendant="fruit-apple", Apple current).
      await expect(listbox).toBeVisible();
      await expect(combo).toHaveAttribute('aria-expanded', 'true');
      await expect(combo).toHaveAttribute('aria-activedescendant', 'fruit-apple');
      await expectCurrent('fruit-apple');

      // expect: Enter does not change the selection: combobox text "Choose a fruit", #result "Selected: nothing", no option aria-selected="true".
      await expect(combo).toHaveText('Choose a fruit');
      await expect(result).toHaveText('Selected: nothing');
      await expectNoSelection();

      await page.keyboard.press('Escape');

      // expect: After Escape the listbox is hidden, aria-expanded="false", and there is no aria-activedescendant and no current class.
      await expectClosed();
    });

    await test.step('With the combobox focused, press ArrowUp, then press Escape.', async () => {
      await combo.focus();
      await page.keyboard.press('ArrowUp');

      // expect: ArrowUp opens the listbox with aria-expanded="true" and aria-activedescendant="fruit-apple" (the first option, not Orange).
      await expect(listbox).toBeVisible();
      await expect(combo).toHaveAttribute('aria-expanded', 'true');
      await expect(combo).toHaveAttribute('aria-activedescendant', 'fruit-apple');

      await page.keyboard.press('Escape');

      // expect: After Escape the listbox is hidden, aria-expanded="false", and there is no aria-activedescendant and no current class.
      await expectClosed();
    });

    await test.step('With the listbox closed and the combobox focused, press Escape.', async () => {
      await combo.focus();
      await page.keyboard.press('Escape');

      // expect: Nothing changes: listbox hidden, aria-expanded="false", combobox text "Choose a fruit", #result "Selected: nothing", no aria-activedescendant.
      await expectClosed();
      await expect(combo).toHaveText('Choose a fruit');
      await expect(result).toHaveText('Selected: nothing');
      expect(await combo.getAttribute('aria-activedescendant')).toBeNull();
    });
  });
});
