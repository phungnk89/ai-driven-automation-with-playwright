// spec: specs/dynamic-content.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Dynamic content behavior', () => {
  test('Case-sensitive, empty and repeated parameters fall back to dynamic mode', async ({
    page,
  }) => {
    const rows = page.locator('.example #content .row');
    const staticPrefix = 'Accusantium eius ut architecto neque vel';
    const readRow1 = async () => ({
      src: await rows.nth(0).locator('img').getAttribute('src'),
      text: (await rows.nth(0).locator('.large-10').innerText()).trim(),
    });
    const expectDynamicContent = async (
      before: { src: string | null; text: string },
      after: { src: string | null; text: string },
    ) => {
      // Not fixed to the static Avatar-1/'Accusantium...' content.
      expect(after.text).not.toContain(staticPrefix);
      expect(before.text).not.toContain(staticPrefix);
      // Text or image changes across the two loads.
      expect(after.text !== before.text || after.src !== before.src).toBe(true);
    };

    await test.step('Navigate to /dynamic_content?with_content=STATIC and reload once, recording row 1 text and image.', async () => {
      await page.goto('/dynamic_content?with_content=STATIC');
      await expect(rows).toHaveCount(3);
      const uppercaseFirst = await readRow1();
      await page.reload();
      await expect(rows).toHaveCount(3);
      const uppercaseSecond = await readRow1();

      // expect: Uppercase STATIC is ignored: row 1 is not fixed to the static Avatar-1/'Accusantium...' content, and its text or image changes across the two loads (or is at least not the static content).
      await expectDynamicContent(uppercaseFirst, uppercaseSecond);
    });

    await test.step('Navigate to /dynamic_content?with_content= and reload once.', async () => {
      await page.goto('/dynamic_content?with_content=');
      await expect(page.getByRole('heading', { name: 'Dynamic Content', level: 3 })).toBeVisible();
      await expect(rows).toHaveCount(3);
      const emptyFirst = await readRow1();
      await page.reload();
      await expect(rows).toHaveCount(3);
      const emptySecond = await readRow1();

      // expect: Empty parameter value is ignored and content is dynamic across loads.
      await expectDynamicContent(emptyFirst, emptySecond);

      // expect: No validation error or error page is shown; 3 rows are rendered.
      await expect(page).toHaveTitle('The Internet');
      await expect(page.getByRole('heading', { name: 'Dynamic Content', level: 3 })).toBeVisible();
      await expect(rows).toHaveCount(3);
    });

    await test.step('Navigate to /dynamic_content?with_content=static&with_content=other and reload once.', async () => {
      await page.goto('/dynamic_content?with_content=static&with_content=other');
      await expect(rows).toHaveCount(3);
      const repeatedFirst = await readRow1();
      await page.reload();
      await expect(rows).toHaveCount(3);
      const repeatedSecond = await readRow1();

      // expect: The last value 'other' wins, so static mode is not applied: row 1 does not show the fixed static content and content changes across loads.
      await expectDynamicContent(repeatedFirst, repeatedSecond);
    });
  });
});
