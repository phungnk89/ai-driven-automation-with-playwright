// spec: specs/dropdown.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { fullUrl } from '../../data/urls';

test.describe('Keyboard and edge cases', () => {
  test('Dropdown is keyboard focusable and type-ahead selects an option', async ({ page }) => {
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
