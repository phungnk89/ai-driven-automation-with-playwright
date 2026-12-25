// spec: specs/shadowdom-advanced.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import type { StarRatingElement } from '../../utils/shadowdom';

const HOLLOW = '☆';

test.describe('Form-associated star rating', () => {
  test('Form reset clears rating and name', async ({ page }) => {
    await test.step("Navigate to /shadowdom_advanced, type 'Ada', select '4 stars', click Submit and then call form.reset().", async () => {
      await page.goto('/shadowdom_advanced');
      await page.locator('#name').fill('Ada');
      await page.getByRole('button', { name: '4 stars' }).click();
      await page.locator('#rating-form button[type="submit"]').click();

      // expect: Before reset, #form-result is 'Submitted name: Ada, rating: 4'.
      await expect(page.locator('#form-result')).toHaveText('Submitted name: Ada, rating: 4');
      await page.locator('#rating-form').evaluate((form: HTMLFormElement) => form.reset());

      // expect: After reset, the name input is empty.
      await expect(page.locator('#name')).toHaveValue('');

      // expect: After reset, the rating value is '' and internals.checkValidity() is false with message 'Pick a rating'.
      const resetState = await page.locator('#rating').evaluate((el: StarRatingElement) => ({
        value: el.value,
        valid: el.internals.checkValidity(),
        message: el.internals.validationMessage,
        glyphs: Array.from(el.shadowRoot.querySelectorAll('button')).map(
          (button) => button.textContent?.trim() ?? '',
        ),
      }));
      expect(resetState.value).toBe('');
      expect(resetState.valid).toBe(false);
      expect(resetState.message).toBe('Pick a rating');

      // expect: All five stars are hollow again.
      expect(resetState.glyphs).toEqual([HOLLOW, HOLLOW, HOLLOW, HOLLOW, HOLLOW]);

      // expect: #form-result keeps the previous 'Submitted name: Ada, rating: 4' text (reset does not clear it).
      await expect(page.locator('#form-result')).toHaveText('Submitted name: Ada, rating: 4');
    });

    await test.step('Click Submit after the reset.', async () => {
      await page.locator('#rating-form button[type="submit"]').click();

      // expect: #form-result becomes 'Error: Pick a rating'.
      await expect(page.locator('#form-result')).toHaveText('Error: Pick a rating');

      // expect: No navigation occurs.
      await expect(page).toHaveURL('/shadowdom_advanced');
    });
  });
});
