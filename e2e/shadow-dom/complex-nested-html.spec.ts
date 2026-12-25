// spec: specs/shadow-dom.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Shadow DOM Component', () => {
  test('Complex Nested HTML', async ({ page }) => {
    await test.step('Navigate to https://the-internet.herokuapp.com/shadowdom.', async () => {
      await page.goto('/shadowdom');
    });

    await test.step('Replace the first component\'s light-DOM child with deeply nested HTML assigned to the "my-text" slot.', async () => {
      await page
        .locator('my-paragraph')
        .first()
        .evaluate((element) => {
          element.innerHTML =
            '<div slot="my-text"><section><span>Deeply nested slot text</span></section></div>';
        });
    });

    await test.step('Verify the nested text remains visible inside the component and the nested section/span structure is retained.', async () => {
      await expect(page.getByText('Deeply nested slot text')).toBeVisible();
      await expect(page.locator('my-paragraph').first().locator('section span')).toHaveText(
        'Deeply nested slot text',
      );
    });
  });
});
