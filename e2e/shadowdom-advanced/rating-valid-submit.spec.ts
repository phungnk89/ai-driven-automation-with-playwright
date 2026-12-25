// spec: specs/shadowdom-advanced.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import type { StarRatingElement } from '../../utils/shadowdom';

const FILLED = '★';
const HOLLOW = '☆';

test.describe('Form-associated star rating', () => {
  test('Valid submit reports name and rating, including an empty name', async ({ page }) => {
    await test.step("Navigate to /shadowdom_advanced, type 'Ada' into the Name field, click '3 stars' and click Submit.", async () => {
      await page.goto('/shadowdom_advanced');
      await page.locator('#name').fill('Ada');
      await page.getByRole('button', { name: '3 stars' }).click();
      await page.locator('#rating-form button[type="submit"]').click();

      // expect: #form-result text becomes 'Submitted name: Ada, rating: 3'.
      await expect(page.locator('#form-result')).toHaveText('Submitted name: Ada, rating: 3');

      // expect: The URL stays /shadowdom_advanced and no navigation occurs.
      await expect(page).toHaveURL('/shadowdom_advanced');

      // expect: The name input still contains 'Ada' and the rating is still '3'.
      await expect(page.locator('#name')).toHaveValue('Ada');
      expect(await page.locator('#rating').evaluate((el: StarRatingElement) => el.value)).toBe('3');
    });

    await test.step("Clear the Name field, click '2 stars' and click Submit again.", async () => {
      await page.locator('#name').fill('');
      await page.getByRole('button', { name: '2 stars' }).click();
      await page.locator('#rating-form button[type="submit"]').click();

      // expect: #form-result text becomes 'Submitted name: , rating: 2' (an empty name is accepted).
      await expect(page.locator('#form-result')).toHaveText('Submitted name: , rating: 2');

      // expect: The rating value is '2' and two stars are filled.
      const state = await page.locator('#rating').evaluate((el: StarRatingElement) => ({
        value: el.value,
        valid: el.internals.checkValidity(),
        message: el.internals.validationMessage,
        glyphs: Array.from(el.shadowRoot.querySelectorAll('button')).map(
          (button) => button.textContent?.trim() ?? '',
        ),
      }));
      expect(state.value).toBe('2');
      expect(state.glyphs).toEqual([FILLED, FILLED, HOLLOW, HOLLOW, HOLLOW]);

      // expect: No validation error is shown.
      expect(state.valid).toBe(true);
      expect(state.message).toBe('');
      await expect(page.locator('#form-result')).not.toContainText('Error');
    });
  });
});
