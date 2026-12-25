// spec: specs/inputs.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Initial state and accepted numeric formats', () => {
  test('Initial page state and input attributes', async ({ page }) => {
    await test.step('Navigate to https://the-internet.herokuapp.com/inputs (baseURL + /inputs).', async () => {
      await page.goto('/inputs');

      // expect: Page title is 'The Internet'.
      await expect(page).toHaveTitle('The Internet');

      // expect: Heading level 3 'Inputs' is visible.
      await expect(page.getByRole('heading', { level: 3, name: 'Inputs' })).toBeVisible();

      // expect: Paragraph text 'Number' is visible.
      await expect(page.locator('.example p')).toBeVisible();
      await expect(page.locator('.example p')).toHaveText('Number');

      // expect: Header/footer links 'Skip to content', home link, 'Elemental Selenium' and 'Sauce Labs' are present.
      await expect(page.getByRole('link', { name: 'Skip to content' })).toBeVisible();
      await expect(page.locator('#content')).toBeAttached();
      const homeLink = page.getByRole('link', { name: 'The Internet: home' });
      await expect(homeLink).toBeVisible();
      await expect(homeLink).toHaveAttribute('href', '/');
      await expect(page.getByRole('link', { name: 'Elemental Selenium' })).toBeAttached();
      await expect(page.getByRole('link', { name: 'Sauce Labs' })).toBeAttached();
    });

    await test.step('Inspect the single input.', async () => {
      const input = page.locator('input[type="number"]');
      const spinbutton = page.getByRole('spinbutton');

      // expect: Exactly one `input[type="number"]` / `getByRole('spinbutton')` exists and is visible and enabled.
      await expect(input).toHaveCount(1);
      await expect(input).toBeVisible();
      await expect(input).toBeEnabled();
      await expect(spinbutton).toHaveCount(1);
      await expect(spinbutton).toBeVisible();
      await expect(spinbutton).toBeEnabled();

      // expect: Its value is '' and `valueAsNumber` is NaN.
      await expect(input).toHaveValue('');
      expect(await input.evaluate((el: HTMLInputElement) => Number.isNaN(el.valueAsNumber))).toBe(
        true,
      );

      // expect: `id`, `name`, `placeholder`, `aria-label`, `min`, `max` and `step` attributes are absent/empty; it is not required, disabled or readonly.
      const attributes = await input.evaluate((el: HTMLInputElement) => ({
        id: el.getAttribute('id'),
        name: el.getAttribute('name'),
        placeholder: el.getAttribute('placeholder'),
        ariaLabel: el.getAttribute('aria-label'),
        min: el.getAttribute('min'),
        max: el.getAttribute('max'),
        step: el.getAttribute('step'),
        required: el.required,
        disabled: el.disabled,
        readOnly: el.readOnly,
      }));
      expect(attributes).toEqual({
        id: null,
        name: null,
        placeholder: null,
        ariaLabel: null,
        min: null,
        max: null,
        step: null,
        required: false,
        disabled: false,
        readOnly: false,
      });

      // expect: `getByLabel('Number')` matches 0 elements (the paragraph is not a label).
      await expect(page.getByLabel('Number')).toHaveCount(0);

      // expect: There is no form element on the page.
      await expect(page.locator('form')).toHaveCount(0);

      // expect: `validity.valid` is true, `badInput` is false and the input does not match `:invalid` initially.
      const validity = await input.evaluate((el: HTMLInputElement) => ({
        valid: el.validity.valid,
        badInput: el.validity.badInput,
        matchesInvalid: el.matches(':invalid'),
      }));
      expect(validity.valid).toBe(true);
      expect(validity.badInput).toBe(false);
      expect(validity.matchesInvalid).toBe(false);
    });
  });
});
