// spec: specs/abtest.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

const VARIANT_HEADING = /A\/B Test (Control|Variation 1)/;

test.describe('Baseline and variants', () => {
  test('Variant is stable across reloads', async ({ page, context }) => {
    let heading: import('@playwright/test').Locator;
    let initialHeading: string | undefined;
    let initialBuckets: import('@playwright/test').Cookie | undefined;

    await test.step('Navigate to /abtest, wait for a variant heading, and record the heading and the optimizelyBuckets cookie.', async () => {
      await page.goto('/abtest');
      heading = page.locator('#content h3');
      await expect(heading).toHaveText(VARIANT_HEADING);

      initialHeading = (await heading.textContent())?.trim();
      initialBuckets = (await context.cookies()).find(
        (cookie) => cookie.name === 'optimizelyBuckets',
      );

      // expect: The heading is one of the two variant headings.
      expect(['A/B Test Control', 'A/B Test Variation 1']).toContain(initialHeading);

      // expect: The bucket cookie maps experiment 298349752 to a variation id.
      expect(initialBuckets).toBeDefined();
      const buckets = JSON.parse(decodeURIComponent(initialBuckets!.value)) as Record<
        string,
        string
      >;
      expect(['298291000', '298343790']).toContain(buckets['298349752']);
    });

    await test.step('Reload the page three times, checking the heading after each load.', async () => {
      for (let reload = 1; reload <= 3; reload++) {
        await page.reload();
        await expect(heading).toHaveText(VARIANT_HEADING);

        // expect: Every reload shows the same heading as the first load.
        await expect(heading).toHaveText(initialHeading!);

        // expect: The optimizelyBuckets value is unchanged after every reload.
        const currentBuckets = (await context.cookies()).find(
          (cookie) => cookie.name === 'optimizelyBuckets',
        );
        expect(currentBuckets?.value).toBe(initialBuckets!.value);

        // expect: Only one H3 exists after each reload (the script does not duplicate content).
        await expect(page.locator('#content h3')).toHaveCount(1);
      }
    });
  });
});
