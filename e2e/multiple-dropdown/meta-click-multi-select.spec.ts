// spec: specs/multiple-dropdown.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Mouse selection', () => {
  test('Meta (Cmd) clicks add to and toggle the multi-selection', async ({ page }) => {
    let select: import('@playwright/test').Locator;
    let selectedValues: () => Promise<string[]>;
    let attrValues: () => Promise<string[]>;

    await test.step("Navigate to /multiple_dropdown and click 'Option 2'.", async () => {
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

      await select.locator('option[value="2"]').click();

      // expect: Selected values are ['2'].
      expect(await selectedValues()).toEqual(['2']);
    });

    await test.step("Meta-click 'Option 3' (`click({ modifiers: ['Meta'] })`).", async () => {
      await select.locator('option[value="3"]').click({ modifiers: ['Meta'] });

      // expect: Selected values are ['2','3'] in DOM order.
      expect(await selectedValues()).toEqual(['2', '3']);

      // expect: Options 2 and 3 both have the `selected` attribute; options 1 and 4 do not.
      expect(await attrValues()).toEqual(['2', '3']);

      // expect: `select.value` is '2' (first selected in DOM order).
      expect(await select.evaluate((el) => (el as HTMLSelectElement).value)).toBe('2');
    });

    await test.step("Meta-click 'Option 2' again.", async () => {
      await select.locator('option[value="2"]').click({ modifiers: ['Meta'] });

      // expect: Option 2 is deselected, leaving selected values ['3'].
      expect(await selectedValues()).toEqual(['3']);

      // expect: Only option 3 has the `selected` attribute.
      expect(await attrValues()).toEqual(['3']);
    });

    await test.step("Reload the page, click 'Option 1', then Meta-click 'Option 1' again.", async () => {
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
});
