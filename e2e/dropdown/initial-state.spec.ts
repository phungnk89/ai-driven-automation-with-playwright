// spec: specs/dropdown.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Dropdown selection', () => {
  test('Initial page state', async ({ page }) => {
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
