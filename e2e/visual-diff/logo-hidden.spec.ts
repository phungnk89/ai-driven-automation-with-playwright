// spec: specs/visual-diff.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Variant controls and single-change variants', () => {
  test('Logo hidden variant and invalid values', async ({ page }) => {
    const activeChanges = page.locator('#active-changes');
    const logo = page.locator('#card-logo');
    const title = page.locator('#card-title');
    const text = page.locator('#card-text');
    const email = page.locator('#card-email');
    const button = page.locator('#card-button');

    await test.step('Navigate to https://the-internet.herokuapp.com/visual_diff.', async () => {
      await page.goto('/visual_diff');

      // expect: `#card-logo` is visible and `#active-changes` text is "Changes: none".
      await expect(logo).toBeVisible();
      await expect(activeChanges).toHaveText('Changes: none');
    });

    await test.step('Navigate to https://the-internet.herokuapp.com/visual_diff?hide_logo=true.', async () => {
      await page.goto('/visual_diff?hide_logo=true');

      // expect: `#active-changes` text is "Changes: logo hidden".
      await expect(activeChanges).toHaveText('Changes: logo hidden');

      // expect: `#card-logo` is still present in the DOM (count 1) but has inline style visibility "hidden" and is not visible.
      await expect(logo).toHaveCount(1);
      expect(await logo.evaluate((el) => (el as HTMLElement).style.visibility)).toBe('hidden');
      await expect(logo).toBeHidden();

      // expect: `#card-title`, `#card-text`, `#card-email` and `#card-button` remain visible and unchanged.
      await expect(title).toBeVisible();
      await expect(title).toHaveText('Sign up for our newsletter');
      await expect(text).toBeVisible();
      await expect(text).toHaveText('One email a month with new examples. No spam.');
      await expect(email).toBeVisible();
      await expect(email).toHaveValue('');
      await expect(button).toBeVisible();
      await expect(button).toHaveText('Subscribe');
    });

    await test.step('For each value in ["false", "1", "yes", "TRUE"], navigate to `https://the-internet.herokuapp.com/visual_diff?hide_log...', async () => {
      for (const value of ['false', '1', 'yes', 'TRUE']) {
        await page.goto(`/visual_diff?hide_logo=${encodeURIComponent(value)}`);

        // expect: For each, `#active-changes` text is "Changes: none" and `#card-logo` is visible with no inline visibility hidden style.
        await expect(activeChanges).toHaveText('Changes: none');
        await expect(logo).toBeVisible();
        expect(await logo.evaluate((el) => (el as HTMLElement).style.visibility)).not.toBe(
          'hidden',
        );
      }
    });
  });
});
