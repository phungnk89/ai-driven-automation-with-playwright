// spec: specs/shadow-dom.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Shadow DOM Component', () => {
  test('Large Content Volume', async ({ page }) => {
    let largeText: string;

    await test.step('Navigate to https://the-internet.herokuapp.com/shadowdom.', async () => {
      await page.goto('/shadowdom');
    });

    await test.step("Replace the first component's slotted content with a large block of text (1,000 repetitions of a phrase).", async () => {
      largeText = 'Large content block. '.repeat(1000);
      await page
        .locator('my-paragraph')
        .first()
        .evaluate((element, text) => {
          element.innerHTML = `<span slot="my-text">${text}</span>`;
        }, largeText);
    });

    await test.step('Verify the large text is rendered with the expected length and the document has no horizontal overflow.', async () => {
      const slottedText = page.locator('my-paragraph').first().locator('[slot="my-text"]');
      await expect(slottedText).toBeVisible();
      await expect(slottedText).toHaveText(largeText);
      const { scrollWidth, clientWidth } = await page.locator('html').evaluate((element) => ({
        scrollWidth: element.scrollWidth,
        clientWidth: element.clientWidth,
      }));
      expect(scrollWidth).toBeLessThanOrEqual(clientWidth);
    });
  });
});
