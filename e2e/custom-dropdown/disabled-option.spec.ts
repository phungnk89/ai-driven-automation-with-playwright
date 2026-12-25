// spec: specs/custom-dropdown.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Custom Dropdown', () => {
  test('Disabled "Cherry (out of stock)" option cannot be selected', async ({ page }) => {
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

    const expectNoSelection = async () => {
      for (const id of optionIds) {
        await expect(page.locator(`#${id}`)).toHaveAttribute('aria-selected', 'false');
      }
    };

    let cherry: import('@playwright/test').Locator;

    await test.step("Navigate to /custom_dropdown, click the combobox, and inspect getByRole('option', { name: 'Cherry (out of stock)' }).", async () => {
      await page.goto('/custom_dropdown');
      await combo.click();
      cherry = page.getByRole('option', { name: 'Cherry (out of stock)' });
      const apple = page.getByRole('option', { name: 'Apple' });

      // expect: The option is visible, has aria-disabled="true", and has no disabled attribute.
      await expect(cherry).toBeVisible();
      await expect(cherry).toHaveAttribute('aria-disabled', 'true');
      expect(await cherry.getAttribute('disabled')).toBeNull();

      // expect: expect(cherry).toBeDisabled() passes and cherry.isEnabled() is false.
      await expect(cherry).toBeDisabled();
      await expect(cherry).toBeDisabled();
      await expect(cherry).toBeDisabled();

      // expect: getByRole('option', { name: 'Apple' }) has isDisabled() false and isEnabled() true.
      await expect(apple).toBeEnabled();
      await expect(apple).toBeEnabled();
    });

    await test.step('Force-click Cherry with cherry.click({ force: true }) (a plain click() cannot complete because Playwright considers t...', async () => {
      // eslint-disable-next-line playwright/no-force-option -- spec explicitly tests forced interaction with a disabled element
      await cherry.click({ force: true });

      // expect: No selection is made: combobox text stays "Choose a fruit", it has no data-value attribute, and aria-activedescendant remains fruit-apple.
      await expect(combo).toHaveText('Choose a fruit');
      expect(await combo.getAttribute('data-value')).toBeNull();
      await expect(combo).toHaveAttribute('aria-activedescendant', 'fruit-apple');

      // expect: #result stays "Selected: nothing" and all five options have aria-selected="false".
      await expect(result).toHaveText('Selected: nothing');
      await expectNoSelection();

      // expect: The listbox stays open: aria-expanded="true" and #fruit-listbox is visible.
      await expect(combo).toHaveAttribute('aria-expanded', 'true');
      await expect(listbox).toBeVisible();
    });

    await test.step('Click the heading "Custom Dropdown" (outside #fruit-select).', async () => {
      await page.getByRole('heading', { level: 3, name: 'Custom Dropdown' }).click();

      // expect: The listbox closes (aria-expanded="false", #fruit-listbox hidden).
      await expect(combo).toHaveAttribute('aria-expanded', 'false');
      await expect(listbox).toBeHidden();
      expect(await listbox.evaluate((el) => el.hasAttribute('hidden'))).toBe(true);

      // expect: The combobox text is still "Choose a fruit" and #result is still "Selected: nothing".
      await expect(combo).toHaveText('Choose a fruit');
      await expect(result).toHaveText('Selected: nothing');
    });

    await test.step('Reopen the combobox and press ArrowDown twenty times.', async () => {
      await combo.click();
      await expect(combo).toHaveAttribute('aria-expanded', 'true');
      const recorded: string[] = [];
      const initialActive = await combo.getAttribute('aria-activedescendant');
      if (initialActive !== null) {
        recorded.push(initialActive);
      }
      for (let i = 0; i < 20; i++) {
        await page.keyboard.press('ArrowDown');
        const active = await combo.getAttribute('aria-activedescendant');
        expect(active).not.toBeNull();
        recorded.push(active ?? '');
      }

      // expect: aria-activedescendant only ever takes the values fruit-apple, fruit-banana, fruit-mango and fruit-orange; it is never fruit-cherry.
      for (const active of recorded) {
        expect(['fruit-apple', 'fruit-banana', 'fruit-mango', 'fruit-orange']).toContain(active);
        expect(active).not.toBe('fruit-cherry');
      }
      expect(recorded).not.toContain('fruit-cherry');

      // expect: #result remains "Selected: nothing" and no option has aria-selected="true".
      await expect(result).toHaveText('Selected: nothing');
      await expectNoSelection();
    });

    await test.step("Press Escape, open the listbox with the mouse, click getByRole('option', { name: 'Banana' }), reopen the combobox, an...", async () => {
      await page.keyboard.press('Escape');
      await expect(combo).toHaveAttribute('aria-expanded', 'false');

      await combo.click();
      await page.getByRole('option', { name: 'Banana' }).click();
      await combo.click();

      // expect: Before ArrowUp, the combobox text is "Banana", data-value="banana", #result "Selected: banana" and aria-activedescendant="fruit-banana".
      await expect(combo).toHaveText('Banana');
      await expect(combo).toHaveAttribute('data-value', 'banana');
      await expect(result).toHaveText('Selected: banana');
      await expect(combo).toHaveAttribute('aria-activedescendant', 'fruit-banana');

      await page.keyboard.press('ArrowUp');

      // expect: After ArrowUp, aria-activedescendant="fruit-apple" (Cherry is skipped in reverse) and #result remains "Selected: banana".
      await expect(combo).toHaveAttribute('aria-activedescendant', 'fruit-apple');
      await expect(result).toHaveText('Selected: banana');
    });
  });
});
