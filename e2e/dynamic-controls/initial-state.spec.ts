// spec: specs/dynamic-controls.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Dynamic controls behavior', () => {
  test('Initial state of both asynchronous forms', async ({ page }) => {
    await test.step('Navigate to https://the-internet.herokuapp.com/dynamic_controls.', async () => {
      await page.goto('/dynamic_controls');

      // expect: Page title is 'The Internet'.
      await expect(page).toHaveTitle('The Internet');

      // expect: Heading level 4 'Dynamic Controls' is visible with the intro paragraph about elements changed asynchronously.
      await expect(page.getByRole('heading', { name: 'Dynamic Controls', level: 4 })).toBeVisible();
      await expect(
        page.getByText(
          'This example demonstrates when elements (e.g., checkbox, input field, etc.) are changed asynchronously.',
        ),
      ).toBeVisible();

      // expect: Subheaders 'Remove/add' and 'Enable/disable' are visible.
      await expect(page.getByRole('heading', { name: 'Remove/add', level: 4 })).toBeVisible();
      await expect(page.getByRole('heading', { name: 'Enable/disable', level: 4 })).toBeVisible();

      // expect: Header home link and footer links 'Elemental Selenium' and 'Sauce Labs' are visible.
      // The home link on this page is an empty zero-size overlay anchor, so assert it is present with the expected target.
      await expect(page.getByRole('link', { name: 'The Internet: home' })).toHaveAttribute(
        'href',
        '/',
      );
      await expect(page.getByRole('link', { name: 'The Internet: home' })).toHaveAttribute(
        'aria-label',
        'The Internet: home',
      );
      await expect(page.getByRole('link', { name: 'Elemental Selenium' })).toBeVisible();
      await expect(page.getByRole('link', { name: 'Sauce Labs' })).toBeVisible();
    });

    await test.step('Inspect #checkbox-example.', async () => {
      const checkboxExample = page.locator('#checkbox-example');

      // expect: Exactly one checkbox input is present and unchecked.
      const checkbox = checkboxExample.locator('input[type="checkbox"]');
      await expect(checkbox).toHaveCount(1);
      await expect(checkbox).not.toBeChecked();

      // expect: Text 'A checkbox' is visible next to the checkbox.
      await expect(checkboxExample.getByText('A checkbox')).toBeVisible();

      // expect: Button reads 'Remove' and is enabled.
      const removeButton = checkboxExample.getByRole('button', { name: 'Remove' });
      await expect(removeButton).toBeVisible();
      await expect(removeButton).toBeEnabled();

      // expect: No #message and no visible #loading element are present.
      await expect(checkboxExample.locator('#message')).toHaveCount(0);
      await expect(checkboxExample.locator('#loading')).toBeHidden();
    });

    await test.step('Inspect #input-example.', async () => {
      const inputExample = page.locator('#input-example');

      // expect: The text input is present, empty, and disabled.
      const textInput = inputExample.locator('input[type="text"]');
      await expect(textInput).toBeVisible();
      await expect(textInput).toHaveValue('');
      await expect(textInput).toBeDisabled();

      // expect: Button reads 'Enable' and is enabled.
      const enableButton = inputExample.getByRole('button', { name: 'Enable' });
      await expect(enableButton).toBeVisible();
      await expect(enableButton).toBeEnabled();

      // expect: No #message and no visible #loading element are present.
      await expect(inputExample.locator('#message')).toHaveCount(0);
      await expect(inputExample.locator('#loading')).toBeHidden();
    });
  });
});
