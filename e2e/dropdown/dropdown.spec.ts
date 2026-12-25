// spec: specs/dropdown.plan.md
// seed: e2e/seed.spec.ts

import { expect, test } from '../../fixtures/baseTest';
import { fullUrl } from '../../data/urls';

// From cannot-select-placeholder.spec.ts
test.describe('cannot-select-placeholder', () => {
  test.describe('Keyboard and edge cases', () => {
    test('@regression Disabled placeholder cannot be re-selected (negative)', async ({ page }) => {
      let dropdown: import('@playwright/test').Locator;

      await test.step("Navigate to /dropdown and select Option 1 so the current value is '1'.", async () => {
        await page.goto('/dropdown');
        dropdown = page.locator('#dropdown');
        await page.selectOption('#dropdown', '1');

        // expect: #dropdown value is '1'.
        await expect(dropdown).toHaveValue('1');
      });

      await test.step("Attempt page.selectOption('#dropdown', '') with a short timeout ({ timeout: 1500 }) and catch the rejection.", async () => {
        // expect: The call rejects/times out because the placeholder option (value '') is disabled and Playwright waits for an enabled option.
        await expect(page.selectOption('#dropdown', '', { timeout: 1500 })).rejects.toThrow();

        // expect: #dropdown value is still '1' and the selection was not changed.
        await expect(dropdown).toHaveValue('1');
      });

      await test.step("Attempt page.selectOption('#dropdown', { label: 'Please select an option' }, { timeout: 1500 }).", async () => {
        // expect: The call rejects/times out for the same reason.
        await expect(
          page.selectOption('#dropdown', { label: 'Please select an option' }, { timeout: 1500 }),
        ).rejects.toThrow();

        // expect: #dropdown value is still '1' and option[value='1'] still holds the selected attribute.
        await expect(dropdown).toHaveValue('1');
        await expect(page.locator('#dropdown option[value="1"]')).toHaveAttribute(
          'selected',
          'selected',
        );
      });
    });
  });
});

// From initial-state.spec.ts
test.describe('initial-state', () => {
  test.describe('Dropdown selection', () => {
    test('@regression Initial page state', async ({ page }) => {
      await test.step('Navigate to https://the-internet.herokuapp.com/dropdown (baseURL + /dropdown).', async () => {
        await page.goto('/dropdown');

        // expect: Page title is 'The Internet'.
        await expect(page).toHaveTitle('The Internet');

        // expect: Heading level 3 'Dropdown List' is visible.
        await expect(page.getByRole('heading', { name: 'Dropdown List', level: 3 })).toBeVisible();

        // expect: The page content has no paragraphs and exactly one <select> element.
        await expect(page.locator('p')).toHaveCount(0);
        await expect(page.locator('select')).toHaveCount(1);

        // expect: 'Skip to content' link (#content), home link 'The Internet: home' ('/') and footer links 'Elemental Selenium' and 'Sauce Labs' are visible.
        await expect(page.getByRole('link', { name: 'Skip to content' })).toBeVisible();
        await expect(page.getByRole('link', { name: 'Skip to content' })).toHaveAttribute(
          'href',
          '#content',
        );
        await expect(page.getByRole('link', { name: 'The Internet: home' })).toBeVisible();
        await expect(page.getByRole('link', { name: 'The Internet: home' })).toHaveAttribute(
          'href',
          '/',
        );
        await expect(page.getByRole('link', { name: 'Elemental Selenium' })).toBeVisible();
        await expect(page.getByRole('link', { name: 'Sauce Labs' })).toBeVisible();
      });

      await test.step('Inspect the #dropdown select element and its options.', async () => {
        const dropdown = page.locator('#dropdown');

        // expect: #dropdown is visible, enabled and not multiple.
        await expect(dropdown).toBeVisible();
        await expect(dropdown).toBeEnabled();
        expect(await dropdown.evaluate((el) => (el as HTMLSelectElement).multiple)).toBe(false);

        // expect: It has exactly 3 options in order: 'Please select an option' (value ''), 'Option 1' (value '1'), 'Option 2' (value '2').
        const options = dropdown.locator('option');
        await expect(options).toHaveCount(3);
        expect(
          await options.evaluateAll((els) =>
            els.map((el) => ({
              text: el.textContent?.trim(),
              value: (el as HTMLOptionElement).value,
            })),
          ),
        ).toEqual([
          { text: 'Please select an option', value: '' },
          { text: 'Option 1', value: '1' },
          { text: 'Option 2', value: '2' },
        ]);

        // expect: The first option 'Please select an option' is disabled and has the selected attribute.
        const placeholder = options.nth(0);
        await expect(placeholder).toBeDisabled();
        await expect(placeholder).toHaveAttribute('selected', 'selected');

        // expect: #dropdown value is '' and selectedIndex is 0 (the displayed text is 'Please select an option').
        await expect(dropdown).toHaveValue('');
        expect(await dropdown.evaluate((el) => (el as HTMLSelectElement).selectedIndex)).toBe(0);
        expect(
          await dropdown.evaluate((el) =>
            (el as HTMLSelectElement).selectedOptions[0]?.textContent?.trim(),
          ),
        ).toBe('Please select an option');

        // expect: #dropdown has no name attribute, no associated label and no aria-label.
        expect(await dropdown.evaluate((el) => el.getAttribute('name'))).toBeNull();
        expect(await dropdown.evaluate((el) => (el as HTMLSelectElement).labels.length)).toBe(0);
        expect(await dropdown.evaluate((el) => el.getAttribute('aria-label'))).toBeNull();
      });
    });
  });
});

// From keyboard-focus-typeahead.spec.ts
test.describe('keyboard-focus-typeahead', () => {
  test.describe('Keyboard and edge cases', () => {
    test('@regression Dropdown is keyboard focusable and type-ahead selects an option', async ({
      page,
    }) => {
      let dropdown: import('@playwright/test').Locator;

      await test.step('Navigate to /dropdown and press Tab repeatedly, checking document.activeElement after each press.', async () => {
        await page.goto('/dropdown');
        dropdown = page.locator('#dropdown');

        await page.keyboard.press('Tab');
        // expect: First Tab focuses the 'Skip to content' skip link (an <a> element).
        expect(
          await page.evaluate(() => ({
            tag: document.activeElement?.tagName,
            text: document.activeElement?.textContent?.trim(),
          })),
        ).toEqual({ tag: 'A', text: 'Skip to content' });

        await page.keyboard.press('Tab');
        // expect: Second Tab focuses the home link.
        expect(
          await page.evaluate(() => ({
            tag: document.activeElement?.tagName,
            href: document.activeElement?.getAttribute('href'),
          })),
        ).toEqual({ tag: 'A', href: '/' });

        await page.keyboard.press('Tab');
        // expect: Third Tab focuses #dropdown (the select element) and the selection is still the placeholder (value '').
        expect(
          await page.evaluate(() => ({
            tag: document.activeElement?.tagName,
            id: document.activeElement?.id,
          })),
        ).toEqual({ tag: 'SELECT', id: 'dropdown' });
        await expect(dropdown).toBeFocused();
        await expect(dropdown).toHaveValue('');
      });

      await test.step("With #dropdown focused, type the character 'o' (keyboard.press('o')) and inspect the selection.", async () => {
        await page.keyboard.press('o');

        // expect: #dropdown value becomes '1' and selectedIndex becomes 1 (type-ahead selects the first option starting with 'o', 'Option 1').
        await expect(dropdown).toHaveValue('1');
        expect(await dropdown.evaluate((el) => (el as HTMLSelectElement).selectedIndex)).toBe(1);

        // expect: The change handler ran: option[value='1'] has the selected attribute and the placeholder no longer has it.
        await expect(page.locator('#dropdown option[value="1"]')).toHaveAttribute(
          'selected',
          'selected',
        );
        await expect(page.locator('#dropdown option[value=""]')).not.toHaveAttribute(
          'selected',
          'selected',
        );
      });

      await test.step('Press ArrowDown then Enter while #dropdown stays focused.', async () => {
        await page.keyboard.press('ArrowDown');
        await page.keyboard.press('Enter');

        // expect: #dropdown retains a valid selected option among 'Option 1' / 'Option 2' (value is '1' or '2'); the placeholder remains disabled and not selected.
        await expect(dropdown).toBeFocused();
        expect(['1', '2']).toContain(await dropdown.inputValue());
        const placeholder = page.locator('#dropdown option[value=""]');
        await expect(placeholder).toBeDisabled();
        await expect(placeholder).not.toHaveAttribute('selected', 'selected');
        expect(await placeholder.evaluate((el) => (el as HTMLOptionElement).selected)).toBe(false);

        // expect: The page URL stays /dropdown.
        expect(page.url()).toBe(fullUrl('/dropdown'));
      });
    });
  });
});

// From nonexistent-option.spec.ts
test.describe('nonexistent-option', () => {
  test.describe('Keyboard and edge cases', () => {
    test('@regression Nonexistent option value or label is rejected (negative)', async ({
      page,
    }) => {
      let dropdown: import('@playwright/test').Locator;

      await test.step("Navigate to /dropdown and select Option 2 (value '2').", async () => {
        await page.goto('/dropdown');
        dropdown = page.locator('#dropdown');
        await page.selectOption('#dropdown', '2');

        // expect: #dropdown value is '2'.
        await expect(dropdown).toHaveValue('2');
      });

      await test.step("Attempt page.selectOption('#dropdown', '3', { timeout: 1500 }) and page.selectOption('#dropdown', { label: 'Option 3'...", async () => {
        // expect: Both calls reject/times out because no matching option exists.
        await expect(page.selectOption('#dropdown', '3', { timeout: 1500 })).rejects.toThrow();
        await expect(
          page.selectOption('#dropdown', { label: 'Option 3' }, { timeout: 1500 }),
        ).rejects.toThrow();

        // expect: #dropdown value remains '2', selectedIndex remains 2 and the option list still has exactly 3 entries.
        await expect(dropdown).toHaveValue('2');
        expect(await dropdown.evaluate((el) => (el as HTMLSelectElement).selectedIndex)).toBe(2);
        await expect(page.locator('#dropdown option')).toHaveCount(3);
      });
    });
  });
});

// From options-list-static.spec.ts
test.describe('options-list-static', () => {
  test.describe('Page structure and state', () => {
    test('@regression Option list stays static and unchanged by selection', async ({ page }) => {
      let readOptions: () => Promise<{ value: string; text: string; disabled: boolean }[]>;
      let options: { value: string; text: string; disabled: boolean }[];

      await test.step('Navigate to /dropdown and record all option values, texts and disabled flags.', async () => {
        await page.goto('/dropdown');
        readOptions = () =>
          page.locator('#dropdown option').evaluateAll((els) =>
            els.map((el) => ({
              value: (el as HTMLOptionElement).value,
              text: el.textContent?.trim(),
              disabled: (el as HTMLOptionElement).disabled,
            })),
          );

        options = await readOptions();
        // expect: Exactly 3 options exist: ('', 'Please select an option', disabled), ('1', 'Option 1', enabled), ('2', 'Option 2', enabled).
        expect(options).toEqual([
          { value: '', text: 'Please select an option', disabled: true },
          { value: '1', text: 'Option 1', disabled: false },
          { value: '2', text: 'Option 2', disabled: false },
        ]);
      });

      await test.step('Select Option 1, then Option 2, then reload and record the options again.', async () => {
        await page.selectOption('#dropdown', '1');
        options = await readOptions();
        // expect: After each action the option count is still 3 and the values, texts and disabled flags are unchanged.
        expect(options).toHaveLength(3);
        expect(options).toEqual([
          { value: '', text: 'Please select an option', disabled: true },
          { value: '1', text: 'Option 1', disabled: false },
          { value: '2', text: 'Option 2', disabled: false },
        ]);

        await page.selectOption('#dropdown', '2');
        options = await readOptions();
        expect(options).toHaveLength(3);
        expect(options).toEqual([
          { value: '', text: 'Please select an option', disabled: true },
          { value: '1', text: 'Option 1', disabled: false },
          { value: '2', text: 'Option 2', disabled: false },
        ]);

        await page.reload();
        options = await readOptions();
        expect(options).toHaveLength(3);
        expect(options).toEqual([
          { value: '', text: 'Please select an option', disabled: true },
          { value: '1', text: 'Option 1', disabled: false },
          { value: '2', text: 'Option 2', disabled: false },
        ]);

        // expect: No new options are added and the placeholder stays disabled throughout.
        await expect(page.locator('#dropdown option')).toHaveCount(3);
        await expect(page.locator('#dropdown option[value=""]')).toBeDisabled();
      });
    });
  });
});

// From programmatic-change.spec.ts
test.describe('programmatic-change', () => {
  test.describe('Keyboard and edge cases', () => {
    test('@regression Programmatic value change with a change event updates the selected attribute', async ({
      page,
    }) => {
      // 1. Navigate to /dropdown and, in page.evaluate, set dropdown.value = '2' and dispatch new Event('change', { bubbles: true }) on #dropdown.
      await page.goto('/dropdown');
      await page.evaluate(() => {
        const dropdown = document.querySelector('#dropdown') as HTMLSelectElement;
        dropdown.value = '2';
        dropdown.dispatchEvent(new Event('change', { bubbles: true }));
      });

      // expect: #dropdown value is '2'.
      const dropdown = page.locator('#dropdown');
      await expect(dropdown).toHaveValue('2');

      // expect: The inline onchange handler ran: option[value='2'] has the selected attribute, and options with values '' and '1' do not.
      await expect(page.locator('#dropdown option[value="2"]')).toHaveAttribute(
        'selected',
        'selected',
      );
      await expect(page.locator('#dropdown option[value=""]')).not.toHaveAttribute(
        'selected',
        'selected',
      );
      await expect(page.locator('#dropdown option[value="1"]')).not.toHaveAttribute(
        'selected',
        'selected',
      );

      // expect: The page URL remains /dropdown.
      expect(page.url()).toBe(fullUrl('/dropdown'));
    });
  });
});

// From reload-resets-selection.spec.ts
test.describe('reload-resets-selection', () => {
  test.describe('Dropdown selection', () => {
    test('@regression Reload resets the selection to the placeholder', async ({ page }) => {
      let dropdown: import('@playwright/test').Locator;

      await test.step("Navigate to /dropdown, select Option 2, and verify #dropdown value is '2'.", async () => {
        await page.goto('/dropdown');
        dropdown = page.locator('#dropdown');
        await page.selectOption('#dropdown', '2');

        // expect: #dropdown value is '2' and option[value='2'] has the selected attribute.
        await expect(dropdown).toHaveValue('2');
        await expect(page.locator('#dropdown option[value="2"]')).toHaveAttribute(
          'selected',
          'selected',
        );
      });

      await test.step('Reload the page (page.reload()).', async () => {
        await page.reload();

        // expect: Heading 'Dropdown List' is visible.
        await expect(page.getByRole('heading', { name: 'Dropdown List', level: 3 })).toBeVisible();

        // expect: #dropdown value is '' and selectedIndex is 0, showing 'Please select an option'.
        await expect(dropdown).toHaveValue('');
        expect(await dropdown.evaluate((el) => (el as HTMLSelectElement).selectedIndex)).toBe(0);
        expect(
          await dropdown.evaluate((el) =>
            (el as HTMLSelectElement).selectedOptions[0]?.textContent?.trim(),
          ),
        ).toBe('Please select an option');

        // expect: The placeholder option (value '') has the selected attribute again; options '1' and '2' do not (the selection is not persisted).
        await expect(page.locator('#dropdown option[value=""]')).toHaveAttribute(
          'selected',
          'selected',
        );
        await expect(page.locator('#dropdown option[value="1"]')).not.toHaveAttribute(
          'selected',
          'selected',
        );
        await expect(page.locator('#dropdown option[value="2"]')).not.toHaveAttribute(
          'selected',
          'selected',
        );
      });

      await test.step('After the reload, select Option 1 again.', async () => {
        await page.selectOption('#dropdown', '1');

        // expect: #dropdown value is '1' and option[value='1'] has the selected attribute (control remains functional after reload).
        await expect(dropdown).toHaveValue('1');
        await expect(page.locator('#dropdown option[value="1"]')).toHaveAttribute(
          'selected',
          'selected',
        );
      });
    });
  });
});

// From select-option-1.spec.ts
test.describe('select-option-1', () => {
  test.describe('Dropdown selection', () => {
    test('@regression Select Option 1 by value', async ({ page }) => {
      let dropdown: import('@playwright/test').Locator;

      await test.step("Navigate to /dropdown and select the value '1' with page.selectOption('#dropdown', '1').", async () => {
        await page.goto('/dropdown');
        let navigations = 0;
        page.on('framenavigated', (frame) => {
          if (frame === page.mainFrame()) navigations++;
        });
        await page.selectOption('#dropdown', '1');

        // expect: #dropdown value is '1' and selectedIndex is 1.
        dropdown = page.locator('#dropdown');
        await expect(dropdown).toHaveValue('1');
        expect(await dropdown.evaluate((el) => (el as HTMLSelectElement).selectedIndex)).toBe(1);

        // expect: The selected option's text is 'Option 1'.
        expect(
          await dropdown.evaluate((el) =>
            (el as HTMLSelectElement).selectedOptions[0]?.textContent?.trim(),
          ),
        ).toBe('Option 1');

        // expect: The option with value '1' now has the selected attribute, while the placeholder option (value '') no longer has it.
        await expect(page.locator('#dropdown option[value="1"]')).toHaveAttribute(
          'selected',
          'selected',
        );
        await expect(page.locator('#dropdown option[value=""]')).not.toHaveAttribute(
          'selected',
          'selected',
        );

        // expect: Options with value '2' still lacks the selected attribute.
        await expect(page.locator('#dropdown option[value="2"]')).not.toHaveAttribute(
          'selected',
          'selected',
        );

        // expect: The page URL remains https://the-internet.herokuapp.com/dropdown (no navigation).
        expect(page.url()).toBe(fullUrl('/dropdown'));
        expect(navigations).toBe(0);
      });

      await test.step('Verify the selection is visible through the control.', async () => {
        // expect: #dropdown is still visible and enabled, and its input value reads '1'.
        await expect(dropdown).toBeVisible();
        await expect(dropdown).toBeEnabled();
        await expect(dropdown).toHaveValue('1');
      });
    });
  });
});

// From selection-side-effects-free.spec.ts
test.describe('selection-side-effects-free', () => {
  test.describe('Page structure and state', () => {
    test('@regression Selecting an option does not submit or navigate', async ({ page }) => {
      let dropdown: import('@playwright/test').Locator;

      await test.step("Navigate to /dropdown, start recording document requests (page.on('request')) after load, then select Option 2.", async () => {
        await page.goto('/dropdown');
        const documentRequests: string[] = [];
        let navigations = 0;
        page.on('request', (request) => {
          if (request.resourceType() === 'document') documentRequests.push(request.url());
        });
        page.on('framenavigated', (frame) => {
          if (frame === page.mainFrame()) navigations++;
        });
        await page.selectOption('#dropdown', '2');

        // expect: #dropdown value is '2' and the option shows 'Option 2'.
        dropdown = page.locator('#dropdown');
        await expect(dropdown).toHaveValue('2');
        expect(
          await dropdown.evaluate((el) =>
            (el as HTMLSelectElement).selectedOptions[0]?.textContent?.trim(),
          ),
        ).toBe('Option 2');

        // expect: No document navigation request is issued after the selection.
        expect(documentRequests).toEqual([]);
        expect(navigations).toBe(0);

        // expect: The page URL remains https://the-internet.herokuapp.com/dropdown.
        expect(page.url()).toBe(fullUrl('/dropdown'));
      });

      await test.step('Inspect the page structure and flash message region after selecting.', async () => {
        // expect: The #flash-messages region is still empty (no message is displayed).
        const flash = page.locator('#flash-messages');
        await expect(flash).toHaveText('');

        // expect: The select is not inside a <form> element (select.form is null), so nothing is submitted.
        expect(await dropdown.evaluate((el) => (el as HTMLSelectElement).form)).toBeNull();

        // expect: The heading 'Dropdown List' remains visible and the select remains enabled.
        await expect(page.getByRole('heading', { name: 'Dropdown List', level: 3 })).toBeVisible();
        await expect(dropdown).toBeEnabled();
      });
    });
  });
});

// From switch-options-selected-attribute.spec.ts
test.describe('switch-options-selected-attribute', () => {
  test.describe('Dropdown selection', () => {
    test('@regression Changing selection moves the selected attribute between options', async ({
      page,
    }) => {
      let requests: string[];
      let navigations: 0;
      let dropdown: import('@playwright/test').Locator;

      await test.step("Navigate to /dropdown and select Option 1 (selectOption('#dropdown', '1')).", async () => {
        await page.goto('/dropdown');
        requests = [];
        navigations = 0;
        page.on('request', (request) => requests.push(request.url()));
        page.on('framenavigated', (frame) => {
          if (frame === page.mainFrame()) navigations++;
        });
        await page.selectOption('#dropdown', '1');

        // expect: #dropdown value is '1' and only option[value='1'] has the selected attribute.
        dropdown = page.locator('#dropdown');
        await expect(dropdown).toHaveValue('1');
        await expect(page.locator('#dropdown option[selected]')).toHaveCount(1);
        await expect(page.locator('#dropdown option[value="1"]')).toHaveAttribute(
          'selected',
          'selected',
        );
      });

      await test.step("Select Option 2 using its label (selectOption('#dropdown', { label: 'Option 2' })).", async () => {
        await page.selectOption('#dropdown', { label: 'Option 2' });

        // expect: #dropdown value is '2' and selectedIndex is 2.
        await expect(dropdown).toHaveValue('2');
        expect(await dropdown.evaluate((el) => (el as HTMLSelectElement).selectedIndex)).toBe(2);

        // expect: Only option[value='2'] has the selected attribute; option[value='1'] lost it (attributes are moved, not duplicated).
        await expect(page.locator('#dropdown option[selected]')).toHaveCount(1);
        await expect(page.locator('#dropdown option[value="2"]')).toHaveAttribute(
          'selected',
          'selected',
        );
        await expect(page.locator('#dropdown option[value="1"]')).not.toHaveAttribute(
          'selected',
          'selected',
        );
      });

      await test.step('Select Option 1 again by value.', async () => {
        await page.selectOption('#dropdown', '1');

        // expect: #dropdown value is '1' and displays 'Option 1'.
        await expect(dropdown).toHaveValue('1');
        expect(
          await dropdown.evaluate((el) =>
            (el as HTMLSelectElement).selectedOptions[0]?.textContent?.trim(),
          ),
        ).toBe('Option 1');

        // expect: Only option[value='1'] has the selected attribute; option[value='2'] and the placeholder have none.
        await expect(page.locator('#dropdown option[selected]')).toHaveCount(1);
        await expect(page.locator('#dropdown option[value="1"]')).toHaveAttribute(
          'selected',
          'selected',
        );
        await expect(page.locator('#dropdown option[value="2"]')).not.toHaveAttribute(
          'selected',
          'selected',
        );
        await expect(page.locator('#dropdown option[value=""]')).not.toHaveAttribute(
          'selected',
          'selected',
        );

        // expect: No request or navigation is triggered by changing the selection.
        expect(requests).toEqual([]);
        expect(navigations).toBe(0);
      });
    });
  });
});
