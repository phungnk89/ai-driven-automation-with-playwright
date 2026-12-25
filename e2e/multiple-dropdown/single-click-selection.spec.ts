// spec: specs/multiple-dropdown.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Mouse selection', () => {
  test('Plain clicks select a single option and sync selected attributes', async ({ page }) => {
    let select: import('@playwright/test').Locator;
    let selectedValues: () => Promise<string[]>;
    let attrValues: () => Promise<string[]>;

    await test.step("Navigate to /multiple_dropdown and click option 'Option 2'.", async () => {
      await page.goto('/multiple_dropdown');
      select = page.locator('#multiple-dropdown');
      await select.locator('option[value="2"]').click();

      selectedValues = () =>
        select.evaluate((el) => [...(el as HTMLSelectElement).selectedOptions].map((o) => o.value));
      const selectedText = () =>
        select.evaluate((el) =>
          [...(el as HTMLSelectElement).selectedOptions].map((o) => o.textContent?.trim()),
        );
      attrValues = () =>
        select.evaluate((el) =>
          [...(el as HTMLSelectElement).options]
            .filter((o) => o.hasAttribute('selected'))
            .map((o) => o.value),
        );

      // expect: Selected values are ['2'] and selected option text is 'Option 2'.
      expect(await selectedValues()).toEqual(['2']);
      expect(await selectedText()).toEqual(['Option 2']);

      // expect: Only option 2 has the `selected` attribute; options 1, 3 and 4 do not.
      expect(await attrValues()).toEqual(['2']);

      // expect: `select.value` is '2' and `selectedIndex` is 1.
      expect(await select.evaluate((el) => (el as HTMLSelectElement).value)).toBe('2');
      expect(await select.evaluate((el) => (el as HTMLSelectElement).selectedIndex)).toBe(1);
    });

    await test.step("Click option 'Option 4' without modifiers.", async () => {
      await select.locator('option[value="4"]').click();

      // expect: Selected values are ['4'] only (previous selection replaced).
      expect(await selectedValues()).toEqual(['4']);

      // expect: Only option 4 has the `selected` attribute; option 2's attribute was removed.
      expect(await attrValues()).toEqual(['4']);
      expect(
        await select.locator('option[value="2"]').evaluate((el) => el.hasAttribute('selected')),
      ).toBe(false);

      // expect: `select.value` is '4' and URL is still https://the-internet.herokuapp.com/multiple_dropdown.
      expect(await select.evaluate((el) => (el as HTMLSelectElement).value)).toBe('4');
      await expect(page).toHaveURL('/multiple_dropdown');
    });

    await test.step("Click 'Option 4' again with a plain click.", async () => {
      await select.locator('option[value="4"]').click();

      // expect: Option 4 remains the only selected option (['4']) and its `selected` attribute is still present.
      expect(await selectedValues()).toEqual(['4']);
      expect(await attrValues()).toEqual(['4']);
    });
  });
});
