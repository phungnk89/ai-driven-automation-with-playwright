// spec: specs/visual-diff.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Variant controls and single-change variants', () => {
  test('Shift variant moves the button horizontally by the requested pixels', async ({ page }) => {
    let card: import('@playwright/test').Locator;
    let button: import('@playwright/test').Locator;
    let baselineOffset: number;

    await test.step("Navigate to https://the-internet.herokuapp.com/visual_diff and record the button's left offset relative to `#card` (2...", async () => {
      await page.goto('/visual_diff');
      card = page.locator('#card');
      button = page.locator('#card-button');

      // expect: `#active-changes` text is "Changes: none" and button inline left is "0px".
      await expect(page.locator('#active-changes')).toHaveText('Changes: none');
      expect(await button.evaluate((el) => (el as HTMLElement).style.left)).toBe('0px');

      const cardBoxBaseline = await card.boundingBox();
      const buttonBoxBaseline = await button.boundingBox();
      expect(cardBoxBaseline).not.toBeNull();
      expect(buttonBoxBaseline).not.toBeNull();
      baselineOffset = buttonBoxBaseline!.x - cardBoxBaseline!.x;
      const baselineWidth = await card.evaluate((el) => parseFloat(getComputedStyle(el).width));
      expect(baselineOffset).toBeCloseTo(25, 1);
      expect(baselineWidth).toBeCloseTo(352, 1);
    });

    await test.step('Navigate to https://the-internet.herokuapp.com/visual_diff?shift=10.', async () => {
      await page.goto('/visual_diff?shift=10');

      // expect: `#active-changes` text is "Changes: shift 10px".
      await expect(page.locator('#active-changes')).toHaveText('Changes: shift 10px');

      // expect: `#card-button` inline style left is "10px" and computed left is "10px".
      expect(await button.evaluate((el) => (el as HTMLElement).style.left)).toBe('10px');
      expect(await button.evaluate((el) => getComputedStyle(el).left)).toBe('10px');

      // expect: The button's left edge is 35px from the card's left edge (10px further right than baseline).
      const cardBox = await card.boundingBox();
      const buttonBox = await button.boundingBox();
      expect(cardBox).not.toBeNull();
      expect(buttonBox).not.toBeNull();
      expect(buttonBox!.x - cardBox!.x).toBeCloseTo(baselineOffset + 10, 1);
      expect(buttonBox!.x - cardBox!.x).toBeCloseTo(35, 1);

      // expect: The button's computed background is still rgb(4, 52, 35), card width is still 352px, title is "Sign up for our newsletter" and the logo is visible (only the shift changed).
      expect(await button.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe(
        'rgb(4, 52, 35)',
      );
      expect(await card.evaluate((el) => parseFloat(getComputedStyle(el).width))).toBeCloseTo(
        352,
        1,
      );
      await expect(page.locator('#card-title')).toHaveText('Sign up for our newsletter');
      await expect(page.locator('#card-logo')).toBeVisible();
    });
  });
});
