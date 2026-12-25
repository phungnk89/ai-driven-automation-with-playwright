// spec: specs/multiple-dropdown.plan.md
// seed: e2e/seed.spec.ts

import { expect, test } from '../../fixtures/baseTest';

// From initial-state.spec.ts
test.describe('initial-state', () => {
  test.describe('Initial state', () => {
    test('@regression Fresh page shows four unselected options and no form', async ({ page }) => {
      let select: import('@playwright/test').Locator;

      await test.step('Navigate to https://the-internet.herokuapp.com/multiple_dropdown.', async () => {
        await page.goto('/multiple_dropdown');

        // expect: Page title is 'The Internet'.
        await expect(page).toHaveTitle('The Internet');

        // expect: Heading level 3 'Multiple Select Dropdown List' is visible.
        await expect(
          page.getByRole('heading', { name: 'Multiple Select Dropdown List', level: 3 }),
        ).toBeVisible();

        // expect: Paragraph text 'Hold Ctrl (Cmd on a Mac) or Shift to select more than one option.' is visible.
        await expect(
          page.getByText('Hold Ctrl (Cmd on a Mac) or Shift to select more than one option.'),
        ).toBeVisible();
      });

      await test.step('Inspect `#multiple-dropdown`.', async () => {
        select = page.locator('#multiple-dropdown');

        // expect: It is a visible, enabled `<select>` with the `multiple` attribute.
        await expect(select).toBeVisible();
        await expect(select).toBeEnabled();
        await expect(select).toHaveAttribute('multiple', '');
        expect(await select.evaluate((el) => el.tagName)).toBe('SELECT');

        // expect: It has 4 options in order: 'Option 1' (value '1'), 'Option 2' (value '2'), 'Option 3' (value '3'), 'Option 4' (value '4').
        const options = select.locator('option');
        await expect(options).toHaveCount(4);
        expect(
          await options.evaluateAll((els) =>
            els.map((el) => ({
              text: el.textContent?.trim(),
              value: (el as HTMLOptionElement).value,
            })),
          ),
        ).toEqual([
          { text: 'Option 1', value: '1' },
          { text: 'Option 2', value: '2' },
          { text: 'Option 3', value: '3' },
          { text: 'Option 4', value: '4' },
        ]);

        // expect: None of the options are selected; `selectedIndex` is -1, `value` is '', `selectedOptions.length` is 0.
        expect(
          await select.evaluate((el) =>
            [...(el as HTMLSelectElement).selectedOptions].map((o) => o.value),
          ),
        ).toEqual([]);
        expect(await select.evaluate((el) => (el as HTMLSelectElement).selectedIndex)).toBe(-1);
        expect(await select.evaluate((el) => (el as HTMLSelectElement).value)).toBe('');
        expect(
          await select.evaluate((el) => (el as HTMLSelectElement).selectedOptions.length),
        ).toBe(0);
        expect(
          await options.evaluateAll((els) => els.map((el) => (el as HTMLOptionElement).selected)),
        ).toEqual([false, false, false, false]);

        // expect: No option has the `selected` attribute.
        expect(
          await options.evaluateAll((els) => els.map((el) => el.hasAttribute('selected'))),
        ).toEqual([false, false, false, false]);
      });

      await test.step('Check for form and submission controls.', async () => {
        // expect: `document.forms.length` is 0 and `#multiple-dropdown` has no `name` attribute.
        expect(await page.evaluate(() => document.forms.length)).toBe(0);
        expect(await select.evaluate((el) => el.getAttribute('name'))).toBeNull();

        // expect: There is no submit button and no result or table element on the page.
        await expect(page.locator('button, input[type="submit"], table')).toHaveCount(0);
      });
    });
  });
});

// From invalid-select-option.spec.ts
test.describe('invalid-select-option', () => {
  test.describe('Edge cases and negative handling', () => {
    test('@regression Selecting a nonexistent option fails and leaves the current selection unchanged', async ({
      page,
    }) => {
      let select: import('@playwright/test').Locator;
      let selectedValues: () => Promise<string[]>;
      let attrValues: () => Promise<string[]>;

      await test.step("Navigate to /multiple_dropdown and select ['1','2','3'] via `selectOption`.", async () => {
        await page.goto('/multiple_dropdown');
        select = page.locator('#multiple-dropdown');
        selectedValues = () =>
          select.evaluate((el) =>
            [...(el as HTMLSelectElement).selectedOptions].map((o) => o.value),
          );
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
});

// From keyboard-selection.spec.ts
test.describe('keyboard-selection', () => {
  test.describe('Programmatic and keyboard selection', () => {
    test('@regression Keyboard navigation selects and extends options', async ({ page }) => {
      let select: import('@playwright/test').Locator;
      let selectedValues: () => Promise<string[]>;
      let attrValues: () => Promise<string[]>;

      await test.step('Navigate to /multiple_dropdown, focus `#multiple-dropdown` and press `ArrowDown`.', async () => {
        await page.goto('/multiple_dropdown');
        select = page.locator('#multiple-dropdown');
        selectedValues = () =>
          select.evaluate((el) =>
            [...(el as HTMLSelectElement).selectedOptions].map((o) => o.value),
          );
        attrValues = () =>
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
      });

      await test.step('Press `Shift+ArrowDown`.', async () => {
        await select.press('Shift+ArrowDown');

        // expect: Selected values are ['1','2'] and options 1 and 2 have the `selected` attribute.
        expect(await selectedValues()).toEqual(['1', '2']);
        expect(await attrValues()).toEqual(['1', '2']);
      });

      await test.step('Press `Home`.', async () => {
        await select.press('Home');

        // expect: Selection collapses to ['1'] only, with only option 1 carrying the `selected` attribute.
        expect(await selectedValues()).toEqual(['1']);
        expect(await attrValues()).toEqual(['1']);
      });

      await test.step('Press `Shift+End`.', async () => {
        await select.press('Shift+End');

        // expect: Selected values are ['1','2','3','4'] and all four options have the `selected` attribute.
        expect(await selectedValues()).toEqual(['1', '2', '3', '4']);
        expect(await attrValues()).toEqual(['1', '2', '3', '4']);
      });

      await test.step('Reload the page, focus `#multiple-dropdown` and press `ArrowDown` twice.', async () => {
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
  });
});

// From meta-click-multi-select.spec.ts
test.describe('meta-click-multi-select', () => {
  test.describe('Mouse selection', () => {
    test('@regression Meta (Cmd) clicks add to and toggle the multi-selection', async ({
      page,
    }) => {
      let select: import('@playwright/test').Locator;
      let selectedValues: () => Promise<string[]>;
      let attrValues: () => Promise<string[]>;

      await test.step("Navigate to /multiple_dropdown and click 'Option 2'.", async () => {
        await page.goto('/multiple_dropdown');
        select = page.locator('#multiple-dropdown');
        selectedValues = () =>
          select.evaluate((el) =>
            [...(el as HTMLSelectElement).selectedOptions].map((o) => o.value),
          );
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
});

// From reload-clears-selection.spec.ts
test.describe('reload-clears-selection', () => {
  test.describe('Edge cases and negative handling', () => {
    test('@regression Reload clears selection and selections never navigate', async ({ page }) => {
      let select: import('@playwright/test').Locator;
      let selectedValues: () => Promise<string[]>;
      let attrValues: () => Promise<string[]>;

      await test.step("Navigate to /multiple_dropdown, click 'Option 2', then Meta-click 'Option 4'.", async () => {
        await page.goto('/multiple_dropdown');
        select = page.locator('#multiple-dropdown');
        selectedValues = () =>
          select.evaluate((el) =>
            [...(el as HTMLSelectElement).selectedOptions].map((o) => o.value),
          );
        attrValues = () =>
          select.evaluate((el) =>
            [...(el as HTMLSelectElement).options]
              .filter((o) => o.hasAttribute('selected'))
              .map((o) => o.value),
          );

        await select.locator('option[value="2"]').click();
        await select.locator('option[value="4"]').click({ modifiers: ['Meta'] });

        // expect: Selected values are ['2','4'] and both options have the `selected` attribute.
        expect(await selectedValues()).toEqual(['2', '4']);
        expect(await attrValues()).toEqual(['2', '4']);

        // expect: URL remains https://the-internet.herokuapp.com/multiple_dropdown (no form submission or navigation).
        await expect(page).toHaveURL('/multiple_dropdown');
      });

      await test.step('Reload the page.', async () => {
        await page.reload();

        // expect: Selected values are [], `value` is '', `selectedIndex` is -1 and `selectedOptions.length` is 0.
        expect(await selectedValues()).toEqual([]);
        expect(await select.evaluate((el) => (el as HTMLSelectElement).value)).toBe('');
        expect(await select.evaluate((el) => (el as HTMLSelectElement).selectedIndex)).toBe(-1);
        expect(
          await select.evaluate((el) => (el as HTMLSelectElement).selectedOptions.length),
        ).toBe(0);

        // expect: No option has the `selected` attribute.
        expect(await attrValues()).toEqual([]);

        // expect: Heading 'Multiple Select Dropdown List' and the four options are still visible.
        await expect(
          page.getByRole('heading', { name: 'Multiple Select Dropdown List', level: 3 }),
        ).toBeVisible();
        const options = select.locator('option');
        await expect(options).toHaveCount(4);
        for (let i = 0; i < 4; i++) {
          await expect(options.nth(i)).toBeVisible();
        }
      });
    });
  });
});

// From select-option-api.spec.ts
test.describe('select-option-api', () => {
  test.describe('Programmatic and keyboard selection', () => {
    test('@regression selectOption by value and label supports multi-select and clearing', async ({
      page,
    }) => {
      let select: import('@playwright/test').Locator;
      let selectedValues: () => Promise<string[]>;
      let attrValues: () => Promise<string[]>;

      await test.step("Navigate to /multiple_dropdown and call `selectOption(['1','3'])` on `#multiple-dropdown`.", async () => {
        await page.goto('/multiple_dropdown');
        select = page.locator('#multiple-dropdown');
        selectedValues = () =>
          select.evaluate((el) =>
            [...(el as HTMLSelectElement).selectedOptions].map((o) => o.value),
          );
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
        expect(
          await select.evaluate((el) => (el as HTMLSelectElement).selectedOptions.length),
        ).toBe(2);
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
});

// From selected-attribute-sync.spec.ts
test.describe('selected-attribute-sync', () => {
  test.describe('Edge cases and negative handling', () => {
    test('@regression Stale selected attributes from direct DOM mutation resync on next change', async ({
      page,
    }) => {
      let select: import('@playwright/test').Locator;
      let selectedValues: () => Promise<string[]>;
      let attrValues: () => Promise<string[]>;

      await test.step("Navigate to /multiple_dropdown and use `selectOption(['1','4'])` so options 1 and 4 have the `selected` attribute.", async () => {
        await page.goto('/multiple_dropdown');
        select = page.locator('#multiple-dropdown');
        selectedValues = () =>
          select.evaluate((el) =>
            [...(el as HTMLSelectElement).selectedOptions].map((o) => o.value),
          );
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
});

// From shift-click-range.spec.ts
test.describe('shift-click-range', () => {
  test.describe('Mouse selection', () => {
    test('@regression Shift-click selects a contiguous range from the active option', async ({
      page,
    }) => {
      let select: import('@playwright/test').Locator;
      let selectedValues: () => Promise<string[]>;
      let attrValues: () => Promise<string[]>;

      await test.step("Navigate to /multiple_dropdown and click 'Option 1'.", async () => {
        await page.goto('/multiple_dropdown');
        select = page.locator('#multiple-dropdown');
        selectedValues = () =>
          select.evaluate((el) =>
            [...(el as HTMLSelectElement).selectedOptions].map((o) => o.value),
          );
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
        expect(
          await select.evaluate((el) => (el as HTMLSelectElement).selectedOptions.length),
        ).toBe(3);
      });

      await test.step('Confirm `selected` attributes match the new selection and the page URL is unchanged.', async () => {
        // expect: `select.value` is '1' (first selected in DOM order) and `selectedOptions.length` is 3.
        expect(await select.evaluate((el) => (el as HTMLSelectElement).value)).toBe('1');
        expect(
          await select.evaluate((el) => (el as HTMLSelectElement).selectedOptions.length),
        ).toBe(3);

        // expect: URL remains https://the-internet.herokuapp.com/multiple_dropdown (no navigation or submission occurs).
        await expect(page).toHaveURL('/multiple_dropdown');
      });
    });
  });
});

// From single-click-selection.spec.ts
test.describe('single-click-selection', () => {
  test.describe('Mouse selection', () => {
    test('@regression Plain clicks select a single option and sync selected attributes', async ({
      page,
    }) => {
      let select: import('@playwright/test').Locator;
      let selectedValues: () => Promise<string[]>;
      let attrValues: () => Promise<string[]>;

      await test.step("Navigate to /multiple_dropdown and click option 'Option 2'.", async () => {
        await page.goto('/multiple_dropdown');
        select = page.locator('#multiple-dropdown');
        await select.locator('option[value="2"]').click();

        selectedValues = () =>
          select.evaluate((el) =>
            [...(el as HTMLSelectElement).selectedOptions].map((o) => o.value),
          );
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
});
