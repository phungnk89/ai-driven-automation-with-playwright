// spec: specs/shadow-dom.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Shadow DOM Component', () => {
  test('Malformed HTML', async ({ page }) => {
    // 1. Navigate to https://the-internet.herokuapp.com/shadowdom.
    await page.goto('/shadowdom');

    // 2. Inject an unclosed <span> and <strong> into the first component's "my-text" slot.
    await page
      .locator('my-paragraph')
      .first()
      .evaluate((element) => {
        element.innerHTML = '<span slot="my-text"><strong>Malformed but recovered';
      });

    // 3. Verify the browser recovers the malformed markup, renders the text, and keeps the component's shadow-root paragraph visible.
    await expect(page.getByText('Malformed but recovered')).toBeVisible();
    await expect(page.locator('my-paragraph').first().locator('p')).toBeVisible();
  });
});
