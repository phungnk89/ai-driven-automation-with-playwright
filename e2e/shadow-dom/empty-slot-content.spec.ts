// spec: specs/shadow-dom.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Shadow DOM Component', () => {
  test('Empty Slot Content', async ({ page }) => {
    await test.step('Navigate to https://the-internet.herokuapp.com/shadowdom.', async () => {
      await page.goto('/shadowdom');
    });

    await test.step('Replace the first component\'s slotted content with an empty span assigned to "my-text".', async () => {
      await page
        .locator('my-paragraph')
        .first()
        .evaluate((element) => {
          element.innerHTML = '<span slot="my-text"></span>';
        });
    });

    await test.step('Verify the empty assigned slot does not show the fallback text, and the shadow paragraph contains no rendered text.', async () => {
      const renderedParagraphText = await page
        .locator('my-paragraph')
        .first()
        .locator('p')
        .evaluate((element) => (element as HTMLElement).innerText);
      expect(renderedParagraphText).toBe('');
    });
  });
});
