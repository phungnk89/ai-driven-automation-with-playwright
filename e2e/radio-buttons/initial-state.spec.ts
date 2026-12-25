// spec: specs/radio-buttons.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Initial state and pointer selection', () => {
  test('Initial state, groups, labels and disabled option', async ({ page }) => {
    let form: import('@playwright/test').Locator;

    await test.step('Navigate to https://the-internet.herokuapp.com/radio_buttons.', async () => {
      const response = await page.goto('/radio_buttons');

      // expect: The response status is 200 and document title is "The Internet".
      expect(response?.status()).toBe(200);
      await expect(page).toHaveTitle('The Internet');

      // expect: Heading level 3 "Radio Buttons" is visible.
      await expect(page.getByRole('heading', { name: 'Radio Buttons', level: 3 })).toBeVisible();
    });

    await test.step('Inspect the form and fieldsets.', async () => {
      form = page.locator('form#radio-buttons');

      // expect: Form #radio-buttons exists and has no action or method attributes.
      await expect(form).toHaveCount(1);
      expect(await form.evaluate((el) => el.hasAttribute('action'))).toBe(false);
      expect(await form.evaluate((el) => el.hasAttribute('method'))).toBe(false);

      // expect: The form has no submit or reset buttons.
      await expect(form.locator('button, input[type="submit"], input[type="reset"]')).toHaveCount(
        0,
      );

      // expect: Legends are exactly "Favorite color" and "Favorite sport".
      await expect(page.locator('legend')).toHaveText(['Favorite color', 'Favorite sport']);
    });

    await test.step('Inspect the color group.', async () => {
      const colorInputs = form.locator('input[type="radio"][name="color"]');

      // expect: There are 3 inputs named color with ids/values red/red, blue/blue, green/green; all are enabled.
      await expect(colorInputs).toHaveCount(3);
      expect(
        await colorInputs.evaluateAll((els) =>
          els.map((el) => ({
            id: el.id,
            value: (el as HTMLInputElement).value,
            disabled: (el as HTMLInputElement).disabled,
          })),
        ),
      ).toEqual([
        { id: 'red', value: 'red', disabled: false },
        { id: 'blue', value: 'blue', disabled: false },
        { id: 'green', value: 'green', disabled: false },
      ]);

      // expect: Labels are label[for=red] "Red", label[for=blue] "Blue", label[for=green] "Green".
      await expect(page.locator('label[for="red"]')).toHaveText('Red');
      await expect(page.locator('label[for="blue"]')).toHaveText('Blue');
      await expect(page.locator('label[for="green"]')).toHaveText('Green');

      // expect: Only #blue is checked, and only #blue has a checked attribute.
      await expect(page.locator('#blue')).toBeChecked();
      await expect(page.locator('#red')).not.toBeChecked();
      await expect(page.locator('#green')).not.toBeChecked();
      expect(await page.locator('#blue').evaluate((el) => el.hasAttribute('checked'))).toBe(true);
      expect(await page.locator('#red').evaluate((el) => el.hasAttribute('checked'))).toBe(false);
      expect(await page.locator('#green').evaluate((el) => el.hasAttribute('checked'))).toBe(false);

      // expect: getByLabel('Red'), getByLabel('Blue'), and getByLabel('Green') each match 1 element; getByRole('radio', { name: 'Red' }) matches 1.
      await expect(page.getByLabel('Red')).toHaveCount(1);
      await expect(page.getByLabel('Blue')).toHaveCount(1);
      await expect(page.getByLabel('Green')).toHaveCount(1);
      await expect(page.getByRole('radio', { name: 'Red' })).toHaveCount(1);
    });

    await test.step('Inspect the sport group.', async () => {
      const sportInputs = form.locator('input[type="radio"][name="sport"]');

      // expect: There are 3 inputs named sport with values football, tennis, hockey; none has an id.
      await expect(sportInputs).toHaveCount(3);
      expect(
        await sportInputs.evaluateAll((els) =>
          els.map((el) => ({
            id: el.id,
            value: (el as HTMLInputElement).value,
          })),
        ),
      ).toEqual([
        { id: '', value: 'football' },
        { id: '', value: 'tennis' },
        { id: '', value: 'hockey' },
      ]);

      // expect: All three are unchecked; football and tennis are enabled; hockey is disabled.
      await expect(sportInputs.nth(0)).not.toBeChecked();
      await expect(sportInputs.nth(1)).not.toBeChecked();
      await expect(sportInputs.nth(2)).not.toBeChecked();
      await expect(sportInputs.nth(0)).toBeEnabled();
      await expect(sportInputs.nth(1)).toBeEnabled();
      await expect(sportInputs.nth(2)).toBeDisabled();

      // expect: None of the sport inputs has an associated label (labels.length === 0), and getByLabel('Football') and getByRole('radio', { name: 'Football' }) each match 0 elements.
      expect(
        await sportInputs.evaluateAll((els) =>
          els.map((el) => (el as HTMLInputElement).labels?.length ?? 0),
        ),
      ).toEqual([0, 0, 0]);
      await expect(page.getByLabel('Football')).toHaveCount(0);
      await expect(page.getByRole('radio', { name: 'Football' })).toHaveCount(0);

      // expect: getByRole('radio') matches 6 radios total.
      await expect(page.getByRole('radio')).toHaveCount(6);
    });

    await test.step('Read the result text.', async () => {
      // expect: #result text is exactly Color: blue, Sport: none.
      await expect(page.locator('#result')).toHaveText('Color: blue, Sport: none');
    });
  });
});
