// spec: specs/radio-buttons.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Initial state and pointer selection', () => {
  test('Disabled Hockey cannot be selected and clicking its text does nothing', async ({
    page,
  }) => {
    let result: import('@playwright/test').Locator;
    let form: import('@playwright/test').Locator;
    let hockey: import('@playwright/test').Locator;

    await test.step('Navigate to /radio_buttons.', async () => {
      await page.goto('/radio_buttons');
      result = page.locator('#result');
      form = page.locator('form#radio-buttons');
      hockey = page.locator('input[name="sport"][value="hockey"]');

      // expect: input[name="sport"][value="hockey"] is disabled (isDisabled() is true and it matches :disabled).
      await expect(hockey).toBeDisabled();
      await expect(hockey).toBeDisabled();
      await expect(page.locator('input[name="sport"][value="hockey"]:disabled')).toHaveCount(1);

      // expect: #result is Color: blue, Sport: none; no sport radio is checked.
      await expect(result).toHaveText('Color: blue, Sport: none');
      await expect(form.locator('input[name="sport"]:checked')).toHaveCount(0);
    });

    await test.step('Attempt to click the disabled Hockey input with a short timeout (e.g. 2000 ms).', async () => {
      let clickFailed = false;
      try {
        await hockey.click({ timeout: 2000 });
      } catch {
        clickFailed = true;
      }

      // expect: The click does not complete (Playwright times out waiting for the element to be enabled).
      expect(clickFailed).toBe(true);

      // expect: Hockey remains unchecked and #result remains Color: blue, Sport: none.
      await expect(hockey).not.toBeChecked();
      await expect(result).toHaveText('Color: blue, Sport: none');
    });

    await test.step('Click the visible text "Hockey (not available)" in the sport fieldset.', async () => {
      const point = await page.evaluate(() => {
        const fieldset = document.querySelector('form#radio-buttons fieldset:nth-of-type(2)');
        if (!fieldset) return null;
        const label = 'Hockey (not available)';
        const walker = document.createTreeWalker(fieldset, NodeFilter.SHOW_TEXT);
        let node = walker.nextNode();
        while (node) {
          const text = node.textContent ?? '';
          const index = text.indexOf(label);
          if (index !== -1) {
            const range = document.createRange();
            range.setStart(node, index);
            range.setEnd(node, index + label.length);
            const rect = range.getBoundingClientRect();
            return { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 };
          }
          node = walker.nextNode();
        }
        return null;
      });
      if (!point) throw new Error('Hockey text not found');
      await page.mouse.click(point.x, point.y);

      // expect: Hockey remains unchecked and no sport radio is checked.
      await expect(hockey).not.toBeChecked();
      await expect(form.locator('input[name="sport"]:checked')).toHaveCount(0);

      // expect: #result remains Color: blue, Sport: none.
      await expect(result).toHaveText('Color: blue, Sport: none');
    });
  });
});
