// spec: specs/multiple-dropdown.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Initial state', () => {
  test('Fresh page shows four unselected options and no form', async ({ page }) => {
    let select: import('@playwright/test').Locator;

    await test.step('Navigate to https://the-internet.herokuapp.com/multiple_dropdown.', async () => {
      await page.goto('/multiple_dropdown');

      // expect: Page title is 'The Internet'.
      await expect(page).toHaveTitle('The Internet');

      // expect: Heading level 3 'Multiple Select Dropdown List' is visible.
      await expect(
        page.getByRole('heading', { name: 'Multiple Select Dropdown List', level: 3 }),
      ).toBeVisible();

      // expect: Paragraph text 'Hold Ctrl (Cmd on a Mac) or Shift to select more than one option.' is visible.
      await expect(
        page.getByText('Hold Ctrl (Cmd on a Mac) or Shift to select more than one option.'),
      ).toBeVisible();
    });

    await test.step('Inspect `#multiple-dropdown`.', async () => {
      select = page.locator('#multiple-dropdown');

      // expect: It is a visible, enabled `<select>` with the `multiple` attribute.
      await expect(select).toBeVisible();
      await expect(select).toBeEnabled();
      await expect(select).toHaveAttribute('multiple', '');
      expect(await select.evaluate((el) => el.tagName)).toBe('SELECT');

      // expect: It has 4 options in order: 'Option 1' (value '1'), 'Option 2' (value '2'), 'Option 3' (value '3'), 'Option 4' (value '4').
      const options = select.locator('option');
      await expect(options).toHaveCount(4);
      expect(
        await options.evaluateAll((els) =>
          els.map((el) => ({
            text: el.textContent?.trim(),
            value: (el as HTMLOptionElement).value,
          })),
        ),
      ).toEqual([
        { text: 'Option 1', value: '1' },
        { text: 'Option 2', value: '2' },
        { text: 'Option 3', value: '3' },
        { text: 'Option 4', value: '4' },
      ]);

      // expect: None of the options are selected; `selectedIndex` is -1, `value` is '', `selectedOptions.length` is 0.
      expect(
        await select.evaluate((el) =>
          [...(el as HTMLSelectElement).selectedOptions].map((o) => o.value),
        ),
      ).toEqual([]);
      expect(await select.evaluate((el) => (el as HTMLSelectElement).selectedIndex)).toBe(-1);
      expect(await select.evaluate((el) => (el as HTMLSelectElement).value)).toBe('');
      expect(await select.evaluate((el) => (el as HTMLSelectElement).selectedOptions.length)).toBe(
        0,
      );
      expect(
        await options.evaluateAll((els) => els.map((el) => (el as HTMLOptionElement).selected)),
      ).toEqual([false, false, false, false]);

      // expect: No option has the `selected` attribute.
      expect(
        await options.evaluateAll((els) => els.map((el) => el.hasAttribute('selected'))),
      ).toEqual([false, false, false, false]);
    });

    await test.step('Check for form and submission controls.', async () => {
      // expect: `document.forms.length` is 0 and `#multiple-dropdown` has no `name` attribute.
      expect(await page.evaluate(() => document.forms.length)).toBe(0);
      expect(await select.evaluate((el) => el.getAttribute('name'))).toBeNull();

      // expect: There is no submit button and no result or table element on the page.
      await expect(page.locator('button, input[type="submit"], table')).toHaveCount(0);
    });
  });
});
