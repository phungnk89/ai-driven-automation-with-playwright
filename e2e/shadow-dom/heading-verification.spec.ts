// spec: specs/shadow-dom.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Shadow DOM Component', () => {
  test('Heading Verification', async ({ page }) => {
    await test.step('Navigate to https://the-internet.herokuapp.com/shadowdom.', async () => {
      await page.goto('/shadowdom');
    });

    await test.step('Verify the main heading "Simple template" is visible.', async () => {
      await expect(page.getByRole('heading', { name: 'Simple template' })).toBeVisible();
    });
  });
});
