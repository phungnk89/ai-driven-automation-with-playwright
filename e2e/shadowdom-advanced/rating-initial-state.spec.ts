// spec: specs/shadowdom-advanced.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import type { StarRatingElement } from '../../utils/shadowdom';

const FILLED = '★';
const HOLLOW = '☆';

test.describe('Form-associated star rating', () => {
  test('Initial rating state and empty submit error', async ({ page }) => {
    await test.step('Navigate to /shadowdom_advanced and inspect star-rating#rating.', async () => {
      await page.goto('/shadowdom_advanced');
      const initial = await page.locator('#rating').evaluate((el: StarRatingElement) => {
        const form = document.getElementById('rating-form') as HTMLFormElement;
        const data = new FormData(form);
        return {
          value: el.value,
          valid: el.internals.checkValidity(),
          message: el.internals.validationMessage,
          buttons: Array.from(el.shadowRoot.querySelectorAll('button')).map((button) => ({
            label: button.getAttribute('aria-label'),
            glyph: button.textContent?.trim() ?? '',
          })),
          name: data.get('name'),
          rating: data.get('rating'),
        };
      });

      // expect: The rating value is '' and internals.checkValidity() is false.
      expect(initial.value).toBe('');
      expect(initial.valid).toBe(false);

      // expect: The validation message is 'Pick a rating'.
      expect(initial.message).toBe('Pick a rating');

      // expect: The shadow root has exactly five buttons with aria-labels '1 star', '2 stars', '3 stars', '4 stars' and '5 stars'.
      expect(initial.buttons).toEqual([
        { label: '1 star', glyph: HOLLOW },
        { label: '2 stars', glyph: HOLLOW },
        { label: '3 stars', glyph: HOLLOW },
        { label: '4 stars', glyph: HOLLOW },
        { label: '5 stars', glyph: HOLLOW },
      ]);

      // expect: All five buttons show the hollow star glyph and none shows a filled star.
      expect(initial.buttons.map((button) => button.glyph)).toEqual([
        HOLLOW,
        HOLLOW,
        HOLLOW,
        HOLLOW,
        HOLLOW,
      ]);
      expect(initial.buttons.some((button) => button.glyph === FILLED)).toBe(false);

      // expect: new FormData(#rating-form) contains name '' and rating ''.
      expect(initial.name).toBe('');
      expect(initial.rating).toBe('');
    });

    await test.step('Click Submit without choosing a rating.', async () => {
      await page.locator('#rating-form button[type="submit"]').click();

      // expect: #form-result text becomes 'Error: Pick a rating'.
      await expect(page.locator('#form-result')).toHaveText('Error: Pick a rating');

      // expect: The URL stays /shadowdom_advanced and no navigation occurs.
      await expect(page).toHaveURL('/shadowdom_advanced');

      // expect: The rating value is still '' and the form control is still invalid.
      const after = await page.locator('#rating').evaluate((el: StarRatingElement) => ({
        value: el.value,
        valid: el.internals.checkValidity(),
      }));
      expect(after.value).toBe('');
      expect(after.valid).toBe(false);
    });
  });
});
