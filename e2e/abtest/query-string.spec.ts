// spec: specs/abtest.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Edge cases and shared chrome', () => {
  test('Query string does not disable the experiment', async ({ page, context }) => {
    // 1. Navigate to /abtest?utm=test and wait for the H3 to match the variant pattern.
    await page.goto('/abtest?utm=test');
    const heading = page.locator('#content h3');
    await expect(heading).toHaveText(/A\/B Test (Control|Variation 1)/);

    // expect: The URL keeps the query string '?utm=test'.
    await expect(page).toHaveURL('/abtest?utm=test');

    // expect: The page title is 'The Internet'.
    await expect(page).toHaveTitle('The Internet');

    // expect: The H3 is either 'A/B Test Control' or 'A/B Test Variation 1'.
    expect(['A/B Test Control', 'A/B Test Variation 1']).toContain(
      (await heading.textContent())?.trim(),
    );

    // expect: The optimizelyBuckets cookie is present and maps to a variation id.
    const bucketsCookie = (await context.cookies()).find(
      (cookie) => cookie.name === 'optimizelyBuckets',
    );
    expect(bucketsCookie).toBeDefined();
    const buckets = JSON.parse(decodeURIComponent(bucketsCookie!.value)) as Record<string, string>;
    expect(['298291000', '298343790']).toContain(buckets['298349752']);
  });
});
