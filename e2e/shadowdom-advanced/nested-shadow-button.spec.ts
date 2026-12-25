// spec: specs/shadowdom-advanced.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Nested open shadow roots', () => {
  test('Clicking the nested inner shadow button updates the result', async ({ page }) => {
    await test.step("Navigate to /shadowdom_advanced and click the 'Click me' button in the inner shadow root.", async () => {
      await page.goto('/shadowdom_advanced');
      const button = page.getByRole('button', { name: 'Click me' });
      await expect(button).toBeVisible();
      await button.click();

      // expect: #nested-result text becomes 'You clicked the button in the inner shadow root'.
      await expect(page.locator('#nested-result')).toHaveText(
        'You clicked the button in the inner shadow root',
      );

      // expect: The button text remains 'Click me'.
      await expect(button).toHaveText('Click me');

      // expect: document.querySelector('#inner-button') is still null at the document level, proving the button lives in a shadow tree.
      expect(await page.evaluate(() => document.querySelector('#inner-button'))).toBeNull();
    });

    await test.step('Traverse both open shadow roots explicitly.', async () => {
      const roots = await page.evaluate(() => {
        const outer = document.getElementById('outer-card');
        const outerRoot = outer?.shadowRoot ?? null;
        const inner = outerRoot?.querySelector('inner-card') ?? null;
        const innerRoot = inner?.shadowRoot ?? null;
        const innerButton = innerRoot?.querySelector('#inner-button') ?? null;
        return {
          outerRootExists: outerRoot !== null,
          innerButtonExists: innerButton !== null,
          innerButtonText: innerButton?.textContent?.trim() ?? null,
          outerText: outerRoot?.textContent ?? '',
          innerText: innerRoot?.textContent ?? '',
        };
      });

      // expect: document.getElementById('outer-card').shadowRoot is non-null.
      expect(roots.outerRootExists).toBe(true);

      // expect: outer-card.shadowRoot.querySelector('inner-card').shadowRoot.querySelector('#inner-button') is the clicked button.
      expect(roots.innerButtonExists).toBe(true);
      expect(roots.innerButtonText).toBe('Click me');

      // expect: The outer shadow root text contains 'Outer shadow root' and the inner root text contains 'Inner shadow root'.
      expect(roots.outerText).toContain('Outer shadow root');
      expect(roots.innerText).toContain('Inner shadow root');
    });
  });
});
