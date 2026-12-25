// spec: specs/custom-dropdown.plan.md
// seed: e2e/seed.spec.ts

import { expect, test } from '../../fixtures/baseTest';

// From disabled-option.spec.ts
test.describe('disabled-option', () => {
  test.describe('Custom Dropdown', () => {
    test('@regression Disabled "Cherry (out of stock)" option cannot be selected', async ({
      page,
    }) => {
      const combo = page.getByRole('combobox', { name: 'Fruit' });
      const listbox = page.locator('#fruit-listbox');
      const result = page.locator('#result');
      const optionIds = [
        'fruit-apple',
        'fruit-banana',
        'fruit-cherry',
        'fruit-mango',
        'fruit-orange',
      ];

      const expectNoSelection = async () => {
        for (const id of optionIds) {
          await expect(page.locator(`#${id}`)).toHaveAttribute('aria-selected', 'false');
        }
      };

      let cherry: import('@playwright/test').Locator;

      await test.step("Navigate to /custom_dropdown, click the combobox, and inspect getByRole('option', { name: 'Cherry (out of stock)' }).", async () => {
        await page.goto('/custom_dropdown');
        await combo.click();
        cherry = page.getByRole('option', { name: 'Cherry (out of stock)' });
        const apple = page.getByRole('option', { name: 'Apple' });

        // expect: The option is visible, has aria-disabled="true", and has no disabled attribute.
        await expect(cherry).toBeVisible();
        await expect(cherry).toHaveAttribute('aria-disabled', 'true');
        expect(await cherry.getAttribute('disabled')).toBeNull();

        // expect: expect(cherry).toBeDisabled() passes and cherry.isEnabled() is false.
        await expect(cherry).toBeDisabled();
        await expect(cherry).toBeDisabled();
        await expect(cherry).toBeDisabled();

        // expect: getByRole('option', { name: 'Apple' }) has isDisabled() false and isEnabled() true.
        await expect(apple).toBeEnabled();
        await expect(apple).toBeEnabled();
      });

      await test.step('Force-click Cherry with cherry.click({ force: true }) (a plain click() cannot complete because Playwright considers t...', async () => {
        // eslint-disable-next-line playwright/no-force-option -- spec explicitly tests forced interaction with a disabled element
        await cherry.click({ force: true });

        // expect: No selection is made: combobox text stays "Choose a fruit", it has no data-value attribute, and aria-activedescendant remains fruit-apple.
        await expect(combo).toHaveText('Choose a fruit');
        expect(await combo.getAttribute('data-value')).toBeNull();
        await expect(combo).toHaveAttribute('aria-activedescendant', 'fruit-apple');

        // expect: #result stays "Selected: nothing" and all five options have aria-selected="false".
        await expect(result).toHaveText('Selected: nothing');
        await expectNoSelection();

        // expect: The listbox stays open: aria-expanded="true" and #fruit-listbox is visible.
        await expect(combo).toHaveAttribute('aria-expanded', 'true');
        await expect(listbox).toBeVisible();
      });

      await test.step('Click the heading "Custom Dropdown" (outside #fruit-select).', async () => {
        await page.getByRole('heading', { level: 3, name: 'Custom Dropdown' }).click();

        // expect: The listbox closes (aria-expanded="false", #fruit-listbox hidden).
        await expect(combo).toHaveAttribute('aria-expanded', 'false');
        await expect(listbox).toBeHidden();
        expect(await listbox.evaluate((el) => el.hasAttribute('hidden'))).toBe(true);

        // expect: The combobox text is still "Choose a fruit" and #result is still "Selected: nothing".
        await expect(combo).toHaveText('Choose a fruit');
        await expect(result).toHaveText('Selected: nothing');
      });

      await test.step('Reopen the combobox and press ArrowDown twenty times.', async () => {
        await combo.click();
        await expect(combo).toHaveAttribute('aria-expanded', 'true');
        const recorded: string[] = [];
        const initialActive = await combo.getAttribute('aria-activedescendant');
        if (initialActive !== null) {
          recorded.push(initialActive);
        }
        for (let i = 0; i < 20; i++) {
          await page.keyboard.press('ArrowDown');
          const active = await combo.getAttribute('aria-activedescendant');
          expect(active).not.toBeNull();
          recorded.push(active ?? '');
        }

        // expect: aria-activedescendant only ever takes the values fruit-apple, fruit-banana, fruit-mango and fruit-orange; it is never fruit-cherry.
        for (const active of recorded) {
          expect(['fruit-apple', 'fruit-banana', 'fruit-mango', 'fruit-orange']).toContain(active);
          expect(active).not.toBe('fruit-cherry');
        }
        expect(recorded).not.toContain('fruit-cherry');

        // expect: #result remains "Selected: nothing" and no option has aria-selected="true".
        await expect(result).toHaveText('Selected: nothing');
        await expectNoSelection();
      });

      await test.step("Press Escape, open the listbox with the mouse, click getByRole('option', { name: 'Banana' }), reopen the combobox, an...", async () => {
        await page.keyboard.press('Escape');
        await expect(combo).toHaveAttribute('aria-expanded', 'false');

        await combo.click();
        await page.getByRole('option', { name: 'Banana' }).click();
        await combo.click();

        // expect: Before ArrowUp, the combobox text is "Banana", data-value="banana", #result "Selected: banana" and aria-activedescendant="fruit-banana".
        await expect(combo).toHaveText('Banana');
        await expect(combo).toHaveAttribute('data-value', 'banana');
        await expect(result).toHaveText('Selected: banana');
        await expect(combo).toHaveAttribute('aria-activedescendant', 'fruit-banana');

        await page.keyboard.press('ArrowUp');

        // expect: After ArrowUp, aria-activedescendant="fruit-apple" (Cherry is skipped in reverse) and #result remains "Selected: banana".
        await expect(combo).toHaveAttribute('aria-activedescendant', 'fruit-apple');
        await expect(result).toHaveText('Selected: banana');
      });
    });
  });
});

// From focus-unhandled-keys.spec.ts
test.describe('focus-unhandled-keys', () => {
  test.describe('Custom Dropdown', () => {
    test('@regression Focus behavior, unhandled keys and type-ahead', async ({ page }) => {
      const combo = page.getByRole('combobox', { name: 'Fruit' });
      const listbox = page.locator('#fruit-listbox');
      const result = page.locator('#result');
      const optionIds = [
        'fruit-apple',
        'fruit-banana',
        'fruit-cherry',
        'fruit-mango',
        'fruit-orange',
      ];

      const expectCurrent = async (currentId: string | null) => {
        for (const id of optionIds) {
          const option = page.locator(`#${id}`);
          if (id === currentId) {
            await expect(option).toHaveClass(/\bcurrent\b/);
          } else {
            await expect(option).not.toHaveClass(/\bcurrent\b/);
          }
        }
      };

      const expectNoSelection = async () => {
        for (const id of optionIds) {
          await expect(page.locator(`#${id}`)).toHaveAttribute('aria-selected', 'false');
        }
      };

      await test.step('Navigate to /custom_dropdown and press Tab six times from the initial page load, recording the focused element each t...', async () => {
        await page.goto('/custom_dropdown');
        const focusedElements: Array<{
          tag: string | null;
          id: string | null;
          ariaLabel: string | null;
          text: string | null;
          href: string | null;
        }> = [];
        for (let i = 0; i < 6; i++) {
          await page.keyboard.press('Tab');
          focusedElements.push(
            await page.evaluate(() => {
              const el = document.activeElement as HTMLElement | null;
              return {
                tag: el?.tagName ?? null,
                id: el?.id ?? null,
                ariaLabel: el?.getAttribute('aria-label') ?? null,
                text: el?.textContent?.trim() ?? null,
                href: el?.getAttribute('href') ?? null,
              };
            }),
          );
        }

        // expect: The first four focused elements are the "Skip to content" link, the "The Internet: home" link (aria-label), the combobox #fruit-combo ("Choose a fruit") and the "Elemental Selenium" footer link.
        expect(focusedElements[0]).toMatchObject({
          tag: 'A',
          href: '#content',
          text: 'Skip to content',
        });
        expect(focusedElements[1]).toMatchObject({
          tag: 'A',
          href: '/',
          ariaLabel: 'The Internet: home',
        });
        expect(focusedElements[2]).toMatchObject({
          tag: 'DIV',
          id: 'fruit-combo',
          text: 'Choose a fruit',
        });
        expect(focusedElements[3]).toMatchObject({
          tag: 'A',
          text: 'Elemental Selenium',
          href: 'https://elementalselenium.com/',
        });

        // expect: The fifth focused element is the "Sauce Labs" footer link (document focus returns to BODY afterwards).
        expect(focusedElements[4]).toMatchObject({
          tag: 'A',
          text: 'Sauce Labs',
          href: 'https://saucelabs.com/',
        });
        expect(focusedElements[5]?.tag).toBe('BODY');
        expect(await page.evaluate(() => document.activeElement?.tagName)).toBe('BODY');

        // expect: No #fruit-apple, #fruit-banana, #fruit-cherry, #fruit-mango or #fruit-orange option ever receives focus.
        for (const focused of focusedElements) {
          expect(optionIds).not.toContain(focused.id);
        }
      });

      await test.step('Click the combobox to open the listbox, then press Tab.', async () => {
        await combo.click();
        await page.keyboard.press('Tab');

        // expect: Focus moves to the "Elemental Selenium" footer link.
        await expect(page.getByRole('link', { name: 'Elemental Selenium' })).toBeFocused();

        // expect: The listbox stays open: aria-expanded="true", #fruit-listbox has no hidden attribute, aria-activedescendant="fruit-apple", and Apple has class current.
        await expect(combo).toHaveAttribute('aria-expanded', 'true');
        expect(await listbox.evaluate((el) => el.hasAttribute('hidden'))).toBe(false);
        await expect(combo).toHaveAttribute('aria-activedescendant', 'fruit-apple');
        await expect(page.locator('#fruit-apple')).toHaveClass(/\bcurrent\b/);
      });

      await test.step('Press Escape while focus is on the footer link.', async () => {
        await page.keyboard.press('Escape');

        // expect: The listbox stays open (aria-expanded="true", #fruit-listbox visible).
        await expect(combo).toHaveAttribute('aria-expanded', 'true');
        await expect(listbox).toBeVisible();
      });

      await test.step('Click the heading "Custom Dropdown".', async () => {
        await page.getByRole('heading', { level: 3, name: 'Custom Dropdown' }).click();

        // expect: The listbox closes (aria-expanded="false", #fruit-listbox hidden, no aria-activedescendant, no current class).
        await expect(combo).toHaveAttribute('aria-expanded', 'false');
        await expect(listbox).toBeHidden();
        expect(await listbox.evaluate((el) => el.hasAttribute('hidden'))).toBe(true);
        expect(await combo.getAttribute('aria-activedescendant')).toBeNull();
        await expectCurrent(null);
      });

      await test.step('Focus the combobox, press ArrowDown (open, active Apple), press ArrowDown (active Banana), then press Home, End, and...', async () => {
        await combo.focus();
        await page.keyboard.press('ArrowDown');
        await expect(combo).toHaveAttribute('aria-activedescendant', 'fruit-apple');
        await page.keyboard.press('ArrowDown');
        await expect(combo).toHaveAttribute('aria-activedescendant', 'fruit-banana');

        await page.keyboard.press('Home');

        // expect: After Home, aria-activedescendant is still fruit-banana.
        await expect(combo).toHaveAttribute('aria-activedescendant', 'fruit-banana');

        await page.keyboard.press('End');

        // expect: After End, aria-activedescendant is still fruit-banana.
        await expect(combo).toHaveAttribute('aria-activedescendant', 'fruit-banana');

        await page.keyboard.type('man');

        // expect: After typing "man", aria-activedescendant is still fruit-banana, the combobox text is still "Choose a fruit", and #result is still "Selected: nothing".
        await expect(combo).toHaveAttribute('aria-activedescendant', 'fruit-banana');
        await expect(combo).toHaveText('Choose a fruit');
        await expect(result).toHaveText('Selected: nothing');

        // expect: No option has aria-selected="true".
        await expectNoSelection();
      });

      await test.step('Press Escape to close, then type "ban" while the combobox is focused.', async () => {
        await page.keyboard.press('Escape');
        await page.keyboard.type('ban');

        // expect: The listbox stays closed (aria-expanded="false", #fruit-listbox hidden).
        await expect(page.getByRole('listbox')).toHaveCount(0);
        await expect(combo).toHaveAttribute('aria-expanded', 'false');
        await expect(listbox).toBeHidden();
        expect(await listbox.evaluate((el) => el.hasAttribute('hidden'))).toBe(true);

        // expect: The combobox text is "Choose a fruit" and #result is "Selected: nothing".
        await expect(combo).toHaveText('Choose a fruit');
        await expect(result).toHaveText('Selected: nothing');
      });
    });
  });
});

// From initial-state.spec.ts
test.describe('initial-state', () => {
  test.describe('Custom Dropdown', () => {
    test('@regression Initial state of the custom dropdown', async ({ page }) => {
      await test.step('Navigate to https://the-internet.herokuapp.com/custom_dropdown.', async () => {
        await page.goto('/custom_dropdown');

        // expect: Page title is "The Internet".
        await expect(page).toHaveTitle('The Internet');

        // expect: Heading level 3 "Custom Dropdown" is visible.
        await expect(
          page.getByRole('heading', { level: 3, name: 'Custom Dropdown' }),
        ).toBeVisible();

        // expect: The description paragraph mentioning "divs with ARIA roles" is visible.
        await expect(page.locator('#content p', { hasText: 'divs with ARIA roles' })).toBeVisible();

        // expect: The label div #fruit-label with text "Fruit" is visible.
        await expect(page.locator('#fruit-label')).toBeVisible();
        await expect(page.locator('#fruit-label')).toHaveText('Fruit');
      });

      await test.step("Inspect the combobox by role and name: getByRole('combobox', { name: 'Fruit' }).", async () => {
        const combo = page.getByRole('combobox', { name: 'Fruit' });

        // expect: Exactly one combobox matches and it is visible and enabled.
        await expect(combo).toHaveCount(1);
        await expect(combo).toBeVisible();
        await expect(combo).toBeEnabled();

        // expect: Its text is "Choose a fruit".
        await expect(combo).toHaveText('Choose a fruit');

        // expect: It has role="combobox", tabindex="0", aria-labelledby="fruit-label", aria-haspopup="listbox", aria-controls="fruit-listbox" and aria-expanded="false".
        await expect(combo).toHaveAttribute('role', 'combobox');
        await expect(combo).toHaveAttribute('tabindex', '0');
        await expect(combo).toHaveAttribute('aria-labelledby', 'fruit-label');
        await expect(combo).toHaveAttribute('aria-haspopup', 'listbox');
        await expect(combo).toHaveAttribute('aria-controls', 'fruit-listbox');
        await expect(combo).toHaveAttribute('aria-expanded', 'false');

        // expect: It has no aria-activedescendant attribute and no data-value attribute.
        expect(await combo.getAttribute('aria-activedescendant')).toBeNull();
        expect(await combo.getAttribute('data-value')).toBeNull();
      });

      await test.step('Inspect the closed listbox state.', async () => {
        const listbox = page.locator('#fruit-listbox');

        // expect: #fruit-listbox is attached in the DOM with the hidden attribute and is not visible.
        await expect(listbox).toBeAttached();
        expect(await listbox.evaluate((el) => el.hasAttribute('hidden'))).toBe(true);
        await expect(listbox).toBeHidden();

        // expect: getByRole('listbox') count is 0 and getByRole('option') count is 0.
        await expect(page.getByRole('listbox')).toHaveCount(0);
        await expect(page.getByRole('option')).toHaveCount(0);

        // expect: getByRole('option', { includeHidden: true }) count is 5 with names in DOM order: "Apple", "Banana", "Cherry (out of stock)", "Mango", "Orange".
        const allOptions = page.getByRole('option', { includeHidden: true });
        await expect(allOptions).toHaveCount(5);
        await expect(allOptions).toHaveText([
          'Apple',
          'Banana',
          'Cherry (out of stock)',
          'Mango',
          'Orange',
        ]);

        // expect: All five options have aria-selected="false" and no tabindex.
        for (let i = 0; i < 5; i++) {
          const option = allOptions.nth(i);
          await expect(option).toHaveAttribute('aria-selected', 'false');
          expect(await option.getAttribute('tabindex')).toBeNull();
        }

        // expect: "Cherry (out of stock)" has aria-disabled="true" and no disabled attribute.
        const cherry = page.locator('#fruit-cherry');
        await expect(cherry).toHaveText('Cherry (out of stock)');
        await expect(cherry).toHaveAttribute('aria-disabled', 'true');
        expect(await cherry.getAttribute('disabled')).toBeNull();

        // expect: #result text is exactly "Selected: nothing".
        await expect(page.locator('#result')).toHaveText('Selected: nothing');
      });
    });
  });
});

// From keyboard-navigation.spec.ts
test.describe('keyboard-navigation', () => {
  test.describe('Custom Dropdown', () => {
    test('@regression Arrow navigation skips the disabled option and wraps', async ({ page }) => {
      const combo = page.getByRole('combobox', { name: 'Fruit' });
      const result = page.locator('#result');
      const optionIds = [
        'fruit-apple',
        'fruit-banana',
        'fruit-cherry',
        'fruit-mango',
        'fruit-orange',
      ];

      const expectCurrent = async (currentId: string | null) => {
        for (const id of optionIds) {
          const option = page.locator(`#${id}`);
          if (id === currentId) {
            await expect(option).toHaveClass(/\bcurrent\b/);
          } else {
            await expect(option).not.toHaveClass(/\bcurrent\b/);
          }
        }
      };

      const expectNoSelection = async () => {
        for (const id of optionIds) {
          await expect(page.locator(`#${id}`)).toHaveAttribute('aria-selected', 'false');
        }
      };

      await test.step('Navigate to /custom_dropdown, focus the combobox, and press ArrowDown to open the listbox.', async () => {
        await page.goto('/custom_dropdown');
        await combo.focus();
        await page.keyboard.press('ArrowDown');

        // expect: The combobox has aria-activedescendant="fruit-apple" and Apple has class current.
        await expect(combo).toHaveAttribute('aria-activedescendant', 'fruit-apple');
        await expectCurrent('fruit-apple');
      });

      await test.step('Press ArrowDown six times, checking aria-activedescendant after each press.', async () => {
        const downSequence = [
          'fruit-banana',
          'fruit-mango',
          'fruit-orange',
          'fruit-apple',
          'fruit-banana',
          'fruit-mango',
        ];
        const recordedDown: string[] = [];
        for (const expectedId of downSequence) {
          await page.keyboard.press('ArrowDown');
          recordedDown.push((await combo.getAttribute('aria-activedescendant')) ?? '');

          // expect: The six active options in order are fruit-banana, fruit-mango, fruit-orange, fruit-apple, fruit-banana, fruit-mango (Cherry is skipped and navigation wraps from Orange back to Apple).
          await expect(combo).toHaveAttribute('aria-activedescendant', expectedId);

          // expect: After each press, the active option (and only that option) has class current.
          await expectCurrent(expectedId);

          // expect: fruit-cherry never becomes aria-activedescendant and never has class current.
          await expect(combo).not.toHaveAttribute('aria-activedescendant', 'fruit-cherry');
          await expect(page.locator('#fruit-cherry')).not.toHaveClass(/\bcurrent\b/);

          // expect: No option has aria-selected="true", the combobox text stays "Choose a fruit", and #result stays "Selected: nothing".
          await expectNoSelection();
          await expect(combo).toHaveText('Choose a fruit');
          await expect(result).toHaveText('Selected: nothing');
        }
        expect(recordedDown).toEqual(downSequence);
        expect(recordedDown).not.toContain('fruit-cherry');
      });

      await test.step('With aria-activedescendant="fruit-mango", press ArrowUp three times.', async () => {
        await expect(combo).toHaveAttribute('aria-activedescendant', 'fruit-mango');
        const upSequence = ['fruit-banana', 'fruit-apple', 'fruit-orange'];
        const recordedUp: string[] = [];
        for (const expectedId of upSequence) {
          await page.keyboard.press('ArrowUp');
          const active = await combo.getAttribute('aria-activedescendant');
          recordedUp.push(active ?? '');

          // expect: The three active options in order are fruit-banana, fruit-apple, fruit-orange (Cherry is skipped and navigation wraps from Apple back to Orange).
          await expect(combo).toHaveAttribute('aria-activedescendant', expectedId);
          await expectCurrent(expectedId);

          // expect: No option has aria-selected="true", the combobox text stays "Choose a fruit", and #result stays "Selected: nothing".
          await expectNoSelection();
          await expect(combo).toHaveText('Choose a fruit');
          await expect(result).toHaveText('Selected: nothing');
        }
        expect(recordedUp).toEqual(upSequence);
      });

      await test.step('Press ArrowDown twenty more times, recording aria-activedescendant after each press.', async () => {
        const recordedMore: string[] = [];
        for (let i = 0; i < 20; i++) {
          await page.keyboard.press('ArrowDown');
          const active = await combo.getAttribute('aria-activedescendant');
          recordedMore.push(active ?? '');

          // expect: fruit-cherry is never recorded as aria-activedescendant and never gains class current.
          await expect(combo).not.toHaveAttribute('aria-activedescendant', 'fruit-cherry');
          await expect(page.locator('#fruit-cherry')).not.toHaveClass(/\bcurrent\b/);
        }

        // expect: Every recorded value is one of fruit-apple, fruit-banana, fruit-mango, fruit-orange.
        expect(recordedMore).toHaveLength(20);
        for (const active of recordedMore) {
          expect(['fruit-apple', 'fruit-banana', 'fruit-mango', 'fruit-orange']).toContain(active);
        }
        expect(recordedMore).not.toContain('fruit-cherry');
        await expect(page.locator('#fruit-cherry')).not.toHaveClass(/\bcurrent\b/);
      });
    });
  });
});

// From keyboard-open-close.spec.ts
test.describe('keyboard-open-close', () => {
  test.describe('Custom Dropdown', () => {
    test('@regression Open and close the dropdown with the keyboard', async ({ page }) => {
      const combo = page.getByRole('combobox', { name: 'Fruit' });
      const listbox = page.locator('#fruit-listbox');
      const result = page.locator('#result');
      const optionIds = [
        'fruit-apple',
        'fruit-banana',
        'fruit-cherry',
        'fruit-mango',
        'fruit-orange',
      ];

      const expectCurrent = async (currentId: string | null) => {
        for (const id of optionIds) {
          const option = page.locator(`#${id}`);
          if (id === currentId) {
            await expect(option).toHaveClass(/\bcurrent\b/);
          } else {
            await expect(option).not.toHaveClass(/\bcurrent\b/);
          }
        }
      };

      const expectNoSelection = async () => {
        for (const id of optionIds) {
          await expect(page.locator(`#${id}`)).toHaveAttribute('aria-selected', 'false');
        }
      };

      const expectClosed = async () => {
        await expect(page.getByRole('listbox')).toHaveCount(0);
        await expect(listbox).toBeHidden();
        expect(await listbox.evaluate((el) => el.hasAttribute('hidden'))).toBe(true);
        await expect(combo).toHaveAttribute('aria-expanded', 'false');
        expect(await combo.getAttribute('aria-activedescendant')).toBeNull();
        await expectCurrent(null);
      };

      await test.step("Navigate to /custom_dropdown, focus getByRole('combobox', { name: 'Fruit' }), and press ArrowDown.", async () => {
        await page.goto('/custom_dropdown');
        await combo.focus();
        await page.keyboard.press('ArrowDown');

        // expect: The listbox becomes visible and the combobox has aria-expanded="true".
        await expect(page.getByRole('listbox', { name: 'Fruit' })).toBeVisible();
        await expect(listbox).toBeVisible();
        await expect(combo).toHaveAttribute('aria-expanded', 'true');

        // expect: The combobox has aria-activedescendant="fruit-apple" and Apple has class current.
        await expect(combo).toHaveAttribute('aria-activedescendant', 'fruit-apple');
        await expectCurrent('fruit-apple');

        // expect: #result is still "Selected: nothing".
        await expect(result).toHaveText('Selected: nothing');
      });

      await test.step('Press Escape.', async () => {
        await page.keyboard.press('Escape');

        // expect: The listbox is hidden and the combobox has aria-expanded="false".
        await expectClosed();

        // expect: The combobox has no aria-activedescendant attribute and no option has class current.
        expect(await combo.getAttribute('aria-activedescendant')).toBeNull();
        await expectCurrent(null);

        // expect: The combobox text is "Choose a fruit" and #result is "Selected: nothing".
        await expect(combo).toHaveText('Choose a fruit');
        await expect(result).toHaveText('Selected: nothing');
      });

      await test.step('With the combobox focused, press Space, then press Escape.', async () => {
        await combo.focus();
        await page.keyboard.press('Space');

        // expect: Space opens the listbox: visible, aria-expanded="true", aria-activedescendant="fruit-apple", Apple has class current.
        await expect(listbox).toBeVisible();
        await expect(combo).toHaveAttribute('aria-expanded', 'true');
        await expect(combo).toHaveAttribute('aria-activedescendant', 'fruit-apple');
        await expectCurrent('fruit-apple');

        await page.keyboard.press('Escape');

        // expect: After Escape the listbox is hidden, aria-expanded="false", and there is no aria-activedescendant and no current class.
        await expectClosed();
      });

      await test.step('With the combobox focused, press Enter, then press Escape.', async () => {
        await combo.focus();
        await page.keyboard.press('Enter');

        // expect: Enter opens the listbox (aria-expanded="true", aria-activedescendant="fruit-apple", Apple current).
        await expect(listbox).toBeVisible();
        await expect(combo).toHaveAttribute('aria-expanded', 'true');
        await expect(combo).toHaveAttribute('aria-activedescendant', 'fruit-apple');
        await expectCurrent('fruit-apple');

        // expect: Enter does not change the selection: combobox text "Choose a fruit", #result "Selected: nothing", no option aria-selected="true".
        await expect(combo).toHaveText('Choose a fruit');
        await expect(result).toHaveText('Selected: nothing');
        await expectNoSelection();

        await page.keyboard.press('Escape');

        // expect: After Escape the listbox is hidden, aria-expanded="false", and there is no aria-activedescendant and no current class.
        await expectClosed();
      });

      await test.step('With the combobox focused, press ArrowUp, then press Escape.', async () => {
        await combo.focus();
        await page.keyboard.press('ArrowUp');

        // expect: ArrowUp opens the listbox with aria-expanded="true" and aria-activedescendant="fruit-apple" (the first option, not Orange).
        await expect(listbox).toBeVisible();
        await expect(combo).toHaveAttribute('aria-expanded', 'true');
        await expect(combo).toHaveAttribute('aria-activedescendant', 'fruit-apple');

        await page.keyboard.press('Escape');

        // expect: After Escape the listbox is hidden, aria-expanded="false", and there is no aria-activedescendant and no current class.
        await expectClosed();
      });

      await test.step('With the listbox closed and the combobox focused, press Escape.', async () => {
        await combo.focus();
        await page.keyboard.press('Escape');

        // expect: Nothing changes: listbox hidden, aria-expanded="false", combobox text "Choose a fruit", #result "Selected: nothing", no aria-activedescendant.
        await expectClosed();
        await expect(combo).toHaveText('Choose a fruit');
        await expect(result).toHaveText('Selected: nothing');
        expect(await combo.getAttribute('aria-activedescendant')).toBeNull();
      });
    });
  });
});

// From keyboard-select.spec.ts
test.describe('keyboard-select', () => {
  test.describe('Custom Dropdown', () => {
    test('@regression Keyboard selection with Enter and Space, and Escape preserves selection', async ({
      page,
    }) => {
      const combo = page.getByRole('combobox', { name: 'Fruit' });
      const listbox = page.locator('#fruit-listbox');
      const result = page.locator('#result');
      const optionIds = [
        'fruit-apple',
        'fruit-banana',
        'fruit-cherry',
        'fruit-mango',
        'fruit-orange',
      ];

      const expectSelected = async (selectedId: string) => {
        for (const id of optionIds) {
          await expect(page.locator(`#${id}`)).toHaveAttribute(
            'aria-selected',
            id === selectedId ? 'true' : 'false',
          );
        }
      };

      const expectCurrent = async (currentId: string | null) => {
        for (const id of optionIds) {
          const option = page.locator(`#${id}`);
          if (id === currentId) {
            await expect(option).toHaveClass(/\bcurrent\b/);
          } else {
            await expect(option).not.toHaveClass(/\bcurrent\b/);
          }
        }
      };

      const expectClosed = async () => {
        await expect(page.getByRole('listbox')).toHaveCount(0);
        expect(await listbox.evaluate((el) => el.hasAttribute('hidden'))).toBe(true);
        await expect(combo).toHaveAttribute('aria-expanded', 'false');
        expect(await combo.getAttribute('aria-activedescendant')).toBeNull();
      };

      await test.step('Navigate to /custom_dropdown, focus the combobox, press ArrowDown to open (active Apple), then press Enter.', async () => {
        await page.goto('/custom_dropdown');
        await combo.focus();
        await page.keyboard.press('ArrowDown');
        await expect(combo).toHaveAttribute('aria-activedescendant', 'fruit-apple');
        await page.keyboard.press('Enter');

        // expect: The combobox text becomes "Apple" and it has data-value="apple".
        await expect(combo).toHaveText('Apple');
        await expect(combo).toHaveAttribute('data-value', 'apple');

        // expect: #result text is exactly "Selected: apple".
        await expect(result).toHaveText('Selected: apple');

        // expect: Apple has aria-selected="true" and all other options have aria-selected="false".
        await expectSelected('fruit-apple');

        // expect: The listbox is hidden, the combobox has aria-expanded="false" and no aria-activedescendant attribute, and no option has class current.
        await expectClosed();
        await expectCurrent(null);

        // expect: Focus remains on the combobox #fruit-combo.
        await expect(page.locator('#fruit-combo')).toBeFocused();
      });

      await test.step('Press ArrowDown (reopens with active Apple), press ArrowDown again (active Banana), then press Space.', async () => {
        await page.keyboard.press('ArrowDown');
        await expect(combo).toHaveAttribute('aria-activedescendant', 'fruit-apple');
        await page.keyboard.press('ArrowDown');

        // expect: The combobox has aria-activedescendant="fruit-banana" before Space is pressed.
        await expect(combo).toHaveAttribute('aria-activedescendant', 'fruit-banana');

        await page.keyboard.press('Space');

        // expect: After Space, the combobox text becomes "Banana" and it has data-value="banana".
        await expect(combo).toHaveText('Banana');
        await expect(combo).toHaveAttribute('data-value', 'banana');

        // expect: #result text is exactly "Selected: banana".
        await expect(result).toHaveText('Selected: banana');

        // expect: Banana has aria-selected="true", Apple has aria-selected="false", and all other options have aria-selected="false".
        await expectSelected('fruit-banana');
        await expect(page.locator('#fruit-apple')).toHaveAttribute('aria-selected', 'false');

        // expect: The listbox is hidden, aria-expanded="false", no aria-activedescendant, and focus is on the combobox #fruit-combo.
        await expectClosed();
        await expect(page.locator('#fruit-combo')).toBeFocused();
      });

      await test.step('Press ArrowDown to reopen (active Banana), press ArrowDown once more (active Mango), then press Escape.', async () => {
        await page.keyboard.press('ArrowDown');
        await expect(combo).toHaveAttribute('aria-activedescendant', 'fruit-banana');
        await page.keyboard.press('ArrowDown');

        // expect: Before Escape, aria-activedescendant="fruit-mango" and Mango has class current.
        await expect(combo).toHaveAttribute('aria-activedescendant', 'fruit-mango');
        await expect(page.locator('#fruit-mango')).toHaveClass(/\bcurrent\b/);

        await page.keyboard.press('Escape');

        // expect: After Escape, the listbox is hidden, aria-expanded="false", the combobox has no aria-activedescendant, and no option has class current.
        await expectClosed();
        await expectCurrent(null);

        // expect: The selection is unchanged: combobox text "Banana", data-value="banana", #result "Selected: banana", Banana is the only option with aria-selected="true".
        await expect(combo).toHaveText('Banana');
        await expect(combo).toHaveAttribute('data-value', 'banana');
        await expect(result).toHaveText('Selected: banana');
        await expectSelected('fruit-banana');
      });

      await test.step('With the combobox focused and the listbox closed, press Enter.', async () => {
        await page.keyboard.press('Enter');

        // expect: The listbox opens with aria-expanded="true" and aria-activedescendant="fruit-banana" (the selected option).
        await expect(listbox).toBeVisible();
        await expect(combo).toHaveAttribute('aria-expanded', 'true');
        await expect(combo).toHaveAttribute('aria-activedescendant', 'fruit-banana');

        // expect: The selection is unchanged: combobox text "Banana", #result "Selected: banana", Banana is the only option with aria-selected="true".
        await expect(combo).toHaveText('Banana');
        await expect(result).toHaveText('Selected: banana');
        await expectSelected('fruit-banana');
      });

      await test.step('Press ArrowDown (active Mango) and then Enter.', async () => {
        await page.keyboard.press('ArrowDown');

        // expect: aria-activedescendant="fruit-mango" before Enter.
        await expect(combo).toHaveAttribute('aria-activedescendant', 'fruit-mango');

        await page.keyboard.press('Enter');

        // expect: The combobox text becomes "Mango" and it has data-value="mango".
        await expect(combo).toHaveText('Mango');
        await expect(combo).toHaveAttribute('data-value', 'mango');

        // expect: #result text is exactly "Selected: mango".
        await expect(result).toHaveText('Selected: mango');

        // expect: Mango is the only option with aria-selected="true" and Banana has aria-selected="false".
        await expectSelected('fruit-mango');
        await expect(page.locator('#fruit-banana')).toHaveAttribute('aria-selected', 'false');

        // expect: The listbox is hidden, aria-expanded="false", no aria-activedescendant, and focus is on the combobox #fruit-combo.
        await expectClosed();
        await expect(page.locator('#fruit-combo')).toBeFocused();
      });
    });
  });
});

// From mouse-open-close.spec.ts
test.describe('mouse-open-close', () => {
  test.describe('Custom Dropdown', () => {
    test('@regression Open and close the dropdown with the mouse', async ({ page }) => {
      const combo = page.getByRole('combobox', { name: 'Fruit' });
      const listbox = page.locator('#fruit-listbox');
      const result = page.locator('#result');
      const optionIds = [
        'fruit-apple',
        'fruit-banana',
        'fruit-cherry',
        'fruit-mango',
        'fruit-orange',
      ];

      const expectCurrent = async (currentId: string | null) => {
        for (const id of optionIds) {
          const option = page.locator(`#${id}`);
          if (id === currentId) {
            await expect(option).toHaveClass(/\bcurrent\b/);
          } else {
            await expect(option).not.toHaveClass(/\bcurrent\b/);
          }
        }
      };

      const expectNoSelection = async () => {
        for (const id of optionIds) {
          await expect(page.locator(`#${id}`)).toHaveAttribute('aria-selected', 'false');
        }
      };

      await test.step("Navigate to /custom_dropdown and click the combobox getByRole('combobox', { name: 'Fruit' }).", async () => {
        await page.goto('/custom_dropdown');
        await combo.click();

        // expect: getByRole('listbox', { name: 'Fruit' }) becomes visible and #fruit-listbox no longer has the hidden attribute.
        await expect(page.getByRole('listbox', { name: 'Fruit' })).toBeVisible();
        expect(await listbox.evaluate((el) => el.hasAttribute('hidden'))).toBe(false);

        // expect: The combobox has aria-expanded="true" and aria-activedescendant="fruit-apple".
        await expect(combo).toHaveAttribute('aria-expanded', 'true');
        await expect(combo).toHaveAttribute('aria-activedescendant', 'fruit-apple');

        // expect: getByRole('option') count is 5 and the option names are "Apple", "Banana", "Cherry (out of stock)", "Mango", "Orange".
        const options = page.getByRole('option');
        await expect(options).toHaveCount(5);
        await expect(options).toHaveText([
          'Apple',
          'Banana',
          'Cherry (out of stock)',
          'Mango',
          'Orange',
        ]);

        // expect: Apple has class current and no other option has class current.
        await expectCurrent('fruit-apple');

        // expect: No option has aria-selected="true" and #result is still "Selected: nothing".
        await expectNoSelection();
        await expect(result).toHaveText('Selected: nothing');
      });

      await test.step('Click the combobox again.', async () => {
        await combo.click();

        // expect: The listbox is hidden (getByRole('listbox') count is 0, #fruit-listbox has hidden).
        await expect(page.getByRole('listbox')).toHaveCount(0);
        expect(await listbox.evaluate((el) => el.hasAttribute('hidden'))).toBe(true);

        // expect: The combobox has aria-expanded="false", no aria-activedescendant attribute, and text "Choose a fruit".
        await expect(combo).toHaveAttribute('aria-expanded', 'false');
        expect(await combo.getAttribute('aria-activedescendant')).toBeNull();
        await expect(combo).toHaveText('Choose a fruit');

        // expect: No option has class current, no option has aria-selected="true", and #result is "Selected: nothing".
        await expectCurrent(null);
        await expectNoSelection();
        await expect(result).toHaveText('Selected: nothing');
      });

      await test.step('Click the combobox to open it again, then click the heading "Custom Dropdown" (outside #fruit-select).', async () => {
        await combo.click();
        await expect(page.getByRole('listbox', { name: 'Fruit' })).toBeVisible();
        await page.getByRole('heading', { level: 3, name: 'Custom Dropdown' }).click();

        // expect: The listbox closes: aria-expanded="false", #fruit-listbox has hidden, and getByRole('option') count is 0.
        await expect(combo).toHaveAttribute('aria-expanded', 'false');
        expect(await listbox.evaluate((el) => el.hasAttribute('hidden'))).toBe(true);
        await expect(page.getByRole('option')).toHaveCount(0);

        // expect: The combobox has no aria-activedescendant attribute and no option has class current.
        expect(await combo.getAttribute('aria-activedescendant')).toBeNull();
        await expectCurrent(null);

        // expect: The combobox text is still "Choose a fruit" and #result is still "Selected: nothing".
        await expect(combo).toHaveText('Choose a fruit');
        await expect(result).toHaveText('Selected: nothing');
      });

      await test.step('Click the label div #fruit-label ("Fruit").', async () => {
        await page.locator('#fruit-label').click();

        // expect: The listbox remains hidden and the combobox keeps aria-expanded="false" (clicking the label does not open the listbox).
        await expect(page.getByRole('listbox')).toHaveCount(0);
        expect(await listbox.evaluate((el) => el.hasAttribute('hidden'))).toBe(true);
        await expect(combo).toHaveAttribute('aria-expanded', 'false');
      });
    });
  });
});

// From mouse-select.spec.ts
test.describe('mouse-select', () => {
  test.describe('Custom Dropdown', () => {
    test('@regression Select and change the fruit with the mouse', async ({ page }) => {
      const combo = page.getByRole('combobox', { name: 'Fruit' });
      const listbox = page.locator('#fruit-listbox');
      const result = page.locator('#result');
      const optionIds = [
        'fruit-apple',
        'fruit-banana',
        'fruit-cherry',
        'fruit-mango',
        'fruit-orange',
      ];

      const expectSelected = async (selectedId: string) => {
        for (const id of optionIds) {
          await expect(page.locator(`#${id}`)).toHaveAttribute(
            'aria-selected',
            id === selectedId ? 'true' : 'false',
          );
        }
      };

      await test.step("Navigate to /custom_dropdown, click the combobox, then click getByRole('option', { name: 'Banana' }).", async () => {
        await page.goto('/custom_dropdown');
        await combo.click();
        await page.getByRole('option', { name: 'Banana' }).click();

        // expect: The combobox text becomes "Banana" and it has data-value="banana".
        await expect(combo).toHaveText('Banana');
        await expect(combo).toHaveAttribute('data-value', 'banana');

        // expect: The listbox is hidden, the combobox has aria-expanded="false", and it has no aria-activedescendant attribute.
        await expect(page.getByRole('listbox')).toHaveCount(0);
        expect(await listbox.evaluate((el) => el.hasAttribute('hidden'))).toBe(true);
        await expect(combo).toHaveAttribute('aria-expanded', 'false');
        expect(await combo.getAttribute('aria-activedescendant')).toBeNull();

        // expect: #result text is exactly "Selected: banana" (uses the option's data-value, not its label).
        await expect(result).toHaveText('Selected: banana');

        // expect: Banana has aria-selected="true" and all other options have aria-selected="false".
        await expectSelected('fruit-banana');

        // expect: Focus is on the combobox #fruit-combo.
        await expect(page.locator('#fruit-combo')).toBeFocused();
      });

      await test.step("Click the combobox again, then click getByRole('option', { name: 'Mango' }).", async () => {
        await combo.click();

        // expect: On reopen, the combobox has aria-activedescendant="fruit-banana" and Banana has class current.
        await expect(combo).toHaveAttribute('aria-activedescendant', 'fruit-banana');
        await expect(page.locator('#fruit-banana')).toHaveClass(/\bcurrent\b/);

        await page.getByRole('option', { name: 'Mango' }).click();

        // expect: After clicking Mango, the combobox text becomes "Mango" and it has data-value="mango".
        await expect(combo).toHaveText('Mango');
        await expect(combo).toHaveAttribute('data-value', 'mango');

        // expect: The listbox is hidden and the combobox has aria-expanded="false" and no aria-activedescendant attribute.
        await expect(page.getByRole('listbox')).toHaveCount(0);
        expect(await listbox.evaluate((el) => el.hasAttribute('hidden'))).toBe(true);
        await expect(combo).toHaveAttribute('aria-expanded', 'false');
        expect(await combo.getAttribute('aria-activedescendant')).toBeNull();

        // expect: #result text is exactly "Selected: mango".
        await expect(result).toHaveText('Selected: mango');

        // expect: Mango has aria-selected="true", Banana has aria-selected="false", and the other three options have aria-selected="false".
        await expectSelected('fruit-mango');
        await expect(page.locator('#fruit-banana')).toHaveAttribute('aria-selected', 'false');

        // expect: Focus is back on the combobox #fruit-combo.
        await expect(page.locator('#fruit-combo')).toBeFocused();
      });

      await test.step("Click the combobox, then click getByRole('option', { name: 'Mango' }) again.", async () => {
        await combo.click();
        await page.getByRole('option', { name: 'Mango' }).click();

        // expect: The state is unchanged: combobox text "Mango", data-value="mango", #result "Selected: mango".
        await expect(combo).toHaveText('Mango');
        await expect(combo).toHaveAttribute('data-value', 'mango');
        await expect(result).toHaveText('Selected: mango');

        // expect: Mango is still the only option with aria-selected="true".
        await expectSelected('fruit-mango');

        // expect: The listbox is hidden and the combobox has aria-expanded="false".
        await expect(page.getByRole('listbox')).toHaveCount(0);
        expect(await listbox.evaluate((el) => el.hasAttribute('hidden'))).toBe(true);
        await expect(combo).toHaveAttribute('aria-expanded', 'false');
      });
    });
  });
});

// From reload-reset.spec.ts
test.describe('reload-reset', () => {
  test.describe('Custom Dropdown', () => {
    test('@regression Reload resets the dropdown state', async ({ page }) => {
      const combo = page.getByRole('combobox', { name: 'Fruit' });
      const listbox = page.locator('#fruit-listbox');
      const result = page.locator('#result');
      const optionIds = [
        'fruit-apple',
        'fruit-banana',
        'fruit-cherry',
        'fruit-mango',
        'fruit-orange',
      ];

      const expectSelected = async (selectedId: string) => {
        for (const id of optionIds) {
          await expect(page.locator(`#${id}`)).toHaveAttribute(
            'aria-selected',
            id === selectedId ? 'true' : 'false',
          );
        }
      };

      await test.step("Navigate to /custom_dropdown, open the combobox, and click getByRole('option', { name: 'Orange' }).", async () => {
        await page.goto('/custom_dropdown');
        await combo.click();
        await page.getByRole('option', { name: 'Orange' }).click();

        // expect: The combobox text is "Orange" with data-value="orange".
        await expect(combo).toHaveText('Orange');
        await expect(combo).toHaveAttribute('data-value', 'orange');

        // expect: #result is "Selected: orange" and Orange is the only option with aria-selected="true".
        await expect(result).toHaveText('Selected: orange');
        await expectSelected('fruit-orange');

        // expect: The listbox is hidden and the combobox has aria-expanded="false".
        await expect(page.getByRole('listbox')).toHaveCount(0);
        await expect(listbox).toBeHidden();
        await expect(combo).toHaveAttribute('aria-expanded', 'false');
      });

      await test.step('Reload the page (page.reload()).', async () => {
        await page.reload();

        // expect: The combobox text is "Choose a fruit" and it has no data-value attribute.
        await expect(combo).toHaveText('Choose a fruit');
        expect(await combo.getAttribute('data-value')).toBeNull();

        // expect: The combobox has aria-expanded="false" and no aria-activedescendant attribute.
        await expect(combo).toHaveAttribute('aria-expanded', 'false');
        expect(await combo.getAttribute('aria-activedescendant')).toBeNull();

        // expect: #fruit-listbox is in the DOM with the hidden attribute and getByRole('option') count is 0.
        await expect(listbox).toBeAttached();
        expect(await listbox.evaluate((el) => el.hasAttribute('hidden'))).toBe(true);
        await expect(page.getByRole('option')).toHaveCount(0);

        // expect: All five options (via includeHidden: true) have aria-selected="false" and no option has class current.
        const allOptions = page.getByRole('option', { includeHidden: true });
        await expect(allOptions).toHaveCount(5);
        for (let i = 0; i < 5; i++) {
          const option = allOptions.nth(i);
          await expect(option).toHaveAttribute('aria-selected', 'false');
          await expect(option).not.toHaveClass(/\bcurrent\b/);
        }

        // expect: #result text is "Selected: nothing".
        await expect(result).toHaveText('Selected: nothing');
      });

      await test.step('Focus the combobox, press ArrowDown, press ArrowDown twice, and press Enter to select Mango with the keyboard; then r...', async () => {
        await combo.focus();
        await page.keyboard.press('ArrowDown');
        await page.keyboard.press('ArrowDown');
        await page.keyboard.press('ArrowDown');
        await expect(combo).toHaveAttribute('aria-activedescendant', 'fruit-mango');
        await page.keyboard.press('Enter');

        // expect: Before the second reload, the combobox text is "Mango", data-value="mango", #result is "Selected: mango", and Mango is the only option with aria-selected="true".
        await expect(combo).toHaveText('Mango');
        await expect(combo).toHaveAttribute('data-value', 'mango');
        await expect(result).toHaveText('Selected: mango');
        await expectSelected('fruit-mango');

        await page.reload();

        // expect: After the second reload, the combobox text is "Choose a fruit" with no data-value, aria-expanded="false" and no aria-activedescendant.
        await expect(combo).toHaveText('Choose a fruit');
        expect(await combo.getAttribute('data-value')).toBeNull();
        await expect(combo).toHaveAttribute('aria-expanded', 'false');
        expect(await combo.getAttribute('aria-activedescendant')).toBeNull();

        // expect: getByRole('option') count is 0, all hidden options have aria-selected="false", and #result is "Selected: nothing".
        await expect(page.getByRole('option')).toHaveCount(0);
        const hiddenOptions = page.getByRole('option', { includeHidden: true });
        await expect(hiddenOptions).toHaveCount(5);
        for (let i = 0; i < 5; i++) {
          await expect(hiddenOptions.nth(i)).toHaveAttribute('aria-selected', 'false');
        }
        await expect(result).toHaveText('Selected: nothing');
      });
    });
  });
});
