// spec: specs/shadow-dom.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Shadow DOM Component', () => {
  test('CSS Leakage (Inward)', async ({ page }) => {
    await test.step('Navigate to https://the-internet.herokuapp.com/shadowdom.', async () => {
      await page.goto('/shadowdom');
    });

    await test.step("Replace the first component's slotted content with a light-DOM paragraph styled red with a yellow background.", async () => {
      await page
        .locator('my-paragraph')
        .first()
        .evaluate((element) => {
          element.innerHTML =
            '<p slot="my-text" style="color: rgb(255, 0, 0); background-color: rgb(255, 255, 0);">Light DOM text</p>';
        });
    });

    await test.step('Verify the slotted paragraph has its conflicting styles while the shadow-root paragraph retains white text and a #666...', async () => {
      const slottedParagraph = page.locator('my-paragraph').first().locator('p[slot="my-text"]');
      const shadowParagraph = page.locator('my-paragraph').first().locator('p:not([slot])');
      await expect(slottedParagraph).toHaveCSS('color', 'rgb(255, 0, 0)');
      await expect(slottedParagraph).toHaveCSS('background-color', 'rgb(255, 255, 0)');
      await expect(shadowParagraph).toHaveCSS('color', 'rgb(255, 255, 255)');
      await expect(shadowParagraph).toHaveCSS('background-color', 'rgb(102, 102, 102)');
    });
  });
});
