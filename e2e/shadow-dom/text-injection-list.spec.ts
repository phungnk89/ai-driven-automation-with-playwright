// spec: specs/shadow-dom.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Shadow DOM Component', () => {
  test('Text Injection (List)', async ({ page }) => {
    await test.step('Navigate to https://the-internet.herokuapp.com/shadowdom.', async () => {
      await page.goto('/shadowdom');
    });

    await test.step('Verify the list rendered in the component contains the items "Let\'s have some different text!" and "In a list!".', async () => {
      await expect(page.locator('body')).toMatchAriaSnapshot(`
        - list:
          - listitem: "Let's have some different text!"
          - listitem: "In a list!"
      `);
    });
  });
});
