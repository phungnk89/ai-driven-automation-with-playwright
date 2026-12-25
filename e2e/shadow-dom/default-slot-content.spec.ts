// spec: specs/shadow-dom.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Shadow DOM Component', () => {
  test('Default Slot Content', async ({ page }) => {
    // 1. Navigate to https://the-internet.herokuapp.com/shadowdom.
    await page.goto('/shadowdom');

    // 2. Remove all light-DOM children from the first <my-paragraph> element to leave its named slot unassigned.
    await page
      .locator('my-paragraph')
      .first()
      .evaluate((element) => element.replaceChildren());

    // 3. Verify the component renders its fallback text "My default text".
    await expect(page.getByText('My default text').first()).toBeVisible();
  });
});
