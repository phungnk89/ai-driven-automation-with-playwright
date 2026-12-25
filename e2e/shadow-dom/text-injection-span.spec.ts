// spec: specs/shadow-dom.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Shadow DOM Component', () => {
  test('Text Injection (Span)', async ({ page }) => {
    await test.step('Navigate to https://the-internet.herokuapp.com/shadowdom.', async () => {
      await page.goto('/shadowdom');
    });

    await test.step('Verify the <p> rendered inside the component\'s shadow root contains "Let\'s have some different text!" from the slotte...', async () => {
      await expect(page.locator('my-paragraph').first().locator('span[slot="my-text"]')).toHaveText(
        "Let's have some different text!",
      );
    });
  });
});
