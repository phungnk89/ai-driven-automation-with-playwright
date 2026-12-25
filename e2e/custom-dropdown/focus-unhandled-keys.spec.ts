// spec: specs/custom-dropdown.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Custom Dropdown', () => {
  test('Focus behavior, unhandled keys and type-ahead', async ({ page }) => {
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
