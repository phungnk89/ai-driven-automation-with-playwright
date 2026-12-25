// spec: specs/dynamic-content.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Dynamic content behavior', () => {
  test('Plain reload refreshes images and text', async ({ page }) => {
    const rows = page.locator('.example #content .row');
    const readRows = async () => {
      await expect(rows).toHaveCount(3);
      const snapshot: Array<{ src: string | null; text: string }> = [];
      for (let i = 0; i < 3; i++) {
        const row = rows.nth(i);
        snapshot.push({
          src: await row.locator('img').getAttribute('src'),
          text: (await row.locator('.large-10').innerText()).trim(),
        });
      }
      return snapshot;
    };
    const differs = (
      a: Array<{ src: string | null; text: string }>,
      b: Array<{ src: string | null; text: string }>,
    ) => a.some((row, i) => row.src !== b[i].src || row.text !== b[i].text);

    let first: { src: string | null; text: string }[];
    let second: { src: string | null; text: string }[];

    await test.step("Navigate to /dynamic_content and record the 3 rows' image src and text.", async () => {
      await page.goto('/dynamic_content');
      first = await readRows();

      // expect: 3 rows are visible with non-empty text and loaded images.
      for (let i = 0; i < 3; i++) {
        await expect(rows.nth(i)).toBeVisible();
        expect(first[i].text.length).toBeGreaterThan(0);
        await expect
          .poll(async () =>
            rows
              .nth(i)
              .locator('img')
              .evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0),
          )
          .toBe(true);
      }
    });

    await test.step('Reload the page once.', async () => {
      await page.reload();

      // expect: Heading 'Dynamic Content' is still visible and there are still exactly 3 rows.
      await expect(page.getByRole('heading', { name: 'Dynamic Content', level: 3 })).toBeVisible();
      second = await readRows();

      // expect: At least one row's text or image src differs from the recorded snapshot.
      expect(differs(second, first)).toBe(true);
    });

    await test.step('Reload the page a second time.', async () => {
      await page.reload();
      const third = await readRows();

      // expect: Content differs from at least one of the previous loads.
      expect(differs(third, second) || differs(third, first)).toBe(true);

      // expect: Row count remains 3 and all images still load with naturalWidth > 0.
      await expect(rows).toHaveCount(3);
      for (let i = 0; i < 3; i++) {
        await expect
          .poll(async () =>
            rows
              .nth(i)
              .locator('img')
              .evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0),
          )
          .toBe(true);
      }
    });
  });
});
