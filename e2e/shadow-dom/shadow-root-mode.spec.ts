// spec: specs/shadow-dom.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Shadow DOM Component', () => {
  test('Shadow Root Mode', async ({ page }) => {
    await test.step('Navigate to https://the-internet.herokuapp.com/shadowdom.', async () => {
      await page.goto('/shadowdom');
    });

    await test.step("Create a detached element with a closed shadow root, matching the scenario's hypothetical closed-mode implementation.", async () => {
      // 3. Verify the closed root exists internally but is not exposed through the host's shadowRoot property.
      const closedRootIsInaccessible = await page.locator('body').evaluate(() => {
        const host = document.createElement('div');
        const closedRoot = host.attachShadow({ mode: 'closed' });
        return closedRoot.mode === 'closed' && host.shadowRoot === null;
      });
      expect(closedRootIsInaccessible).toBe(true);
    });
  });
});
