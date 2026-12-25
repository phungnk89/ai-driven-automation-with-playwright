// spec: specs/multiple-dropdown.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Mouse selection', () => {
  test('Shift-click selects a contiguous range from the active option', async ({ page }) => {
    // 1. Navigate to /multiple_dropdown and click 'Option 1'.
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

    await select.locator('option[value="1"]').click();

    // expect: Selected values are ['1'].
    expect(await selectedValues()).toEqual(['1']);

    // 2. Shift-click 'Option 3' (`click({ modifiers: ['Shift'] })`).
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
    expect(await select.evaluate((el) => (el as HTMLSelectElement).selectedOptions.length)).toBe(3);

    // 3. Confirm `selected` attributes match the new selection and the page URL is unchanged.
    // expect: `select.value` is '1' (first selected in DOM order) and `selectedOptions.length` is 3.
    expect(await select.evaluate((el) => (el as HTMLSelectElement).value)).toBe('1');
    expect(await select.evaluate((el) => (el as HTMLSelectElement).selectedOptions.length)).toBe(3);

    // expect: URL remains https://the-internet.herokuapp.com/multiple_dropdown (no navigation or submission occurs).
    await expect(page).toHaveURL('/multiple_dropdown');
  });
});
