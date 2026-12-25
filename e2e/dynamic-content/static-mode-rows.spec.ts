// spec: specs/dynamic-content.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Dynamic content behavior', () => {
  test('Static mode freezes rows 1 and 2 while row 3 remains dynamic', async ({ page }) => {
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
    const imageLoaded = async (index: number) =>
      rows
        .nth(index)
        .locator('img')
        .evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0);

    let first: { src: string | null; text: string }[];

    await test.step('Navigate to /dynamic_content?with_content=static.', async () => {
      await page.goto('/dynamic_content?with_content=static');

      // expect: Heading 'Dynamic Content' and 3 content rows are visible.
      await expect(page.getByRole('heading', { name: 'Dynamic Content', level: 3 })).toBeVisible();
      first = await readRows();
      for (let i = 0; i < 3; i++) {
        await expect(rows.nth(i)).toBeVisible();
      }

      // expect: Row 1 image is Original-Facebook-Geek-Profile-Avatar-1.jpg and its text starts with 'Accusantium eius ut architecto neque vel'.
      expect(first[0].src).toContain('/img/avatars/Original-Facebook-Geek-Profile-Avatar-1.jpg');
      await expect(rows.nth(0).locator('.large-10')).toContainText(
        'Accusantium eius ut architecto neque vel',
      );

      // expect: Row 2 image is Original-Facebook-Geek-Profile-Avatar-2.jpg and its text starts with 'Omnis fugiat porro vero quas tempora'.
      expect(first[1].src).toContain('/img/avatars/Original-Facebook-Geek-Profile-Avatar-2.jpg');
      await expect(rows.nth(1).locator('.large-10')).toContainText(
        'Omnis fugiat porro vero quas tempora',
      );

      // expect: Row 3 has a non-empty paragraph and a loaded avatar image.
      expect(first[2].text.length).toBeGreaterThan(0);
      await expect.poll(() => imageLoaded(2)).toBe(true);
    });

    await test.step('Reload the page twice, recording rows after each load.', async () => {
      await page.reload();
      const second = await readRows();
      await page.reload();
      const third = await readRows();

      // expect: Row 1 text and image are identical across all loads.
      expect(second[0]).toEqual(first[0]);
      expect(third[0]).toEqual(first[0]);

      // expect: Row 2 text and image are identical across all loads.
      expect(second[1]).toEqual(first[1]);
      expect(third[1]).toEqual(first[1]);

      // expect: Row 3 still shows non-empty text and a loaded image, and its text or image changes across at least one reload (it is not frozen by static mode).
      for (const load of [first, second, third]) {
        expect(load[2].text.length).toBeGreaterThan(0);
      }
      await expect.poll(() => imageLoaded(2)).toBe(true);
      const row3Changed = (a: typeof first, b: typeof first) =>
        a[2].src !== b[2].src || a[2].text !== b[2].text;
      expect(row3Changed(first, second) || row3Changed(second, third)).toBe(true);
    });
  });
});
