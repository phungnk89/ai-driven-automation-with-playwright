// spec: specs/shadowdom-advanced.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import type { StarRatingElement } from '../../utils/shadowdom';

const FILLED = '★';
const HOLLOW = '☆';

test.describe('Form-associated star rating', () => {
  test('Selecting and changing a rating updates value, stars, and FormData', async ({ page }) => {
    // 1. Navigate to /shadowdom_advanced and click the '3 stars' button.
    await page.goto('/shadowdom_advanced');
    const ratingState = () =>
      page.locator('#rating').evaluate((el: StarRatingElement) => {
        const data = new FormData(document.getElementById('rating-form') as HTMLFormElement);
        return {
          value: el.value,
          valid: el.internals.checkValidity(),
          message: el.internals.validationMessage,
          glyphs: Array.from(el.shadowRoot.querySelectorAll('button')).map(
            (button) => button.textContent?.trim() ?? '',
          ),
          formRating: data.get('rating'),
        };
      });

    await page.getByRole('button', { name: '3 stars' }).click();

    // expect: The rating value becomes '3'.
    let state = await ratingState();
    expect(state.value).toBe('3');

    // expect: internals.checkValidity() becomes true and the validation message is empty.
    expect(state.valid).toBe(true);
    expect(state.message).toBe('');

    // expect: The first three buttons show filled stars and the last two show hollow stars.
    expect(state.glyphs).toEqual([FILLED, FILLED, FILLED, HOLLOW, HOLLOW]);

    // expect: FormData rating is '3'.
    expect(state.formRating).toBe('3');

    // 2. Click the '5 stars' button.
    await page.getByRole('button', { name: '5 stars' }).click();

    // expect: The rating value becomes '5'.
    state = await ratingState();
    expect(state.value).toBe('5');

    // expect: All five buttons show filled stars.
    expect(state.glyphs).toEqual([FILLED, FILLED, FILLED, FILLED, FILLED]);

    // expect: FormData rating is '5'.
    expect(state.formRating).toBe('5');

    // 3. Click the '3 stars' button again.
    await page.getByRole('button', { name: '3 stars' }).click();

    // expect: The rating value becomes '3' (clicking the current rating does not clear it).
    state = await ratingState();
    expect(state.value).toBe('3');

    // expect: The first three stars are filled and the last two are hollow.
    expect(state.glyphs).toEqual([FILLED, FILLED, FILLED, HOLLOW, HOLLOW]);

    // expect: FormData rating is '3'.
    expect(state.formRating).toBe('3');
  });
});
