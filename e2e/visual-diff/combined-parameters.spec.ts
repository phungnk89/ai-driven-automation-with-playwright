// spec: specs/visual-diff.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Combinations, navigation, and determinism', () => {
  test('Multiple parameters combine and are reported in fixed order', async ({ page }) => {
    const activeChanges = page.locator('#active-changes');
    const card = page.locator('#card');
    const title = page.locator('#card-title');
    const logo = page.locator('#card-logo');
    const button = page.locator('#card-button');

    await test.step('Navigate to https://the-internet.herokuapp.com/visual_diff?shift=10&color=red.', async () => {
      await page.goto('/visual_diff?shift=10&color=red');

      // expect: `#active-changes` text is "Changes: shift 10px, color red".
      await expect(activeChanges).toHaveText('Changes: shift 10px, color red');

      // expect: `#card-button` inline left is "10px" and computed background is rgb(150, 16, 1).
      expect(await button.evaluate((el) => (el as HTMLElement).style.left)).toBe('10px');
      expect(await button.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe(
        'rgb(150, 16, 1)',
      );
    });

    await test.step('Navigate to https://the-internet.herokuapp.com/visual_diff?color=red&shift=10 (reversed query order).', async () => {
      await page.goto('/visual_diff?color=red&shift=10');

      // expect: `#active-changes` text is still "Changes: shift 10px, color red" (fixed canonical order: shift, color, font, logo, typo).
      await expect(activeChanges).toHaveText('Changes: shift 10px, color red');
    });

    await test.step('Navigate to https://the-internet.herokuapp.com/visual_diff?hide_logo=true&typo=true&font=large&color=blue&shift=50.', async () => {
      await page.goto('/visual_diff?hide_logo=true&typo=true&font=large&color=blue&shift=50');

      // expect: `#active-changes` text is "Changes: shift 50px, color blue, large font, logo hidden, typo".
      await expect(activeChanges).toHaveText(
        'Changes: shift 50px, color blue, large font, logo hidden, typo',
      );

      // expect: `#card` inline font-size is "1.15em"; `#card-title` text is "Sign up for our newsleter"; `#card-logo` is hidden; `#card-button` background is rgb(51, 75, 195) and left is "50px".
      expect(await card.evaluate((el) => (el as HTMLElement).style.fontSize)).toBe('1.15em');
      await expect(title).toHaveText('Sign up for our newsleter');
      await expect(logo).toBeHidden();
      expect(await logo.evaluate((el) => (el as HTMLElement).style.visibility)).toBe('hidden');
      expect(await button.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe(
        'rgb(51, 75, 195)',
      );
      expect(await button.evaluate((el) => (el as HTMLElement).style.left)).toBe('50px');
    });

    await test.step('Navigate to https://the-internet.herokuapp.com/visual_diff?shift=abc&color=red.', async () => {
      await page.goto('/visual_diff?shift=abc&color=red');

      // expect: `#active-changes` text is "Changes: color red" with button left "0px" and background rgb(150, 16, 1).
      await expect(activeChanges).toHaveText('Changes: color red');
      expect(await button.evaluate((el) => (el as HTMLElement).style.left)).toBe('0px');
      expect(await button.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe(
        'rgb(150, 16, 1)',
      );
    });

    await test.step('Navigate to https://the-internet.herokuapp.com/visual_diff?shift=51&typo=true&color=purple.', async () => {
      await page.goto('/visual_diff?shift=51&typo=true&color=purple');

      // expect: `#active-changes` text is "Changes: shift 50px, typo" with button left "50px", background rgb(4, 52, 35) and title "Sign up for our newsleter".
      await expect(activeChanges).toHaveText('Changes: shift 50px, typo');
      expect(await button.evaluate((el) => (el as HTMLElement).style.left)).toBe('50px');
      expect(await button.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe(
        'rgb(4, 52, 35)',
      );
      await expect(title).toHaveText('Sign up for our newsleter');
    });

    await test.step('Navigate to https://the-internet.herokuapp.com/visual_diff?unknown=1.', async () => {
      await page.goto('/visual_diff?unknown=1');

      // expect: `#active-changes` text is "Changes: none" and the card matches baseline.
      await expect(activeChanges).toHaveText('Changes: none');
      await expect(logo).toBeVisible();
      await expect(title).toHaveText('Sign up for our newsletter');
      await expect(page.locator('#card-text')).toHaveText(
        'One email a month with new examples. No spam.',
      );
      expect(await button.evaluate((el) => (el as HTMLElement).style.left)).toBe('0px');
      expect(await button.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe(
        'rgb(4, 52, 35)',
      );
      expect(await card.evaluate((el) => (el as HTMLElement).style.fontSize)).toBe('');
    });
  });
});
