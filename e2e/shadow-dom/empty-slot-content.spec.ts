// spec: specs/shadow-dom.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Shadow DOM Component', () => {
  test('Empty Slot Content', async ({ page }) => {
    // 1. Navigate to https://the-internet.herokuapp.com/shadowdom.
    await page.goto('/shadowdom');

    // 2. Replace the first component's slotted content with an empty span assigned to "my-text".
    await page
      .locator('my-paragraph')
      .first()
      .evaluate((element) => {
        element.innerHTML = '<span slot="my-text"></span>';
      });

    // 3. Verify the empty assigned slot does not show the fallback text, and the shadow paragraph contains no rendered text.
    const renderedParagraphText = await page
      .locator('my-paragraph')
      .first()
      .locator('p')
      .evaluate((element) => (element as HTMLElement).innerText);
    expect(renderedParagraphText).toBe('');
  });
});
