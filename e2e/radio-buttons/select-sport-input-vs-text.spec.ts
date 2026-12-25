// spec: specs/radio-buttons.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Initial state and pointer selection', () => {
  test('Sport selection requires the radio input; adjacent text is not a label', async ({
    page,
  }) => {
    let result: import('@playwright/test').Locator;
    let form: import('@playwright/test').Locator;
    let football: import('@playwright/test').Locator;
    let tennis: import('@playwright/test').Locator;
    let hockey: import('@playwright/test').Locator;

    await test.step('Navigate to /radio_buttons.', async () => {
      await page.goto('/radio_buttons');
      result = page.locator('#result');
      form = page.locator('form#radio-buttons');
      football = page.locator('input[name="sport"][value="football"]');
      tennis = page.locator('input[name="sport"][value="tennis"]');
      hockey = page.locator('input[name="sport"][value="hockey"]');

      // expect: No sport radio is checked and #result is Color: blue, Sport: none.
      await expect(form.locator('input[name="sport"]:checked')).toHaveCount(0);
      await expect(result).toHaveText('Color: blue, Sport: none');
    });

    await test.step('Click the Football input input[name="sport"][value="football"].', async () => {
      await football.click();

      // expect: Football is checked; Tennis and Hockey are not checked and Hockey stays disabled.
      await expect(football).toBeChecked();
      await expect(tennis).not.toBeChecked();
      await expect(hockey).not.toBeChecked();
      await expect(hockey).toBeDisabled();

      // expect: Exactly one sport radio is checked.
      await expect(form.locator('input[name="sport"]:checked')).toHaveCount(1);

      // expect: #result becomes Color: blue, Sport: football.
      await expect(result).toHaveText('Color: blue, Sport: football');
    });

    await test.step('Click the Tennis input input[name="sport"][value="tennis"].', async () => {
      await tennis.click();

      // expect: Tennis is checked; Football is unchecked.
      await expect(tennis).toBeChecked();
      await expect(football).not.toBeChecked();

      // expect: Exactly one sport radio is checked.
      await expect(form.locator('input[name="sport"]:checked')).toHaveCount(1);

      // expect: #result becomes Color: blue, Sport: tennis.
      await expect(result).toHaveText('Color: blue, Sport: tennis');
    });

    await test.step('Click the visible text "Football" beside the sport inputs (the text node only, not the input).', async () => {
      const point = await page.evaluate(() => {
        const fieldset = document.querySelector('form#radio-buttons fieldset:nth-of-type(2)');
        if (!fieldset) return null;
        const walker = document.createTreeWalker(fieldset, NodeFilter.SHOW_TEXT);
        let node = walker.nextNode();
        while (node) {
          const text = node.textContent ?? '';
          const index = text.indexOf('Football');
          if (index !== -1) {
            const range = document.createRange();
            range.setStart(node, index);
            range.setEnd(node, index + 'Football'.length);
            const rect = range.getBoundingClientRect();
            return { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 };
          }
          node = walker.nextNode();
        }
        return null;
      });
      if (!point) throw new Error('Football text not found');
      await page.mouse.click(point.x, point.y);

      // expect: The Football radio remains unchecked (clicking the text does not toggle it).
      await expect(football).not.toBeChecked();

      // expect: Tennis remains checked and #result remains Color: blue, Sport: tennis.
      await expect(tennis).toBeChecked();
      await expect(result).toHaveText('Color: blue, Sport: tennis');
    });
  });
});
