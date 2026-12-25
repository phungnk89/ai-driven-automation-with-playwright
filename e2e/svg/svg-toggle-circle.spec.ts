// spec: specs/svg.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('SVG', () => {
  test('Circle click toggles colour, label, and result message', async ({ page }) => {
    // 1. Navigate to https://the-internet.herokuapp.com/svg.
    await page.goto('/svg');
    const circle = page.locator('#toggle-circle');
    const label = page.locator('#circle-label');
    const result = page.locator('#result');

    // expect: #toggle-circle fill is '#abe082', #circle-label text is 'Click me',
    // and #result reads 'Nothing selected'.
    await expect(circle).toHaveAttribute('fill', '#abe082');
    await expect(label).toHaveText('Click me');
    await expect(result).toHaveText('Nothing selected');

    // 2. Click #toggle-circle once.
    await circle.click();

    // expect: #toggle-circle fill becomes '#961001'.
    await expect(circle).toHaveAttribute('fill', '#961001');

    // expect: #circle-label text becomes 'Clicked'.
    await expect(label).toHaveText('Clicked');

    // expect: #result reads 'Circle is red'.
    await expect(result).toHaveText('Circle is red');

    // 3. Click #toggle-circle a second time.
    await circle.click();

    // expect: #toggle-circle fill returns to '#abe082'.
    await expect(circle).toHaveAttribute('fill', '#abe082');

    // expect: #circle-label text returns to 'Click me'.
    await expect(label).toHaveText('Click me');

    // expect: #result reads 'Circle is green'.
    await expect(result).toHaveText('Circle is green');

    // 4. Click #toggle-circle a third time.
    await circle.click();

    // expect: #toggle-circle fill is '#961001', #circle-label text is 'Clicked',
    // and #result reads 'Circle is red'.
    await expect(circle).toHaveAttribute('fill', '#961001');
    await expect(label).toHaveText('Clicked');
    await expect(result).toHaveText('Circle is red');
  });
});
