// spec: specs/visual-diff.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Combinations, navigation, and determinism', () => {
  test('Variant links navigate and re-render the card', async ({ page }) => {
    const activeChanges = page.locator('#active-changes');
    const variants = page.locator('#variants');
    const button = page.locator('#card-button');
    const logo = page.locator('#card-logo');

    await test.step('Navigate to https://the-internet.herokuapp.com/visual_diff.', async () => {
      await page.goto('/visual_diff');

      // expect: `#active-changes` text is "Changes: none".
      await expect(activeChanges).toHaveText('Changes: none');
    });

    await test.step('Click the "Button moved 10px" link in `#variants` and wait for navigation.', async () => {
      await variants.getByRole('link', { name: 'Button moved 10px' }).click();

      // expect: URL becomes https://the-internet.herokuapp.com/visual_diff?shift=10.
      await expect(page).toHaveURL('/visual_diff?shift=10');

      // expect: `#active-changes` text is "Changes: shift 10px" and `#card-button` inline left is "10px".
      await expect(activeChanges).toHaveText('Changes: shift 10px');
      expect(await button.evaluate((el) => (el as HTMLElement).style.left)).toBe('10px');
    });

    await test.step('Click the "Baseline" link in `#variants` and wait for navigation.', async () => {
      await variants.getByRole('link', { name: 'Baseline', exact: true }).click();

      // expect: URL becomes https://the-internet.herokuapp.com/visual_diff.
      await expect(page).toHaveURL('/visual_diff');

      // expect: `#active-changes` text is "Changes: none" and `#card-button` inline left is "0px".
      await expect(activeChanges).toHaveText('Changes: none');
      expect(await button.evaluate((el) => (el as HTMLElement).style.left)).toBe('0px');
    });

    await test.step('Click the "Logo missing" link and wait for navigation.', async () => {
      await variants.getByRole('link', { name: 'Logo missing' }).click();

      // expect: URL becomes https://the-internet.herokuapp.com/visual_diff?hide_logo=true.
      await expect(page).toHaveURL('/visual_diff?hide_logo=true');

      // expect: `#active-changes` text is "Changes: logo hidden" and `#card-logo` is hidden.
      await expect(activeChanges).toHaveText('Changes: logo hidden');
      await expect(logo).toBeHidden();
    });

    await test.step('Click the "Typo in the heading" link and wait for navigation.', async () => {
      await variants.getByRole('link', { name: 'Typo in the heading' }).click();

      // expect: URL becomes https://the-internet.herokuapp.com/visual_diff?typo=true.
      await expect(page).toHaveURL('/visual_diff?typo=true');

      // expect: `#active-changes` text is "Changes: typo" and `#card-title` text is "Sign up for our newsleter".
      await expect(activeChanges).toHaveText('Changes: typo');
      await expect(page.locator('#card-title')).toHaveText('Sign up for our newsleter');
    });
  });
});
