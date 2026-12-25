// spec: specs/multiple-dropdown.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Edge cases and negative handling', () => {
  test('Selecting a nonexistent option fails and leaves the current selection unchanged', async ({
    page,
  }) => {
    let select: import('@playwright/test').Locator;
    let selectedValues: () => Promise<string[]>;
    let attrValues: () => Promise<string[]>;

    await test.step("Navigate to /multiple_dropdown and select ['1','2','3'] via `selectOption`.", async () => {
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

      await select.selectOption(['1', '2', '3']);

      // expect: Selected values are ['1','2','3'] and options 1-3 have the `selected` attribute.
      expect(await selectedValues()).toEqual(['1', '2', '3']);
      expect(await attrValues()).toEqual(['1', '2', '3']);
    });

    await test.step("Attempt `selectOption('5', { timeout: 2000 })` on `#multiple-dropdown` and catch the expected rejection.", async () => {
      let error: unknown;
      try {
        await select.selectOption('5', { timeout: 2000 });
      } catch (err) {
        error = err;
      }

      // expect: The call rejects with a timeout/error indicating the option was not found.
      expect(error).toBeInstanceOf(Error);
      expect(String((error as Error).message)).toMatch(/Timeout|not found|No option/i);

      // expect: No option with value '5' exists (`#multiple-dropdown option[value="5"]` count is 0).
      await expect(page.locator('#multiple-dropdown option[value="5"]')).toHaveCount(0);

      // expect: The selection is unchanged at ['1','2','3'] and options 1-3 still have the `selected` attribute.
      expect(await selectedValues()).toEqual(['1', '2', '3']);
      expect(await attrValues()).toEqual(['1', '2', '3']);
    });

    await test.step("Click 'Option 2' with a plain click after the failed attempt.", async () => {
      await select.locator('option[value="2"]').click();

      // expect: The control remains usable: selected values become ['2'] only and only option 2 has the `selected` attribute.
      expect(await selectedValues()).toEqual(['2']);
      expect(await attrValues()).toEqual(['2']);
    });
  });
});
