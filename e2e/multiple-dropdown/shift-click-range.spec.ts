// spec: specs/multiple-dropdown.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Mouse selection', () => {
  test('Shift-click selects a contiguous range from the active option', async ({ page }) => {
    let select: import('@playwright/test').Locator;
    let selectedValues: () => Promise<string[]>;
    let attrValues: () => Promise<string[]>;

    await test.step("Navigate to /multiple_dropdown and click 'Option 1'.", async () => {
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

      await select.locator('option[value="1"]').click();

      // expect: Selected values are ['1'].
      expect(await selectedValues()).toEqual(['1']);
    });

    await test.step("Shift-click 'Option 3' (`click({ modifiers: ['Shift'] })`).", async () => {
      await select.locator('option[value="3"]').click({ modifiers: ['Shift'] });

      // expect: Selected values are ['1','2','3'] in DOM order.
      expect(await selectedValues()).toEqual(['1', '2', '3']);

      // expect: Options 1, 2 and 3 all have the `selected` attribute; option 4 does not.
      expect(await attrValues()).toEqual(['1', '2', '3']);
      expect(
        await select.locator('option[value="4"]').evaluate((el) => el.hasAttribute('selected')),
      ).toBe(false);

      // expect: `select.value` is '1' and `selectedOptions.length` is 3.
      expect(await select.evaluate((el) => (el as HTMLSelectElement).value)).toBe('1');
      expect(await select.evaluate((el) => (el as HTMLSelectElement).selectedOptions.length)).toBe(
        3,
      );
    });

    await test.step('Confirm `selected` attributes match the new selection and the page URL is unchanged.', async () => {
      // expect: `select.value` is '1' (first selected in DOM order) and `selectedOptions.length` is 3.
      expect(await select.evaluate((el) => (el as HTMLSelectElement).value)).toBe('1');
      expect(await select.evaluate((el) => (el as HTMLSelectElement).selectedOptions.length)).toBe(
        3,
      );

      // expect: URL remains https://the-internet.herokuapp.com/multiple_dropdown (no navigation or submission occurs).
      await expect(page).toHaveURL('/multiple_dropdown');
    });
  });
});
