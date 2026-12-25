// spec: specs/multiple-dropdown.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Mouse selection', () => {
  test('Meta (Cmd) clicks add to and toggle the multi-selection', async ({ page }) => {
    // 1. Navigate to /multiple_dropdown and click 'Option 2'.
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

    await select.locator('option[value="2"]').click();

    // expect: Selected values are ['2'].
    expect(await selectedValues()).toEqual(['2']);

    // 2. Meta-click 'Option 3' (`click({ modifiers: ['Meta'] })`).
    await select.locator('option[value="3"]').click({ modifiers: ['Meta'] });

    // expect: Selected values are ['2','3'] in DOM order.
    expect(await selectedValues()).toEqual(['2', '3']);

    // expect: Options 2 and 3 both have the `selected` attribute; options 1 and 4 do not.
    expect(await attrValues()).toEqual(['2', '3']);

    // expect: `select.value` is '2' (first selected in DOM order).
    expect(await select.evaluate((el) => (el as HTMLSelectElement).value)).toBe('2');

    // 3. Meta-click 'Option 2' again.
    await select.locator('option[value="2"]').click({ modifiers: ['Meta'] });

    // expect: Option 2 is deselected, leaving selected values ['3'].
    expect(await selectedValues()).toEqual(['3']);

    // expect: Only option 3 has the `selected` attribute.
    expect(await attrValues()).toEqual(['3']);

    // 4. Reload the page, click 'Option 1', then Meta-click 'Option 1' again.
    await page.reload();
    await select.locator('option[value="1"]').click();

    // expect: After the plain click, selected values are ['1'].
    expect(await selectedValues()).toEqual(['1']);

    await select.locator('option[value="1"]').click({ modifiers: ['Meta'] });

    // expect: After the Meta-click, all options are deselected: selected values [], `value` is '', `selectedIndex` is -1, and no option has the `selected` attribute.
    expect(await selectedValues()).toEqual([]);
    expect(await select.evaluate((el) => (el as HTMLSelectElement).value)).toBe('');
    expect(await select.evaluate((el) => (el as HTMLSelectElement).selectedIndex)).toBe(-1);
    expect(await attrValues()).toEqual([]);
  });
});
