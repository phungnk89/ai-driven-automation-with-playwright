// spec: specs/shadowdom-advanced.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import type { StarRatingElement } from '../../utils/shadowdom';

const FILLED = '★';
const HOLLOW = '☆';

test.describe('Form-associated star rating', () => {
  test('Keyboard activation selects a rating', async ({ page }) => {
    let ratingState: () => Promise<{
      value: string;
      glyphs: string[];
      formRating: FormDataEntryValue | null;
    }>;
    let state: { value: string; glyphs: string[]; formRating: FormDataEntryValue | null };

    await test.step("Navigate to /shadowdom_advanced and focus the '4 stars' button with getByRole('button', { name: '4 stars' }).focus().", async () => {
      await page.goto('/shadowdom_advanced');
      const fourStars = page.getByRole('button', { name: '4 stars' });
      await fourStars.focus();

      // expect: The '4 stars' button has focus inside the shadow root.
      expect(
        await page
          .locator('#rating')
          .evaluate(
            (el: StarRatingElement) =>
              el.shadowRoot.activeElement?.getAttribute('aria-label') ?? null,
          ),
      ).toBe('4 stars');

      // expect: The rating value is still ''.
      expect(await page.locator('#rating').evaluate((el: StarRatingElement) => el.value)).toBe('');

      ratingState = () =>
        page.locator('#rating').evaluate((el: StarRatingElement) => {
          const data = new FormData(document.getElementById('rating-form') as HTMLFormElement);
          return {
            value: el.value,
            glyphs: Array.from(el.shadowRoot.querySelectorAll('button')).map(
              (button) => button.textContent?.trim() ?? '',
            ),
            formRating: data.get('rating'),
          };
        });
    });

    await test.step('Press Enter.', async () => {
      await page.keyboard.press('Enter');

      // expect: The rating value becomes '4'.
      state = await ratingState();
      expect(state.value).toBe('4');

      // expect: The first four stars are filled and the fifth is hollow.
      expect(state.glyphs).toEqual([FILLED, FILLED, FILLED, FILLED, HOLLOW]);

      // expect: FormData rating is '4'.
      expect(state.formRating).toBe('4');
    });

    await test.step("Focus the '2 stars' button and press Space.", async () => {
      await page.getByRole('button', { name: '2 stars' }).focus();
      expect(
        await page
          .locator('#rating')
          .evaluate(
            (el: StarRatingElement) =>
              el.shadowRoot.activeElement?.getAttribute('aria-label') ?? null,
          ),
      ).toBe('2 stars');
      await page.keyboard.press('Space');

      // expect: The rating value becomes '2'.
      state = await ratingState();
      expect(state.value).toBe('2');

      // expect: The first two stars are filled and the last three are hollow.
      expect(state.glyphs).toEqual([FILLED, FILLED, HOLLOW, HOLLOW, HOLLOW]);
    });
  });
});
