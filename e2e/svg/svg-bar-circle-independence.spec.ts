// spec: specs/svg.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('SVG', () => {
  test('Bar and circle states are independent and result reflects the last action', async ({
    page,
  }) => {
    let apples: import('@playwright/test').Locator;
    let bananas: import('@playwright/test').Locator;
    let circle: import('@playwright/test').Locator;
    let label: import('@playwright/test').Locator;
    let result: import('@playwright/test').Locator;

    await test.step('Navigate to https://the-internet.herokuapp.com/svg and click #bar-apples.', async () => {
      await page.goto('/svg');
      apples = page.locator('#bar-apples');
      bananas = page.locator('#bar-bananas');
      circle = page.locator('#toggle-circle');
      label = page.locator('#circle-label');
      result = page.locator('#result');

      await apples.click();

      // expect: #result reads 'Selected Apples: 120' and #bar-apples fill is '#f55524'.
      await expect(result).toHaveText('Selected Apples: 120');
      await expect(apples).toHaveAttribute('fill', '#f55524');
    });

    await test.step('Click #toggle-circle.', async () => {
      await circle.click();

      // expect: #result reads 'Circle is red'.
      await expect(result).toHaveText('Circle is red');

      // expect: #toggle-circle fill is '#961001' and #circle-label text is 'Clicked'.
      await expect(circle).toHaveAttribute('fill', '#961001');
      await expect(label).toHaveText('Clicked');

      // expect: #bar-apples fill remains '#f55524' (circle click does not clear bar selection).
      await expect(apples).toHaveAttribute('fill', '#f55524');
    });

    await test.step('Click #bar-bananas.', async () => {
      await bananas.click();

      // expect: #result reads 'Selected Bananas: 180'.
      await expect(result).toHaveText('Selected Bananas: 180');

      // expect: #bar-bananas fill is '#f55524' and #bar-apples is reset to '#334bc3'.
      await expect(bananas).toHaveAttribute('fill', '#f55524');
      await expect(apples).toHaveAttribute('fill', '#334bc3');

      // expect: #toggle-circle fill remains '#961001' (bar click does not reset circle state).
      await expect(circle).toHaveAttribute('fill', '#961001');
    });
  });
});
