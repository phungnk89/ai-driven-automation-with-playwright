// spec: specs/shadow-dom.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Shadow DOM Component', () => {
  test('Text Injection (List)', async ({ page }) => {
    // 1. Navigate to https://the-internet.herokuapp.com/shadowdom.
    await page.goto('/shadowdom');

    // 2. Verify the list rendered in the component contains the items "Let's have some different text!" and "In a list!".
    await expect(page.locator('body')).toMatchAriaSnapshot(`
      - list:
        - listitem: "Let's have some different text!"
        - listitem: "In a list!"
    `);
  });
});
