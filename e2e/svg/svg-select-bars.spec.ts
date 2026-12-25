// spec: specs/svg.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('SVG', () => {
  test('Selecting each bar updates result, highlight, and clears the previous selection', async ({
    page,
  }) => {
    let apples: import('@playwright/test').Locator;
    let bananas: import('@playwright/test').Locator;
    let cherries: import('@playwright/test').Locator;

    await test.step('Navigate to https://the-internet.herokuapp.com/svg.', async () => {
      await page.goto('/svg');
      apples = page.locator('#bar-apples');
      bananas = page.locator('#bar-bananas');
      cherries = page.locator('#bar-cherries');

      // expect: #result reads 'Nothing selected' and all bars have fill '#334bc3'.
      await expect(page.locator('#result')).toHaveText('Nothing selected');
      await expect(apples).toHaveAttribute('fill', '#334bc3');
      await expect(bananas).toHaveAttribute('fill', '#334bc3');
      await expect(cherries).toHaveAttribute('fill', '#334bc3');
    });

    await test.step('Click #bar-apples.', async () => {
      await apples.click();

      // expect: #result reads 'Selected Apples: 120'.
      await expect(page.locator('#result')).toHaveText('Selected Apples: 120');

      // expect: #bar-apples fill is '#f55524'.
      await expect(apples).toHaveAttribute('fill', '#f55524');

      // expect: #bar-bananas and #bar-cherries fills remain '#334bc3'.
      await expect(bananas).toHaveAttribute('fill', '#334bc3');
      await expect(cherries).toHaveAttribute('fill', '#334bc3');
    });

    await test.step('Click #bar-bananas.', async () => {
      await bananas.click();

      // expect: #result reads 'Selected Bananas: 180'.
      await expect(page.locator('#result')).toHaveText('Selected Bananas: 180');

      // expect: #bar-bananas fill is '#f55524'.
      await expect(bananas).toHaveAttribute('fill', '#f55524');

      // expect: #bar-apples and #bar-cherries fills are reset to '#334bc3'.
      await expect(apples).toHaveAttribute('fill', '#334bc3');
      await expect(cherries).toHaveAttribute('fill', '#334bc3');
    });

    await test.step('Click #bar-cherries.', async () => {
      await cherries.click();

      // expect: #result reads 'Selected Cherries: 60'.
      await expect(page.locator('#result')).toHaveText('Selected Cherries: 60');

      // expect: #bar-cherries fill is '#f55524'.
      await expect(cherries).toHaveAttribute('fill', '#f55524');

      // expect: #bar-apples and #bar-bananas fills are '#334bc3'.
      await expect(apples).toHaveAttribute('fill', '#334bc3');
      await expect(bananas).toHaveAttribute('fill', '#334bc3');

      // expect: Exactly one bar has fill '#f55524'.
      expect(
        await page
          .locator('#chart rect.bar')
          .evaluateAll((els) => els.filter((el) => el.getAttribute('fill') === '#f55524').length),
      ).toBe(1);
    });
  });
});
