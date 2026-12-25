// spec: specs/svg.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('SVG', () => {
  test('Reload resets all SVG visual state and result text', async ({ page }) => {
    await test.step('Navigate to https://the-internet.herokuapp.com/svg, click #bar-cherries, then click #toggle-circle.', async () => {
      await page.goto('/svg');
      const cherries = page.locator('#bar-cherries');
      const circle = page.locator('#toggle-circle');
      const label = page.locator('#circle-label');

      await cherries.click();
      await circle.click();

      // expect: #result reads 'Circle is red'.
      await expect(page.locator('#result')).toHaveText('Circle is red');

      // expect: #bar-cherries fill is '#f55524'.
      await expect(cherries).toHaveAttribute('fill', '#f55524');

      // expect: #toggle-circle fill is '#961001' and #circle-label text is 'Clicked'.
      await expect(circle).toHaveAttribute('fill', '#961001');
      await expect(label).toHaveText('Clicked');
    });

    await test.step('Reload the page.', async () => {
      await page.reload();

      // expect: #result reads 'Nothing selected'.
      await expect(page.locator('#result')).toHaveText('Nothing selected');

      // expect: All three bars have fill '#334bc3'.
      await expect(page.locator('#bar-apples')).toHaveAttribute('fill', '#334bc3');
      await expect(page.locator('#bar-bananas')).toHaveAttribute('fill', '#334bc3');
      await expect(page.locator('#bar-cherries')).toHaveAttribute('fill', '#334bc3');

      // expect: #toggle-circle fill is '#abe082' and #circle-label text is 'Click me'.
      await expect(page.locator('#toggle-circle')).toHaveAttribute('fill', '#abe082');
      await expect(page.locator('#circle-label')).toHaveText('Click me');
    });
  });
});
