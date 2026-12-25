// spec: specs/abtest.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

const VARIANT_HEADING = /A\/B Test (Control|Variation 1)/;

test.describe('Baseline and variants', () => {
  test('Variant persists across navigation away and back', async ({ page, context }) => {
    let initialHeading: string | undefined;
    let initialBuckets: Record<string, string>;

    await test.step('Navigate to /abtest, wait for a variant heading and record it.', async () => {
      await page.goto('/abtest');
      const heading = page.locator('#content h3');
      await expect(heading).toHaveText(VARIANT_HEADING);

      initialHeading = (await heading.textContent())?.trim();
      initialBuckets = JSON.parse(
        decodeURIComponent(
          (await context.cookies()).find((cookie) => cookie.name === 'optimizelyBuckets')!.value,
        ),
      ) as Record<string, string>;

      // expect: The heading is either 'A/B Test Control' or 'A/B Test Variation 1'.
      expect(['A/B Test Control', 'A/B Test Variation 1']).toContain(initialHeading);
    });

    await test.step("Click the home link (aria-label 'The Internet: home').", async () => {
      await page.locator('a[aria-label="The Internet: home"]').click();

      // expect: The URL becomes https://the-internet.herokuapp.com/ and the H1 'Welcome to the-internet' is visible.
      await expect(page).toHaveURL('/');
      await expect(
        page.getByRole('heading', { level: 1, name: 'Welcome to the-internet' }),
      ).toBeVisible();
    });

    await test.step("Click the 'A/B Testing' example link on the index page.", async () => {
      await page.getByRole('link', { name: 'A/B Testing' }).click();

      // expect: The URL is /abtest again.
      await expect(page).toHaveURL('/abtest');

      // expect: The heading equals the one recorded before navigating away.
      await expect(page.locator('#content h3')).toHaveText(VARIANT_HEADING);
      await expect(page.locator('#content h3')).toHaveText(initialHeading!);

      // expect: The optimizelyBuckets cookie still maps to the same variation id.
      const buckets = JSON.parse(
        decodeURIComponent(
          (await context.cookies()).find((cookie) => cookie.name === 'optimizelyBuckets')!.value,
        ),
      ) as Record<string, string>;
      expect(buckets['298349752']).toBe(initialBuckets['298349752']);
    });
  });
});
