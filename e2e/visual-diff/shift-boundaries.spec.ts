// spec: specs/visual-diff.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Variant controls and single-change variants', () => {
  test('Shift boundaries, clamping, and invalid values', async ({ page }) => {
    const activeChanges = page.locator('#active-changes');
    const card = page.locator('#card');
    const button = page.locator('#card-button');

    await test.step('Navigate to https://the-internet.herokuapp.com/visual_diff?shift=1.', async () => {
      await page.goto('/visual_diff?shift=1');

      // expect: `#active-changes` text is "Changes: shift 1px" and `#card-button` left is "1px".
      await expect(activeChanges).toHaveText('Changes: shift 1px');
      expect(await button.evaluate((el) => (el as HTMLElement).style.left)).toBe('1px');
      expect(await button.evaluate((el) => getComputedStyle(el).left)).toBe('1px');
    });

    await test.step('Navigate to https://the-internet.herokuapp.com/visual_diff?shift=50.', async () => {
      await page.goto('/visual_diff?shift=50');

      // expect: `#active-changes` text is "Changes: shift 50px" and `#card-button` left is "50px" (button left edge 75px from card edge).
      await expect(activeChanges).toHaveText('Changes: shift 50px');
      expect(await button.evaluate((el) => (el as HTMLElement).style.left)).toBe('50px');
      expect(await button.evaluate((el) => getComputedStyle(el).left)).toBe('50px');
      const cardBox = await card.boundingBox();
      const buttonBox = await button.boundingBox();
      expect(cardBox).not.toBeNull();
      expect(buttonBox).not.toBeNull();
      expect(buttonBox!.x - cardBox!.x).toBeCloseTo(75, 1);
    });

    await test.step('Navigate to https://the-internet.herokuapp.com/visual_diff?shift=51 and then https://the-internet.herokuapp.com/visua...', async () => {
      for (const value of ['51', '100']) {
        await page.goto(`/visual_diff?shift=${value}`);

        // expect: For both values, `#active-changes` text is "Changes: shift 50px" and `#card-button` inline left is "50px" (values above 50 are clamped).
        await expect(activeChanges).toHaveText('Changes: shift 50px');
        expect(await button.evaluate((el) => (el as HTMLElement).style.left)).toBe('50px');
      }
    });

    await test.step('For each value in ["0", "-5", "abc", ""], navigate to `https://the-internet.herokuapp.com/visual_diff?shift=<value>`.', async () => {
      for (const value of ['0', '-5', 'abc', '']) {
        await page.goto(`/visual_diff?shift=${encodeURIComponent(value)}`);

        // expect: For each, `#active-changes` text is "Changes: none" and `#card-button` inline left is "0px".
        await expect(activeChanges).toHaveText('Changes: none');
        expect(await button.evaluate((el) => (el as HTMLElement).style.left)).toBe('0px');
      }
    });

    await test.step('Navigate to `?shift=10.5`, `?shift=010` and `?shift=1e1`.', async () => {
      for (const value of ['10.5', '010']) {
        await page.goto(`/visual_diff?shift=${value}`);

        // expect: `?shift=10.5` and `?shift=010` report "Changes: shift 10px" with left "10px".
        await expect(activeChanges).toHaveText('Changes: shift 10px');
        expect(await button.evaluate((el) => (el as HTMLElement).style.left)).toBe('10px');
      }

      await page.goto('/visual_diff?shift=1e1');

      // expect: `?shift=1e1` reports "Changes: shift 1px" with left "1px".
      await expect(activeChanges).toHaveText('Changes: shift 1px');
      expect(await button.evaluate((el) => (el as HTMLElement).style.left)).toBe('1px');
    });
  });
});
