// spec: specs/multiple-dropdown.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Edge cases and negative handling', () => {
  test('Stale selected attributes from direct DOM mutation resync on next change', async ({
    page,
  }) => {
    let select: import('@playwright/test').Locator;
    let selectedValues: () => Promise<string[]>;
    let attrValues: () => Promise<string[]>;

    await test.step("Navigate to /multiple_dropdown and use `selectOption(['1','4'])` so options 1 and 4 have the `selected` attribute.", async () => {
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

      await select.selectOption(['1', '4']);

      // expect: Selected values are ['1','4'] and selected-attribute values are ['1','4'].
      expect(await selectedValues()).toEqual(['1', '4']);
      expect(await attrValues()).toEqual(['1', '4']);
    });

    await test.step('In `page.evaluate`, directly set `option[value="2"].selected = true`, `option[value="3"].selected = true`, `option[va...', async () => {
      await page.evaluate(() => {
        const el = document.getElementById('multiple-dropdown') as HTMLSelectElement;
        el.querySelector<HTMLOptionElement>('option[value="2"]')!.selected = true;
        el.querySelector<HTMLOptionElement>('option[value="3"]')!.selected = true;
        el.querySelector<HTMLOptionElement>('option[value="1"]')!.selected = false;
        el.querySelector<HTMLOptionElement>('option[value="4"]')!.selected = false;
      });

      // expect: Actual selected values are ['2','3'].
      expect(await selectedValues()).toEqual(['2', '3']);

      // expect: Because the page's `onchange` handler did not run, the `selected` attributes are stale and still read ['1','4'] (the page does not sync attributes on programmatic mutation alone).
      expect(await attrValues()).toEqual(['1', '4']);
    });

    await test.step("Trigger a real user change by calling `selectOption('2')`.", async () => {
      await select.selectOption('2');

      // expect: Actual selected values are ['2'].
      expect(await selectedValues()).toEqual(['2']);

      // expect: The `onchange` handler resynchronizes all options: only option 2 has the `selected` attribute, and options 1, 3 and 4 no longer have it.
      expect(await attrValues()).toEqual(['2']);
      expect(
        await select.locator('option[value="1"]').evaluate((el) => el.hasAttribute('selected')),
      ).toBe(false);
      expect(
        await select.locator('option[value="3"]').evaluate((el) => el.hasAttribute('selected')),
      ).toBe(false);
      expect(
        await select.locator('option[value="4"]').evaluate((el) => el.hasAttribute('selected')),
      ).toBe(false);

      // expect: `select.value` is '2' and the URL is unchanged.
      expect(await select.evaluate((el) => (el as HTMLSelectElement).value)).toBe('2');
      await expect(page).toHaveURL('/multiple_dropdown');
    });
  });
});
