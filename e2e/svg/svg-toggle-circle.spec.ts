// spec: specs/svg.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('SVG', () => {
  test('Circle click toggles colour, label, and result message', async ({ page }) => {
    let circle: import('@playwright/test').Locator;
    let label: import('@playwright/test').Locator;
    let result: import('@playwright/test').Locator;

    await test.step('Navigate to https://the-internet.herokuapp.com/svg.', async () => {
      await page.goto('/svg');
      circle = page.locator('#toggle-circle');
      label = page.locator('#circle-label');
      result = page.locator('#result');

      // expect: #toggle-circle fill is '#abe082', #circle-label text is 'Click me',
      // and #result reads 'Nothing selected'.
      await expect(circle).toHaveAttribute('fill', '#abe082');
      await expect(label).toHaveText('Click me');
      await expect(result).toHaveText('Nothing selected');
    });

    await test.step('Click #toggle-circle once.', async () => {
      await circle.click();

      // expect: #toggle-circle fill becomes '#961001'.
      await expect(circle).toHaveAttribute('fill', '#961001');

      // expect: #circle-label text becomes 'Clicked'.
      await expect(label).toHaveText('Clicked');

      // expect: #result reads 'Circle is red'.
      await expect(result).toHaveText('Circle is red');
    });

    await test.step('Click #toggle-circle a second time.', async () => {
      await circle.click();

      // expect: #toggle-circle fill returns to '#abe082'.
      await expect(circle).toHaveAttribute('fill', '#abe082');

      // expect: #circle-label text returns to 'Click me'.
      await expect(label).toHaveText('Click me');

      // expect: #result reads 'Circle is green'.
      await expect(result).toHaveText('Circle is green');
    });

    await test.step('Click #toggle-circle a third time.', async () => {
      await circle.click();

      // expect: #toggle-circle fill is '#961001', #circle-label text is 'Clicked',
      // and #result reads 'Circle is red'.
      await expect(circle).toHaveAttribute('fill', '#961001');
      await expect(label).toHaveText('Clicked');
      await expect(result).toHaveText('Circle is red');
    });
  });
});
