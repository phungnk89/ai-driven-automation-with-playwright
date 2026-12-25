// spec: specs/horizontal-slider.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Slider state and keyboard control', () => {
  test('Initial page state', async ({ page }) => {
    await test.step('Navigate to https://the-internet.herokuapp.com/horizontal_slider.', async () => {
      await page.goto('/horizontal_slider');

      // expect: Page title is 'The Internet' and URL ends with /horizontal_slider.
      await expect(page).toHaveTitle('The Internet');
      await expect(page).toHaveURL(/\/horizontal_slider$/);

      // expect: Heading level 3 'Horizontal Slider' is visible.
      await expect(
        page.getByRole('heading', { level: 3, name: 'Horizontal Slider' }),
      ).toBeVisible();

      // expect: Heading level 4 'Set the focus on the slider (by clicking on it) and use the arrow keys to move it right and left. Or click and drag the slider with your mouse. It will indicate the value of the slider to the right.' is visible.
      await expect(
        page.getByRole('heading', {
          level: 4,
          name: 'Set the focus on the slider (by clicking on it) and use the arrow keys to move it right and left. Or click and drag the slider with your mouse. It will indicate the value of the slider to the right.',
        }),
      ).toBeVisible();
    });

    await test.step('Inspect the range input inside .sliderContainer.', async () => {
      const input = page.locator('.sliderContainer input[type=range]');
      // expect: Exactly one input[type=range] exists and is visible, enabled and has tabIndex 0.
      await expect(input).toHaveCount(1);
      await expect(input).toBeVisible();
      await expect(input).toBeEnabled();
      await expect(input).toHaveJSProperty('tabIndex', 0);

      // expect: The input has min '0.0', max '5.0', step '0.5' and value '0'.
      await expect(input).toHaveAttribute('min', '0.0');
      await expect(input).toHaveAttribute('max', '5.0');
      await expect(input).toHaveAttribute('step', '0.5');
      await expect(input).toHaveValue('0');

      // expect: The input has no id, no name, no class and no aria-label attribute.
      const attrs = await input.evaluate((el) => ({
        id: el.getAttribute('id'),
        name: el.getAttribute('name'),
        className: el.getAttribute('class'),
        ariaLabel: el.getAttribute('aria-label'),
      }));
      expect(attrs).toEqual({ id: null, name: null, className: null, ariaLabel: null });

      // expect: span#range has text and innerHTML '0'.
      const readout = page.locator('span#range');
      await expect(readout).toHaveText('0');
      await expect(readout).toHaveJSProperty('innerHTML', '0');

      // expect: #flash-messages is empty and the Skip to content, home, 'Elemental Selenium' and 'Sauce Labs' links are present.
      await expect(page.locator('#flash-messages')).toHaveText('');
      await expect(page.getByRole('link', { name: 'Skip to content' })).toBeAttached();
      await expect(page.locator('a[aria-label="The Internet: home"]')).toBeAttached();
      await expect(page.getByRole('link', { name: 'Elemental Selenium' })).toBeVisible();
      await expect(page.getByRole('link', { name: 'Sauce Labs' })).toBeVisible();
    });
  });
});
