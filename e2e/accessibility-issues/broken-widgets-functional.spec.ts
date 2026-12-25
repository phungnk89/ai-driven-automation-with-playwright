// spec: specs/accessibility-issues.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Broken variant (default)', () => {
  test('Broken widgets remain functional but inert controls do nothing', async ({ page }) => {
    const navigations: string[] = [];
    const dialogs: string[] = [];
    page.on('framenavigated', (frame) => {
      if (frame === page.mainFrame()) navigations.push(frame.url());
    });
    page.on('dialog', (dialog) => {
      dialogs.push(dialog.message());
      void dialog.dismiss();
    });

    await test.step("Navigate to /accessibility_issues and type 'hello' into #search-input.", async () => {
      await page.goto('/accessibility_issues');
      const searchInput = page.locator('#search-input');
      await searchInput.fill('hello');

      // expect: The input value becomes 'hello'.
      await expect(searchInput).toHaveValue('hello');
    });

    await test.step("Select the 'Large' option in #size-select.", async () => {
      const sizeSelect = page.locator('#size-select');
      await sizeSelect.selectOption('Large');

      // expect: The select value becomes 'Large'.
      await expect(sizeSelect).toHaveValue('Large');
    });

    await test.step('Click #icon-button.', async () => {
      const iconButton = page.locator('#icon-button');
      const navigationsBeforeClick = navigations.length;
      await iconButton.click();

      // expect: The URL remains https://the-internet.herokuapp.com/accessibility_issues.
      await expect(page).toHaveURL('/accessibility_issues');

      // expect: No navigation, dialog or page change occurs.
      expect(navigations.slice(navigationsBeforeClick)).toEqual([]);
      expect(dialogs).toEqual([]);

      // expect: The button receives focus.
      await expect(iconButton).toBeFocused();
    });

    await test.step('Click #icon-link.', async () => {
      const iconLink = page.locator('#icon-link');
      await iconLink.click();

      // expect: The browser navigates to /accessibility_issues (the same URL).
      await expect(page).toHaveURL('/accessibility_issues');

      // expect: The page still renders the broken variant with #profile-image alt absent.
      await expect(page.locator('#mode')).toContainText(
        'This page has accessibility issues on purpose',
      );
      expect(await page.locator('#profile-image').getAttribute('alt')).toBeNull();
    });

    await test.step('Click #bad-role, then press Enter and Space while it is focused.', async () => {
      const badRole = page.locator('#bad-role');
      await badRole.click();
      await expect(badRole).toBeFocused();
      const navigationsBeforeKeys = navigations.length;
      await page.keyboard.press('Enter');
      await page.keyboard.press('Space');

      // expect: The URL remains unchanged.
      await expect(page).toHaveURL('/accessibility_issues');

      // expect: No action or navigation occurs.
      expect(navigations.slice(navigationsBeforeKeys)).toEqual([]);
      expect(dialogs).toEqual([]);

      // expect: The role attribute is still 'buton' and focus stays on the div.
      await expect(badRole).toHaveAttribute('role', 'buton');
      await expect(badRole).toBeFocused();
    });
  });
});
