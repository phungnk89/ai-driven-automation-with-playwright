// spec: specs/shadow-dom.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Shadow DOM Component', () => {
  test('Complex Nested HTML', async ({ page }) => {
    // 1. Navigate to https://the-internet.herokuapp.com/shadowdom.
    await page.goto('/shadowdom');

    // 2. Replace the first component's light-DOM child with deeply nested HTML assigned to the "my-text" slot.
    await page
      .locator('my-paragraph')
      .first()
      .evaluate((element) => {
        element.innerHTML =
          '<div slot="my-text"><section><span>Deeply nested slot text</span></section></div>';
      });

    // 3. Verify the nested text remains visible inside the component and the nested section/span structure is retained.
    await expect(page.getByText('Deeply nested slot text')).toBeVisible();
    await expect(page.locator('my-paragraph').first().locator('section span')).toHaveText(
      'Deeply nested slot text',
    );
  });
});
