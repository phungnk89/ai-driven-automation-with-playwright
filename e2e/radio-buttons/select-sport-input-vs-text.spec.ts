// spec: specs/radio-buttons.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Initial state and pointer selection', () => {
  test('Sport selection requires the radio input; adjacent text is not a label', async ({
    page,
  }) => {
    // 1. Navigate to /radio_buttons.
    await page.goto('/radio_buttons');
    const result = page.locator('#result');
    const form = page.locator('form#radio-buttons');
    const football = page.locator('input[name="sport"][value="football"]');
    const tennis = page.locator('input[name="sport"][value="tennis"]');
    const hockey = page.locator('input[name="sport"][value="hockey"]');

    // expect: No sport radio is checked and #result is Color: blue, Sport: none.
    await expect(form.locator('input[name="sport"]:checked')).toHaveCount(0);
    await expect(result).toHaveText('Color: blue, Sport: none');

    // 2. Click the Football input input[name="sport"][value="football"].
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

    // 3. Click the Tennis input input[name="sport"][value="tennis"].
    await tennis.click();

    // expect: Tennis is checked; Football is unchecked.
    await expect(tennis).toBeChecked();
    await expect(football).not.toBeChecked();

    // expect: Exactly one sport radio is checked.
    await expect(form.locator('input[name="sport"]:checked')).toHaveCount(1);

    // expect: #result becomes Color: blue, Sport: tennis.
    await expect(result).toHaveText('Color: blue, Sport: tennis');

    // 4. Click the visible text "Football" beside the sport inputs (the text node only, not the input).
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
