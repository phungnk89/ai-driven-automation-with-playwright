// spec: specs/multiple-dropdown.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Programmatic and keyboard selection', () => {
  test('Keyboard navigation selects and extends options', async ({ page }) => {
    // 1. Navigate to /multiple_dropdown, focus `#multiple-dropdown` and press `ArrowDown`.
    await page.goto('/multiple_dropdown');
    const select = page.locator('#multiple-dropdown');
    const selectedValues = () =>
      select.evaluate((el) => [...(el as HTMLSelectElement).selectedOptions].map((o) => o.value));
    const attrValues = () =>
      select.evaluate((el) =>
        [...(el as HTMLSelectElement).options]
          .filter((o) => o.hasAttribute('selected'))
          .map((o) => o.value),
      );

    await select.focus();
    await select.press('ArrowDown');

    // expect: Selected values are ['1'] and option 1 has the `selected` attribute.
    expect(await selectedValues()).toEqual(['1']);
    expect(await attrValues()).toEqual(['1']);

    // 2. Press `Shift+ArrowDown`.
    await select.press('Shift+ArrowDown');

    // expect: Selected values are ['1','2'] and options 1 and 2 have the `selected` attribute.
    expect(await selectedValues()).toEqual(['1', '2']);
    expect(await attrValues()).toEqual(['1', '2']);

    // 3. Press `Home`.
    await select.press('Home');

    // expect: Selection collapses to ['1'] only, with only option 1 carrying the `selected` attribute.
    expect(await selectedValues()).toEqual(['1']);
    expect(await attrValues()).toEqual(['1']);

    // 4. Press `Shift+End`.
    await select.press('Shift+End');

    // expect: Selected values are ['1','2','3','4'] and all four options have the `selected` attribute.
    expect(await selectedValues()).toEqual(['1', '2', '3', '4']);
    expect(await attrValues()).toEqual(['1', '2', '3', '4']);

    // 5. Reload the page, focus `#multiple-dropdown` and press `ArrowDown` twice.
    await page.reload();
    await select.focus();
    await select.press('ArrowDown');
    await select.press('ArrowDown');

    // expect: Only ['2'] is selected after the second ArrowDown (single-selection movement).
    expect(await selectedValues()).toEqual(['2']);

    // expect: `value` is '2' and `selectedIndex` is 1.
    expect(await select.evaluate((el) => (el as HTMLSelectElement).value)).toBe('2');
    expect(await select.evaluate((el) => (el as HTMLSelectElement).selectedIndex)).toBe(1);
  });
});
