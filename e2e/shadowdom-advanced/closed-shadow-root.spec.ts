// spec: specs/shadowdom-advanced.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Closed shadow root', () => {
  test('Closed shadow root is inaccessible', async ({ page }) => {
    await test.step('Navigate to /shadowdom_advanced and inspect closed-card#closed-card.', async () => {
      await page.goto('/shadowdom_advanced');
      const host = await page.evaluate(() => {
        const card = document.getElementById('closed-card');
        return {
          returnedHost: card !== null,
          shadowRootIsNull: card ? card.shadowRoot === null : false,
          innerHTML: card?.innerHTML ?? null,
          textContent: card?.textContent ?? null,
        };
      });

      // expect: closed-card.shadowRoot is null.
      expect(host.shadowRootIsNull).toBe(true);

      // expect: The host innerHTML and textContent are empty.
      expect(host.innerHTML).toBe('');
      expect(host.textContent).toBe('');

      // expect: The host element is attached to the DOM (document.getElementById('closed-card') returns it).
      expect(host.returnedHost).toBe(true);
    });

    await test.step('Try to reach the closed root content from the document and with Playwright locators.', async () => {
      // expect: document.querySelector('#closed-text') and document.querySelector('#closed-input') both return null.
      const found = await page.evaluate(() => ({
        text: document.querySelector('#closed-text') !== null,
        input: document.querySelector('#closed-input') !== null,
      }));
      expect(found.text).toBe(false);
      expect(found.input).toBe(false);

      // expect: getByPlaceholder('Closed input') matches 0 elements.
      await expect(page.getByPlaceholder('Closed input')).toHaveCount(0);

      // expect: The text 'This text is in a closed shadow root' is not visible anywhere on the page or in the accessibility snapshot.
      await expect(page.getByText('This text is in a closed shadow root')).toHaveCount(0);
      await expect(page.getByText('This text is in a closed shadow root')).toBeHidden();
      const aria = await page.locator('body').ariaSnapshot();
      expect(aria).not.toContain('This text is in a closed shadow root');
      expect(aria).not.toContain('Closed input');
    });
  });
});
