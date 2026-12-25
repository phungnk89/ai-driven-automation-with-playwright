// spec: specs/dynamic-content.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Dynamic content behavior', () => {
  test('Initial page structure and three content rows', async ({ page }) => {
    await test.step('Navigate to https://the-internet.herokuapp.com/dynamic_content.', async () => {
      await page.goto('/dynamic_content');

      // expect: Page title is 'The Internet'.
      await expect(page).toHaveTitle('The Internet');

      // expect: Heading 'Dynamic Content' (h3) is visible.
      await expect(page.getByRole('heading', { name: 'Dynamic Content', level: 3 })).toBeVisible();

      // expect: Intro text mentions loading new text and images on each refresh.
      await expect(
        page.getByText(
          'This example demonstrates the ever-evolving nature of content by loading new text and images on each page refresh.',
        ),
      ).toBeVisible();

      // expect: Inline code '?with_content=static' and link 'click here' pointing to /dynamic_content?with_content=static are visible.
      const staticCode = page.locator('code');
      await expect(staticCode).toBeVisible();
      await expect(staticCode).toHaveText('?with_content=static');
      const staticLink = page.getByRole('link', { name: 'click here' });
      await expect(staticLink).toBeVisible();
      await expect(staticLink).toHaveAttribute('href', '/dynamic_content?with_content=static');

      // expect: Header link 'The Internet: home' and footer links 'Elemental Selenium' and 'Sauce Labs' are visible.
      await expect(page.getByRole('link', { name: 'The Internet: home' })).toBeVisible();
      await expect(page.getByRole('link', { name: 'Elemental Selenium' })).toBeVisible();
      await expect(page.getByRole('link', { name: 'Sauce Labs' })).toBeVisible();
    });

    await test.step('Inspect the content rows inside the .example container.', async () => {
      const rows = page.locator('.example #content .row');
      // expect: Exactly 3 content rows are rendered, each containing one image column and one text column.
      await expect(rows).toHaveCount(3);

      for (let i = 0; i < 3; i++) {
        const row = rows.nth(i);
        await expect(row.locator('.large-2')).toHaveCount(1);
        await expect(row.locator('.large-10')).toHaveCount(1);

        // expect: Every row's image src matches /img/avatars/Original-Facebook-Geek-Profile-Avatar-\d+\.jpg.
        const img = row.locator('img');
        await expect(img).toHaveAttribute(
          'src',
          /\/img\/avatars\/Original-Facebook-Geek-Profile-Avatar-\d+\.jpg$/,
        );

        // expect: Every image finishes loading (complete is true and naturalWidth > 0) and is rendered at approximately 82x82 CSS pixels.
        await expect
          .poll(async () =>
            img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0),
          )
          .toBe(true);
        const box = await img.boundingBox();
        expect(box).not.toBeNull();
        expect(Math.round(box!.width)).toBe(82);
        expect(Math.round(box!.height)).toBe(82);

        // expect: Every row's paragraph is non-empty (at least 100 characters).
        const text = await row.locator('.large-10').innerText();
        expect(text.trim().length).toBeGreaterThanOrEqual(100);
      }
    });
  });
});
