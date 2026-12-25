// spec: specs/index.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Client-side example filter', () => {
  test('Multi-word filter requires every word', async ({ page }) => {
    let visibleItems: import('@playwright/test').Locator;
    let empty: import('@playwright/test').Locator;
    let filterInput: import('@playwright/test').Locator;

    await test.step("Navigate to '/' and type 'file download'.", async () => {
      await page.goto('/');
      visibleItems = page.locator('#content ul li:visible');
      empty = page.locator('#example-filter-empty');
      filterInput = page.getByRole('searchbox', { name: 'Filter examples' });
      await filterInput.fill('file download');

      // expect: Exactly 3 items are visible: 'File Download', 'Modern File Download' and 'Secure File Download'.
      await expect(visibleItems).toHaveCount(3);
      const fileDownloadNames = (await visibleItems.allTextContents()).map((text) => text.trim());
      expect(fileDownloadNames).toHaveLength(3);
      expect(fileDownloadNames).toEqual(
        expect.arrayContaining(['File Download', 'Modern File Download', 'Secure File Download']),
      );

      // expect: #example-filter-empty is hidden.
      await expect(empty).toBeHidden();
    });

    await test.step("Replace the value with 'auth admin'.", async () => {
      await filterInput.fill('auth admin');

      // expect: Exactly 2 items are visible: 'Basic Auth' and 'Digest Authentication'.
      await expect(visibleItems).toHaveCount(2);
      const authNames = (await visibleItems.allTextContents()).map((text) =>
        text.replace(/\s+/g, ' ').trim(),
      );
      expect(authNames).toHaveLength(2);
      expect(authNames.some((name) => name.startsWith('Basic Auth'))).toBe(true);
      expect(authNames.some((name) => name.startsWith('Digest Authentication'))).toBe(true);

      // expect: Both match because their descriptions contain 'admin' as well as 'auth'.
      const authTitles = await visibleItems.evaluateAll((els) =>
        els.map((el) => el.getAttribute('title') ?? ''),
      );
      expect(authTitles).toHaveLength(2);
      for (const title of authTitles) {
        expect(title).toMatch(/auth/i);
        expect(title).toMatch(/admin/i);
      }
    });

    await test.step("Replace the value with 'auth zzzz'.", async () => {
      await filterInput.fill('auth zzzz');

      // expect: No items are visible because one word has no match (AND semantics).
      await expect(visibleItems).toHaveCount(0);

      // expect: #example-filter-empty is visible with text 'No examples match.'.
      await expect(empty).toBeVisible();
      await expect(empty).toHaveText('No examples match.');
    });
  });
});
