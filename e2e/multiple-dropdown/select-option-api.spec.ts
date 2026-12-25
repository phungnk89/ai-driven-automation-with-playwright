// spec: specs/multiple-dropdown.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Programmatic and keyboard selection', () => {
  test('selectOption by value and label supports multi-select and clearing', async ({ page }) => {
    let select: import('@playwright/test').Locator;
    let selectedValues: () => Promise<string[]>;
    let attrValues: () => Promise<string[]>;

    await test.step("Navigate to /multiple_dropdown and call `selectOption(['1','3'])` on `#multiple-dropdown`.", async () => {
      await page.goto('/multiple_dropdown');
      select = page.locator('#multiple-dropdown');
      selectedValues = () =>
        select.evaluate((el) => [...(el as HTMLSelectElement).selectedOptions].map((o) => o.value));
      attrValues = () =>
        select.evaluate((el) =>
          [...(el as HTMLSelectElement).options]
            .filter((o) => o.hasAttribute('selected'))
            .map((o) => o.value),
        );

      await select.selectOption(['1', '3']);

      // expect: Selected values are ['1','3']; options 1 and 3 have the `selected` attribute.
      expect(await selectedValues()).toEqual(['1', '3']);
      expect(await attrValues()).toEqual(['1', '3']);

      // expect: `value` is '1', `selectedIndex` is 0 and `selectedOptions.length` is 2.
      expect(await select.evaluate((el) => (el as HTMLSelectElement).value)).toBe('1');
      expect(await select.evaluate((el) => (el as HTMLSelectElement).selectedIndex)).toBe(0);
      expect(await select.evaluate((el) => (el as HTMLSelectElement).selectedOptions.length)).toBe(
        2,
      );
    });

    await test.step("Call `selectOption([{ label: 'Option 2' }, { label: 'Option 4' }])`.", async () => {
      await select.selectOption([{ label: 'Option 2' }, { label: 'Option 4' }]);

      // expect: The previous selection is replaced: selected values are ['2','4'].
      expect(await selectedValues()).toEqual(['2', '4']);

      // expect: Only options 2 and 4 have the `selected` attribute, and `value` is '2'.
      expect(await attrValues()).toEqual(['2', '4']);
      expect(await select.evaluate((el) => (el as HTMLSelectElement).value)).toBe('2');
    });

    await test.step('Call `selectOption([])`.', async () => {
      await select.selectOption([]);

      // expect: All options are deselected: selected values [], `value` '', `selectedIndex` -1.
      expect(await selectedValues()).toEqual([]);
      expect(await select.evaluate((el) => (el as HTMLSelectElement).value)).toBe('');
      expect(await select.evaluate((el) => (el as HTMLSelectElement).selectedIndex)).toBe(-1);

      // expect: No option has the `selected` attribute.
      expect(await attrValues()).toEqual([]);
    });

    await test.step("Call `selectOption(['4','1'])`.", async () => {
      await select.selectOption(['4', '1']);

      // expect: Selected values are in DOM order ['1','4'] (not request order).
      expect(await selectedValues()).toEqual(['1', '4']);

      // expect: `value` is '1' (first selected option) and `selectedIndex` is 0.
      expect(await select.evaluate((el) => (el as HTMLSelectElement).value)).toBe('1');
      expect(await select.evaluate((el) => (el as HTMLSelectElement).selectedIndex)).toBe(0);
    });
  });
});
