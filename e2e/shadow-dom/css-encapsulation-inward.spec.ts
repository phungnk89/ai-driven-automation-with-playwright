// spec: specs/shadow-dom.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Shadow DOM Component', () => {
  test('CSS Encapsulation (Inward)', async ({ page }) => {
    let paragraph: import('@playwright/test').Locator;

    await test.step('Navigate to https://the-internet.herokuapp.com/shadowdom.', async () => {
      await page.goto('/shadowdom');
    });

    await test.step("Read the computed color and background-color of the first component's shadow-root paragraph.", async () => {
      paragraph = page.locator('my-paragraph').first().locator('p');
    });

    await test.step('Verify the computed styles are white text and #666 background.', async () => {
      await expect(paragraph).toHaveCSS('color', 'rgb(255, 255, 255)');
      await expect(paragraph).toHaveCSS('background-color', 'rgb(102, 102, 102)');
    });
  });
});
