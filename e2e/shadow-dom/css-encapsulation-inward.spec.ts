// spec: specs/shadow-dom.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Shadow DOM Component', () => {
  test('CSS Encapsulation (Inward)', async ({ page }) => {
    // 1. Navigate to https://the-internet.herokuapp.com/shadowdom.
    await page.goto('/shadowdom');

    // 2. Read the computed color and background-color of the first component's shadow-root paragraph.
    const paragraph = page.locator('my-paragraph').first().locator('p');

    // 3. Verify the computed styles are white text and #666 background.
    await expect(paragraph).toHaveCSS('color', 'rgb(255, 255, 255)');
    await expect(paragraph).toHaveCSS('background-color', 'rgb(102, 102, 102)');
  });
});
