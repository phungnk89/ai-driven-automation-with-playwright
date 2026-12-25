// spec: specs/shadow-dom.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Shadow DOM Component', () => {
  test('Shadow Root Existence', async ({ page }) => {
    await test.step('Navigate to https://the-internet.herokuapp.com/shadowdom.', async () => {
      await page.goto('/shadowdom');
    });

    await test.step('Inspect the <my-paragraph> element and verify it has an open, non-null shadowRoot.', async () => {
      await expect(
        page
          .locator('my-paragraph')
          .first()
          .evaluate((element) => element.shadowRoot?.mode),
      ).resolves.toBe('open');
    });
  });
});
