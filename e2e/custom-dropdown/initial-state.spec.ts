// spec: specs/custom-dropdown.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Custom Dropdown', () => {
  test('Initial state of the custom dropdown', async ({ page }) => {
    await test.step('Navigate to https://the-internet.herokuapp.com/custom_dropdown.', async () => {
      await page.goto('/custom_dropdown');

      // expect: Page title is "The Internet".
      await expect(page).toHaveTitle('The Internet');

      // expect: Heading level 3 "Custom Dropdown" is visible.
      await expect(page.getByRole('heading', { level: 3, name: 'Custom Dropdown' })).toBeVisible();

      // expect: The description paragraph mentioning "divs with ARIA roles" is visible.
      await expect(page.locator('#content p', { hasText: 'divs with ARIA roles' })).toBeVisible();

      // expect: The label div #fruit-label with text "Fruit" is visible.
      await expect(page.locator('#fruit-label')).toBeVisible();
      await expect(page.locator('#fruit-label')).toHaveText('Fruit');
    });

    await test.step("Inspect the combobox by role and name: getByRole('combobox', { name: 'Fruit' }).", async () => {
      const combo = page.getByRole('combobox', { name: 'Fruit' });

      // expect: Exactly one combobox matches and it is visible and enabled.
      await expect(combo).toHaveCount(1);
      await expect(combo).toBeVisible();
      await expect(combo).toBeEnabled();

      // expect: Its text is "Choose a fruit".
      await expect(combo).toHaveText('Choose a fruit');

      // expect: It has role="combobox", tabindex="0", aria-labelledby="fruit-label", aria-haspopup="listbox", aria-controls="fruit-listbox" and aria-expanded="false".
      await expect(combo).toHaveAttribute('role', 'combobox');
      await expect(combo).toHaveAttribute('tabindex', '0');
      await expect(combo).toHaveAttribute('aria-labelledby', 'fruit-label');
      await expect(combo).toHaveAttribute('aria-haspopup', 'listbox');
      await expect(combo).toHaveAttribute('aria-controls', 'fruit-listbox');
      await expect(combo).toHaveAttribute('aria-expanded', 'false');

      // expect: It has no aria-activedescendant attribute and no data-value attribute.
      expect(await combo.getAttribute('aria-activedescendant')).toBeNull();
      expect(await combo.getAttribute('data-value')).toBeNull();
    });

    await test.step('Inspect the closed listbox state.', async () => {
      const listbox = page.locator('#fruit-listbox');

      // expect: #fruit-listbox is attached in the DOM with the hidden attribute and is not visible.
      await expect(listbox).toBeAttached();
      expect(await listbox.evaluate((el) => el.hasAttribute('hidden'))).toBe(true);
      await expect(listbox).toBeHidden();

      // expect: getByRole('listbox') count is 0 and getByRole('option') count is 0.
      await expect(page.getByRole('listbox')).toHaveCount(0);
      await expect(page.getByRole('option')).toHaveCount(0);

      // expect: getByRole('option', { includeHidden: true }) count is 5 with names in DOM order: "Apple", "Banana", "Cherry (out of stock)", "Mango", "Orange".
      const allOptions = page.getByRole('option', { includeHidden: true });
      await expect(allOptions).toHaveCount(5);
      await expect(allOptions).toHaveText([
        'Apple',
        'Banana',
        'Cherry (out of stock)',
        'Mango',
        'Orange',
      ]);

      // expect: All five options have aria-selected="false" and no tabindex.
      for (let i = 0; i < 5; i++) {
        const option = allOptions.nth(i);
        await expect(option).toHaveAttribute('aria-selected', 'false');
        expect(await option.getAttribute('tabindex')).toBeNull();
      }

      // expect: "Cherry (out of stock)" has aria-disabled="true" and no disabled attribute.
      const cherry = page.locator('#fruit-cherry');
      await expect(cherry).toHaveText('Cherry (out of stock)');
      await expect(cherry).toHaveAttribute('aria-disabled', 'true');
      expect(await cherry.getAttribute('disabled')).toBeNull();

      // expect: #result text is exactly "Selected: nothing".
      await expect(page.locator('#result')).toHaveText('Selected: nothing');
    });
  });
});
