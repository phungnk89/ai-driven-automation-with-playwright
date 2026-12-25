// spec: specs/readonly.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Read-only Inputs', () => {
  test('Tab order and label associations of the form controls', async ({ page }) => {
    let label: import('@playwright/test').Locator;

    await test.step('Navigate to https://the-internet.herokuapp.com/readonly and press Tab repeatedly from the top of the page.', async () => {
      await page.goto('/readonly');

      // expect: First Tab focuses the 'Skip to content' link.
      await page.keyboard.press('Tab');
      await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();

      // expect: Second Tab focuses the home link with aria-label 'The Internet: home'.
      await page.keyboard.press('Tab');
      await expect(page.getByRole('link', { name: 'The Internet: home' })).toBeFocused();

      // expect: Third Tab focuses #checkbox.
      await page.keyboard.press('Tab');
      await expect(page.locator('#checkbox')).toBeFocused();

      // expect: Fourth Tab focuses #textfield.
      await page.keyboard.press('Tab');
      await expect(page.locator('#textfield')).toBeFocused();

      // expect: Fifth Tab focuses #always-readonly.
      await page.keyboard.press('Tab');
      await expect(page.locator('#always-readonly')).toBeFocused();

      // expect: #disabled never receives focus; subsequent Tab reaches footer links 'Elemental Selenium' and 'Sauce Labs'.
      await page.keyboard.press('Tab');
      expect(await page.evaluate(() => document.activeElement?.id)).not.toBe('disabled');
      await expect(page.getByRole('link', { name: 'Elemental Selenium' })).toBeFocused();

      await page.keyboard.press('Tab');
      expect(await page.evaluate(() => document.activeElement?.id)).not.toBe('disabled');
      await expect(page.getByRole('link', { name: 'Sauce Labs' })).toBeFocused();
    });

    await test.step('Click the label \'Text field is read-only\' (label[for="checkbox"]).', async () => {
      label = page.locator('label[for="checkbox"]');
      await label.click();

      // expect: #checkbox becomes checked and #textfield becomes read-only with value 'You cannot change me'.
      await expect(page.locator('#checkbox')).toBeChecked();
      await expect(page.locator('#textfield')).toHaveAttribute('readonly', '');
      await expect(page.locator('#textfield')).toHaveValue('You cannot change me');
    });

    await test.step('Click the same label again.', async () => {
      await label.click();

      // expect: #checkbox becomes unchecked and #textfield becomes editable with value 'I am editable'.
      await expect(page.locator('#checkbox')).not.toBeChecked();
      await expect(page.locator('#textfield')).toBeEditable();
      await expect(page.locator('#textfield')).toHaveValue('I am editable');
    });

    await test.step("Verify getByLabel('Text field is read-only') resolves to #checkbox and getByLabel('Always read-only') resolves to #al...", async () => {
      // expect: Both label associations are present and unique.
      await expect(page.getByLabel('Text field is read-only')).toHaveCount(1);
      await expect(page.getByLabel('Text field is read-only')).toHaveAttribute('id', 'checkbox');
      await expect(page.getByLabel('Always read-only')).toHaveCount(1);
      await expect(page.getByLabel('Always read-only')).toHaveAttribute('id', 'always-readonly');
    });
  });
});
