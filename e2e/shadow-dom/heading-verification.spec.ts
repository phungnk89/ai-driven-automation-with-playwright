// spec: specs/shadow-dom.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Shadow DOM Component', () => {
  test('Heading Verification', async ({ page }) => {
    // 1. Navigate to https://the-internet.herokuapp.com/shadowdom.
    await page.goto('/shadowdom');

    // 2. Verify the main heading "Simple template" is visible.
    await expect(page.getByRole('heading', { name: 'Simple template' })).toBeVisible();
  });
});
