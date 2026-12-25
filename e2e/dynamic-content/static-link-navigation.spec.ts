// spec: specs/dynamic-content.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Dynamic content behavior', () => {
  test("'click here' link opens static mode", async ({ page }) => {
    const rows = page.locator('.example #content .row');
    const readRow = async (index: number) => ({
      src: await rows.nth(index).locator('img').getAttribute('src'),
      text: (await rows.nth(index).locator('.large-10').innerText()).trim(),
    });
    const imageLoaded = async (index: number) =>
      rows
        .nth(index)
        .locator('img')
        .evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0);

    let row1: { src: string | null; text: string };
    let row2: { src: string | null; text: string };

    await test.step("Navigate to /dynamic_content and click the 'click here' link.", async () => {
      await page.goto('/dynamic_content');
      await page.getByRole('link', { name: 'click here' }).click();

      // expect: URL becomes https://the-internet.herokuapp.com/dynamic_content?with_content=static.
      await expect(page).toHaveURL('/dynamic_content?with_content=static');

      // expect: Heading 'Dynamic Content' remains visible and 3 content rows are rendered.
      await expect(page.getByRole('heading', { name: 'Dynamic Content', level: 3 })).toBeVisible();
      await expect(rows).toHaveCount(3);

      // expect: Row 1 shows Avatar-1 with text starting 'Accusantium eius ut architecto neque vel'.
      row1 = await readRow(0);
      expect(row1.src).toContain('/img/avatars/Original-Facebook-Geek-Profile-Avatar-1.jpg');
      await expect(rows.nth(0).locator('.large-10')).toContainText(
        'Accusantium eius ut architecto neque vel',
      );

      // expect: Row 2 shows Avatar-2 with text starting 'Omnis fugiat porro vero quas tempora'.
      row2 = await readRow(1);
      expect(row2.src).toContain('/img/avatars/Original-Facebook-Geek-Profile-Avatar-2.jpg');
      await expect(rows.nth(1).locator('.large-10')).toContainText(
        'Omnis fugiat porro vero quas tempora',
      );
    });

    await test.step('Reload the static URL.', async () => {
      await page.reload();

      // expect: Rows 1 and 2 keep the same fixed images and text after reload.
      await expect(rows).toHaveCount(3);
      expect(await readRow(0)).toEqual(row1);
      expect(await readRow(1)).toEqual(row2);

      // expect: Row 3 remains present with non-empty text and a loaded image.
      const row3 = await readRow(2);
      expect(row3.text.length).toBeGreaterThan(0);
      await expect.poll(() => imageLoaded(2)).toBe(true);
    });
  });
});
