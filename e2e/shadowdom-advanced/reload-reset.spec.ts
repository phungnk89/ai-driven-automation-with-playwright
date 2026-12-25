// spec: specs/shadowdom-advanced.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import type { StarRatingElement } from '../../utils/shadowdom';

const HOLLOW = '☆';

test.describe('Form-associated star rating', () => {
  test('Reload resets shadow DOM and form state', async ({ page }) => {
    await test.step("Navigate to /shadowdom_advanced, click the inner shadow button, select '3 stars', type 'Ada' and submit.", async () => {
      await page.goto('/shadowdom_advanced');
      await page.getByRole('button', { name: 'Click me' }).click();
      await page.getByRole('button', { name: '3 stars' }).click();
      await page.locator('#name').fill('Ada');
      await page.locator('#rating-form button[type="submit"]').click();

      // expect: #nested-result shows the clicked message and #form-result shows 'Submitted name: Ada, rating: 3'.
      await expect(page.locator('#nested-result')).toHaveText(
        'You clicked the button in the inner shadow root',
      );
      await expect(page.locator('#form-result')).toHaveText('Submitted name: Ada, rating: 3');
    });

    await test.step('Reload the page.', async () => {
      await page.reload();

      // expect: #nested-result is back to 'The button has not been clicked'.
      await expect(page.locator('#nested-result')).toHaveText('The button has not been clicked');

      // expect: The rating value is '', all stars are hollow and #form-result is empty.
      const rating = await page.locator('#rating').evaluate((el: StarRatingElement) => ({
        value: el.value,
        glyphs: Array.from(el.shadowRoot.querySelectorAll('button')).map(
          (button) => button.textContent?.trim() ?? '',
        ),
      }));
      expect(rating.value).toBe('');
      expect(rating.glyphs).toEqual([HOLLOW, HOLLOW, HOLLOW, HOLLOW, HOLLOW]);
      await expect(page.locator('#form-result')).toHaveText('');

      // expect: The name input is empty.
      await expect(page.locator('#name')).toHaveValue('');

      // expect: closed-card.shadowRoot is still null and outer-card.shadowRoot is still open.
      expect(await page.locator('#closed-card').evaluate((el) => el.shadowRoot)).toBeNull();
      expect(await page.locator('#outer-card').evaluate((el) => el.shadowRoot?.mode ?? null)).toBe(
        'open',
      );
    });
  });
});
