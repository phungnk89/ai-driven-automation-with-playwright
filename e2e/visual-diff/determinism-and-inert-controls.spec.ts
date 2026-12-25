// spec: specs/visual-diff.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Combinations, navigation, and determinism', () => {
  test('Same URL renders identically; duplicate parameters use the last value; card controls are inert', async ({
    page,
  }) => {
    const activeChanges = page.locator('#active-changes');
    const card = page.locator('#card');
    const button = page.locator('#card-button');
    const email = page.locator('#card-email');

    let capturedMarkup: string;

    await test.step('Navigate to https://the-internet.herokuapp.com/visual_diff?shift=10&color=red and capture `#card` innerHTML and `#act...', async () => {
      await page.goto('/visual_diff?shift=10&color=red');

      // expect: Captured text is "Changes: shift 10px, color red".
      await expect(activeChanges).toHaveText('Changes: shift 10px, color red');
      capturedMarkup = await card.evaluate((el) => el.innerHTML);
    });

    await test.step('Reload the same URL and compare.', async () => {
      await page.reload();

      // expect: `#card` innerHTML is identical to the captured markup.
      expect(await card.evaluate((el) => el.innerHTML)).toBe(capturedMarkup);

      // expect: `#active-changes` text is still "Changes: shift 10px, color red".
      await expect(activeChanges).toHaveText('Changes: shift 10px, color red');

      // expect: Computed button left is "10px" and background is rgb(150, 16, 1).
      expect(await button.evaluate((el) => getComputedStyle(el).left)).toBe('10px');
      expect(await button.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe(
        'rgb(150, 16, 1)',
      );
    });

    await test.step('Navigate to https://the-internet.herokuapp.com/visual_diff?shift=10&shift=20.', async () => {
      await page.goto('/visual_diff?shift=10&shift=20');

      // expect: `#active-changes` text is "Changes: shift 20px" and button left is "20px" (last duplicate wins).
      await expect(activeChanges).toHaveText('Changes: shift 20px');
      expect(await button.evaluate((el) => getComputedStyle(el).left)).toBe('20px');
      expect(await button.evaluate((el) => (el as HTMLElement).style.left)).toBe('20px');
    });

    await test.step('Navigate to https://the-internet.herokuapp.com/visual_diff?color=red&color=blue.', async () => {
      await page.goto('/visual_diff?color=red&color=blue');

      // expect: `#active-changes` text is "Changes: color blue" and button background is rgb(51, 75, 195) (last duplicate wins).
      await expect(activeChanges).toHaveText('Changes: color blue');
      expect(await button.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe(
        'rgb(51, 75, 195)',
      );
    });

    await test.step('Navigate to https://the-internet.herokuapp.com/visual_diff, fill `#card-email` with "test@example.com" and click `#ca...', async () => {
      await page.goto('/visual_diff');
      await email.fill('test@example.com');
      await button.click();

      // expect: URL remains https://the-internet.herokuapp.com/visual_diff (no navigation or form submission).
      await expect(page).toHaveURL('/visual_diff');

      // expect: `#card-email` still has value "test@example.com".
      await expect(email).toHaveValue('test@example.com');

      // expect: No `#flash` message appears.
      await expect(page.locator('#flash')).toHaveCount(0);
    });

    await test.step('Reload the page.', async () => {
      await page.reload();

      // expect: `#card-email` value is empty again (nothing is persisted).
      await expect(email).toHaveValue('');
    });
  });
});
