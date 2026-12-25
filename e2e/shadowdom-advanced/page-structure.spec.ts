// spec: specs/shadowdom-advanced.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import type { StarRatingElement } from '../../utils/shadowdom';

test.describe('Nested open shadow roots', () => {
  test('Initial page structure and shadow host inventory', async ({ page }) => {
    await test.step('Navigate to /shadowdom_advanced.', async () => {
      await page.goto('/shadowdom_advanced');

      // expect: The page title is 'The Internet' and the URL is https://the-internet.herokuapp.com/shadowdom_advanced.
      await expect(page).toHaveTitle('The Internet');
      await expect(page).toHaveURL('/shadowdom_advanced');

      // expect: The content has an H3 'Advanced Shadow DOM' and four H4 headings: 'Nested open shadow roots', 'Closed shadow root', 'Slots' and 'Form-associated custom element'.
      await expect(
        page.getByRole('heading', { name: 'Advanced Shadow DOM', level: 3 }),
      ).toBeVisible();
      const headings = page.locator('h4');
      await expect(headings).toHaveCount(4);
      await expect(headings).toHaveText([
        'Nested open shadow roots',
        'Closed shadow root',
        'Slots',
        'Form-associated custom element',
      ]);
      for (let i = 0; i < 4; i++) {
        await expect(headings.nth(i)).toBeVisible();
      }

      // expect: There are no iframes on the page.
      await expect(page.locator('iframe')).toHaveCount(0);
    });

    await test.step('Inspect the custom element hosts.', async () => {
      // expect: outer-card#outer-card has an open shadow root.
      expect(await page.locator('#outer-card').evaluate((el) => el.shadowRoot?.mode ?? null)).toBe(
        'open',
      );

      // expect: closed-card#closed-card has no accessible shadow root (shadowRoot is null).
      expect(await page.locator('#closed-card').evaluate((el) => el.shadowRoot)).toBeNull();

      // expect: slot-card#slot-card has an open shadow root.
      expect(await page.locator('#slot-card').evaluate((el) => el.shadowRoot?.mode ?? null)).toBe(
        'open',
      );

      // expect: star-rating#rating has an open shadow root.
      expect(await page.locator('#rating').evaluate((el) => el.shadowRoot?.mode ?? null)).toBe(
        'open',
      );

      // expect: #nested-result reads 'The button has not been clicked'.
      await expect(page.locator('#nested-result')).toHaveText('The button has not been clicked');
    });

    await test.step('Inspect the form controls.', async () => {
      const form = page.locator('#rating-form');

      // expect: #rating-form exists with the novalidate attribute.
      await expect(form).toHaveCount(1);
      expect(await form.evaluate((el) => el.hasAttribute('novalidate'))).toBe(true);

      // expect: label[for=name] has text 'Name' and input#name is empty.
      await expect(page.locator('label[for="name"]')).toHaveText('Name');
      await expect(page.locator('#name')).toHaveValue('');

      // expect: star-rating#rating has name 'rating' and value ''.
      await expect(page.locator('#rating')).toHaveAttribute('name', 'rating');
      expect(await page.locator('#rating').evaluate((el: StarRatingElement) => el.value)).toBe('');

      // expect: The submit button has text 'Submit' and #form-result is empty.
      const submit = form.locator('button[type="submit"]');
      await expect(submit).toBeVisible();
      await expect(submit).toHaveText('Submit');
      await expect(page.locator('#form-result')).toHaveText('');
    });
  });
});
