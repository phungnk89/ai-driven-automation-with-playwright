// spec: specs/visual-diff.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Variant controls and single-change variants', () => {
  test('Larger text variant and invalid font values', async ({ page }) => {
    const activeChanges = page.locator('#active-changes');
    const card = page.locator('#card');
    const title = page.locator('#card-title');
    const text = page.locator('#card-text');
    const button = page.locator('#card-button');

    let baselineCardWidth: number;

    await test.step('Navigate to https://the-internet.herokuapp.com/visual_diff and record baseline title font-size (23px), paragraph font...', async () => {
      await page.goto('/visual_diff');

      // expect: `#active-changes` text is "Changes: none".
      await expect(activeChanges).toHaveText('Changes: none');

      const baselineTitleSize = await title.evaluate((el) =>
        parseFloat(getComputedStyle(el).fontSize),
      );
      const baselineTextSize = await text.evaluate((el) =>
        parseFloat(getComputedStyle(el).fontSize),
      );
      baselineCardWidth = await card.evaluate((el) => parseFloat(getComputedStyle(el).width));
      expect(baselineTitleSize).toBeCloseTo(23, 1);
      expect(baselineTextSize).toBeCloseTo(16, 1);
      expect(baselineCardWidth).toBeCloseTo(352, 1);
    });

    await test.step('Navigate to https://the-internet.herokuapp.com/visual_diff?font=large.', async () => {
      await page.goto('/visual_diff?font=large');

      // expect: `#active-changes` text is "Changes: large font".
      await expect(activeChanges).toHaveText('Changes: large font');

      // expect: `#card` has inline style font-size "1.15em".
      expect(await card.evaluate((el) => (el as HTMLElement).style.fontSize)).toBe('1.15em');

      // expect: `#card-title` computed font-size is 26.45px and `#card-text` computed font-size is 18.4px.
      expect(await title.evaluate((el) => parseFloat(getComputedStyle(el).fontSize))).toBeCloseTo(
        26.45,
        2,
      );
      expect(await text.evaluate((el) => parseFloat(getComputedStyle(el).fontSize))).toBeCloseTo(
        18.4,
        2,
      );

      // expect: The card's computed width is larger than baseline (~404.8px vs 352px).
      const largeCardWidth = await card.evaluate((el) => parseFloat(getComputedStyle(el).width));
      expect(largeCardWidth).toBeGreaterThan(baselineCardWidth);
      expect(largeCardWidth).toBeCloseTo(404.8, 1);

      // expect: Button colour remains rgb(4, 52, 35) and left remains "0px".
      expect(await button.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe(
        'rgb(4, 52, 35)',
      );
      expect(await button.evaluate((el) => (el as HTMLElement).style.left)).toBe('0px');
    });

    await test.step('For each value in ["small", "LARGE", "huge", "true", ""], navigate to `https://the-internet.herokuapp.com/visual_diff...', async () => {
      for (const value of ['small', 'LARGE', 'huge', 'true', '']) {
        await page.goto(`/visual_diff?font=${encodeURIComponent(value)}`);

        // expect: For each, `#active-changes` text is "Changes: none".
        await expect(activeChanges).toHaveText('Changes: none');

        // expect: Title font-size is 23px, paragraph font-size is 16px, card width is 352px and `#card` has no inline font-size.
        expect(await title.evaluate((el) => parseFloat(getComputedStyle(el).fontSize))).toBeCloseTo(
          23,
          1,
        );
        expect(await text.evaluate((el) => parseFloat(getComputedStyle(el).fontSize))).toBeCloseTo(
          16,
          1,
        );
        expect(await card.evaluate((el) => parseFloat(getComputedStyle(el).width))).toBeCloseTo(
          352,
          1,
        );
        expect(await card.evaluate((el) => (el as HTMLElement).style.fontSize)).toBe('');
      }
    });
  });
});
