// spec: specs/dynamic-content.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Dynamic content behavior', () => {
  test('Repeated reloads keep structure and images stable', async ({ page }) => {
    const heading = page.getByRole('heading', {
      name: 'Dynamic Content',
      level: 3,
    });
    const rows = page.locator('.example #content .row');

    const expectStableStructure = async () => {
      // expect: Every load shows exactly one h3 heading 'Dynamic Content' and exactly 3 content rows.
      await expect(heading).toHaveCount(1);
      await expect(heading).toBeVisible();
      await expect(rows).toHaveCount(3);

      // expect: Every row on every load has non-empty text and an image that completes loading with naturalWidth > 0.
      for (let i = 0; i < 3; i++) {
        const row = rows.nth(i);
        const text = (await row.locator('.large-10').innerText()).trim();
        expect(text.length).toBeGreaterThan(0);
        await expect
          .poll(() =>
            row
              .locator('img')
              .evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0),
          )
          .toBe(true);
      }

      // expect: The intro text and 'click here' link remain present on every load.
      await expect(
        page.getByText(
          'This example demonstrates the ever-evolving nature of content by loading new text and images on each page refresh.',
        ),
      ).toBeVisible();
      await expect(page.getByRole('link', { name: 'click here' })).toBeVisible();
    };

    // 1. Navigate to /dynamic_content and reload the page 5 times.
    await page.goto('/dynamic_content');
    await expectStableStructure();

    for (let i = 0; i < 5; i++) {
      await page.reload();
      await expectStableStructure();
    }
  });
});
