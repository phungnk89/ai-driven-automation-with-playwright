// spec: specs/shadow-dom.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Shadow DOM Component', () => {
  test('CSS Leakage (Outward)', async ({ page }) => {
    // 1. Navigate to https://the-internet.herokuapp.com/shadowdom.
    await page.goto('/shadowdom');

    // 2. Add a document-level CSS rule that aggressively styles ordinary paragraphs.
    await page.addStyleTag({
      content:
        'p { color: rgb(255, 0, 0) !important; background-color: rgb(255, 255, 0) !important; }',
    });

    // 3. Verify the first component's shadow-root paragraph retains its encapsulated white text and #666 background.
    const paragraph = page.locator('my-paragraph').first().locator('p');
    await expect(paragraph).toHaveCSS('color', 'rgb(255, 255, 255)');
    await expect(paragraph).toHaveCSS('background-color', 'rgb(102, 102, 102)');
  });
});
