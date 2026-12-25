// spec: specs/shadow-dom.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Shadow DOM Component', () => {
  test('Text Injection (Span)', async ({ page }) => {
    // 1. Navigate to https://the-internet.herokuapp.com/shadowdom.
    await page.goto('/shadowdom');

    // 2. Verify the <p> rendered inside the component's shadow root contains "Let's have some different text!" from the slotted span.
    await expect(page.locator('my-paragraph').first().locator('span[slot="my-text"]')).toHaveText(
      "Let's have some different text!",
    );
  });
});
