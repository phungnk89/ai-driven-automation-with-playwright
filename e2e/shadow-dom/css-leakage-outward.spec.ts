// spec: specs/shadow-dom.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Shadow DOM Component', () => {
  test('CSS Leakage (Outward)', async ({ page }) => {
    await test.step('Navigate to https://the-internet.herokuapp.com/shadowdom.', async () => {
      await page.goto('/shadowdom');
    });

    await test.step('Add a document-level CSS rule that aggressively styles ordinary paragraphs.', async () => {
      await page.addStyleTag({
        content:
          'p { color: rgb(255, 0, 0) !important; background-color: rgb(255, 255, 0) !important; }',
      });
    });

    await test.step("Verify the first component's shadow-root paragraph retains its encapsulated white text and #666 background.", async () => {
      const paragraph = page.locator('my-paragraph').first().locator('p');
      await expect(paragraph).toHaveCSS('color', 'rgb(255, 255, 255)');
      await expect(paragraph).toHaveCSS('background-color', 'rgb(102, 102, 102)');
    });
  });
});
