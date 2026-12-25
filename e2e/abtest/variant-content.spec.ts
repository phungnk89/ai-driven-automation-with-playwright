// spec: specs/abtest.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

const VARIANT_HEADING = /A\/B Test (Control|Variation 1)/;
const VARIANT_PARAGRAPH =
  'Also known as split testing. This is a way in which businesses are able to simultaneously test and learn different versions of a page to see which text and/or functionality works best towards a desired outcome (e.g. a user action such as a click-through).';

test.describe('Baseline and variants', () => {
  test('Loaded page shows one of the two A/B variants', async ({ page, context }) => {
    await test.step('Navigate to /abtest and wait for the H3 to match /A\\/B Test (Control|Variation 1)/.', async () => {
      await page.goto('/abtest');
      const heading = page.locator('#content h3');
      await expect(heading).toHaveText(VARIANT_HEADING);

      // expect: The page title is 'The Internet' and the URL is https://the-internet.herokuapp.com/abtest.
      await expect(page).toHaveTitle('The Internet');
      await expect(page).toHaveURL('/abtest');

      // expect: Exactly one H3 is present and its text is either 'A/B Test Control' or 'A/B Test Variation 1'.
      await expect(page.locator('#content h3')).toHaveCount(1);
      expect(['A/B Test Control', 'A/B Test Variation 1']).toContain(
        (await heading.textContent())?.trim(),
      );

      // expect: The paragraph is exactly 'Also known as split testing. This is a way in which businesses are able to simultaneously test and learn different versions of a page to see which text and/or functionality works best towards a desired outcome (e.g. a user action such as a click-through).'
      const paragraph = page.locator('#content p');
      await expect(paragraph).toHaveCount(1);
      await expect(paragraph).toHaveText(VARIANT_PARAGRAPH);

      // expect: The paragraph does not contain 'learn from different'.
      await expect(paragraph).not.toContainText('learn from different');

      // expect: There are no links or buttons inside #content.
      await expect(page.locator('#content a, #content button')).toHaveCount(0);
    });

    await test.step('Read the optimizelyBuckets cookie and decode it.', async () => {
      const cookies = await context.cookies();
      const bucketsCookie = cookies.find((cookie) => cookie.name === 'optimizelyBuckets');

      // expect: The cookie exists and decodes to a JSON object with the key '298349752'.
      expect(bucketsCookie).toBeDefined();
      const buckets = JSON.parse(decodeURIComponent(bucketsCookie!.value)) as Record<
        string,
        string
      >;
      expect(Object.keys(buckets)).toContain('298349752');

      // expect: The mapped value is either '298291000' (Control) or '298343790' (Variation 1).
      expect(['298291000', '298343790']).toContain(buckets['298349752']);

      // expect: The optimizelyEndUserId cookie is also present.
      expect(cookies.some((cookie) => cookie.name === 'optimizelyEndUserId')).toBe(true);
    });
  });
});
