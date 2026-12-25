// spec: specs/disappearing-elements.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Disappearing Elements', () => {
  test('No extra or duplicate navigation items are ever rendered', async ({ page }) => {
    const heading = page.getByRole('heading', { name: 'Disappearing Elements', level: 3 });
    const links = page.locator('#content .example ul li a');
    const allowed = ['Home', 'About', 'Contact Us', 'Portfolio', 'Gallery'];
    const core = ['Home', 'About', 'Contact Us', 'Portfolio'];

    const collectTexts = async () =>
      links.evaluateAll((els) => els.map((el) => el.textContent?.trim() ?? ''));

    const verifyTexts = (texts: string[]) => {
      // expect: Every item belongs to the allowed set {'Home', 'About', 'Contact Us', 'Portfolio', 'Gallery'}.
      for (const text of texts) {
        expect(allowed).toContain(text);
      }

      // expect: The set contains all four core links; 'Gallery' may or may not be present.
      for (const name of core) {
        expect(texts).toContain(name);
      }
      expect(texts.slice(0, 4)).toEqual(core);
      expect(texts.length === 4 || texts.length === 5).toBe(true);
    };

    await test.step("Navigate to /disappearing_elements and collect all link texts inside the example's navigation list.", async () => {
      await page.goto('/disappearing_elements');
      const initialTexts = await collectTexts();
      verifyTexts(initialTexts);
    });

    await test.step('Reload the page 5 times and re-collect the navigation links each time.', async () => {
      for (let i = 0; i < 5; i++) {
        await page.reload();

        // expect: On every load the core links remain visible and the heading 'Disappearing Elements' is shown.
        await expect(heading).toBeVisible();
        for (const name of core) {
          await expect(page.getByRole('link', { name, exact: true })).toBeVisible();
        }

        const texts = await collectTexts();

        // expect: On every load no text outside the allowed set appears in the navigation list.
        for (const text of texts) {
          expect(allowed).toContain(text);
        }

        // expect: On every load there are no duplicates among the link texts.
        expect(new Set(texts).size).toBe(texts.length);
        expect(texts.slice(0, 4)).toEqual(core);
        expect(texts.length === 4 || texts.length === 5).toBe(true);
      }
    });
  });
});
