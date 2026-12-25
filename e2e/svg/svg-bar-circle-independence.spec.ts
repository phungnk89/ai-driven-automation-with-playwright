// spec: specs/svg.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('SVG', () => {
  test('Bar and circle states are independent and result reflects the last action', async ({
    page,
  }) => {
    // 1. Navigate to https://the-internet.herokuapp.com/svg and click #bar-apples.
    await page.goto('/svg');
    const apples = page.locator('#bar-apples');
    const bananas = page.locator('#bar-bananas');
    const circle = page.locator('#toggle-circle');
    const label = page.locator('#circle-label');
    const result = page.locator('#result');

    await apples.click();

    // expect: #result reads 'Selected Apples: 120' and #bar-apples fill is '#f55524'.
    await expect(result).toHaveText('Selected Apples: 120');
    await expect(apples).toHaveAttribute('fill', '#f55524');

    // 2. Click #toggle-circle.
    await circle.click();

    // expect: #result reads 'Circle is red'.
    await expect(result).toHaveText('Circle is red');

    // expect: #toggle-circle fill is '#961001' and #circle-label text is 'Clicked'.
    await expect(circle).toHaveAttribute('fill', '#961001');
    await expect(label).toHaveText('Clicked');

    // expect: #bar-apples fill remains '#f55524' (circle click does not clear bar selection).
    await expect(apples).toHaveAttribute('fill', '#f55524');

    // 3. Click #bar-bananas.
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
