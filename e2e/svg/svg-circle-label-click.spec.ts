// spec: specs/svg.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('SVG', () => {
  test('Clicking the circle label area toggles the circle due to pointer-events none', async ({
    page,
  }) => {
    let label: import('@playwright/test').Locator;
    let circle: import('@playwright/test').Locator;

    await test.step('Navigate to https://the-internet.herokuapp.com/svg.', async () => {
      await page.goto('/svg');
      label = page.locator('#circle-label');
      circle = page.locator('#toggle-circle');

      // expect: #circle-label has pointer-events="none" and text 'Click me'.
      await expect(label).toHaveAttribute('pointer-events', 'none');
      await expect(label).toHaveText('Click me');

      // expect: #result reads 'Nothing selected'.
      await expect(page.locator('#result')).toHaveText('Nothing selected');
    });

    await test.step('Click #circle-label with { force: true } (the click lands on the circle underneath).', async () => {
      // eslint-disable-next-line playwright/no-force-option -- spec explicitly tests forced interaction with a disabled element
      await label.click({ force: true });

      // expect: #result reads 'Circle is red'.
      await expect(page.locator('#result')).toHaveText('Circle is red');

      // expect: #toggle-circle fill becomes '#961001'.
      await expect(circle).toHaveAttribute('fill', '#961001');

      // expect: #circle-label text becomes 'Clicked'.
      await expect(label).toHaveText('Clicked');
    });
  });
});
