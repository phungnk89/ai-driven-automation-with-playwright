// spec: specs/shadow-dom.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Shadow DOM Component', () => {
  test('Default Slot Content', async ({ page }) => {
    await test.step('Navigate to https://the-internet.herokuapp.com/shadowdom.', async () => {
      await page.goto('/shadowdom');
    });

    await test.step('Remove all light-DOM children from the first <my-paragraph> element to leave its named slot unassigned.', async () => {
      await page
        .locator('my-paragraph')
        .first()
        .evaluate((element) => element.replaceChildren());
    });

    await test.step('Verify the component renders its fallback text "My default text".', async () => {
      await expect(page.getByText('My default text').first()).toBeVisible();
    });
  });
});
