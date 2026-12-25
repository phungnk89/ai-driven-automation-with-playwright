// spec: specs/dynamic-content.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Dynamic content behavior', () => {
  test('Extra query parameters are tolerated in static mode', async ({ page }) => {
    const rows = page.locator('.example #content .row');
    const readRow = async (index: number) => ({
      src: await rows.nth(index).locator('img').getAttribute('src'),
      text: (await rows.nth(index).locator('.large-10').innerText()).trim(),
    });
    const expectStaticRows = async () => {
      await expect(rows).toHaveCount(3);

      // expect: Row 1 is Avatar-1 with text starting 'Accusantium eius ut architecto neque vel'.
      expect((await readRow(0)).src).toContain(
        '/img/avatars/Original-Facebook-Geek-Profile-Avatar-1.jpg',
      );
      await expect(rows.nth(0).locator('.large-10')).toContainText(
        'Accusantium eius ut architecto neque vel',
      );

      // expect: Row 2 is Avatar-2 with text starting 'Omnis fugiat porro vero quas tempora'.
      expect((await readRow(1)).src).toContain(
        '/img/avatars/Original-Facebook-Geek-Profile-Avatar-2.jpg',
      );
      await expect(rows.nth(1).locator('.large-10')).toContainText(
        'Omnis fugiat porro vero quas tempora',
      );
    };

    await test.step('Navigate to /dynamic_content?with_content=static&foo=bar.', async () => {
      await page.goto('/dynamic_content?with_content=static&foo=bar');

      // expect: Page renders the 'Dynamic Content' heading and 3 rows.
      await expect(page.getByRole('heading', { name: 'Dynamic Content', level: 3 })).toBeVisible();
      await expectStaticRows();
    });

    await test.step('Navigate to /dynamic_content?foo=bar&with_content=static.', async () => {
      await page.goto('/dynamic_content?foo=bar&with_content=static');

      // expect: Static mode still applies regardless of parameter order: row 1 and row 2 show the same fixed images and texts.
      await expectStaticRows();

      // expect: No error page or redirect occurs; page title remains 'The Internet'.
      await expect(page).toHaveURL('/dynamic_content?foo=bar&with_content=static');
      await expect(page).toHaveTitle('The Internet');
    });
  });
});
