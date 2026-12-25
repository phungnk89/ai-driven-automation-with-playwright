// spec: specs/shadow-dom.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Shadow DOM Component', () => {
  test('Shadow Root Existence', async ({ page }) => {
    // 1. Navigate to https://the-internet.herokuapp.com/shadowdom.
    await page.goto('/shadowdom');

    // 2. Inspect the <my-paragraph> element and verify it has an open, non-null shadowRoot.
    await expect(
      page
        .locator('my-paragraph')
        .first()
        .evaluate((element) => element.shadowRoot?.mode),
    ).resolves.toBe('open');
  });
});
