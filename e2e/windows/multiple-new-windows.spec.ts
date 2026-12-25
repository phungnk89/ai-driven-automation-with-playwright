// spec: specs/windows.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Opening and managing new windows', () => {
  test('Multiple clicks open multiple independent windows', async ({ page, context }) => {
    let first: import('@playwright/test').Page;
    let second: import('@playwright/test').Page;

    await test.step('Navigate to /windows.', async () => {
      await page.goto('/windows');

      // expect: One page is open in the context.
      expect(context.pages()).toHaveLength(1);
    });

    await test.step('Prepare `context.waitForEvent(\'page\')`, click "Click Here", and await the first new page.', async () => {
      const firstPromise = context.waitForEvent('page');
      await page.getByRole('link', { name: 'Click Here' }).click();
      first = await firstPromise;
      await first.waitForLoadState('load');

      // expect: The first new page URL is https://the-internet.herokuapp.com/windows/new.
      await expect(first).toHaveURL('/windows/new');

      // expect: The context now has two pages.
      expect(context.pages()).toHaveLength(2);
    });

    await test.step('Prepare `context.waitForEvent(\'page\')` again, click "Click Here" on the original page, and await the second new page.', async () => {
      const secondPromise = context.waitForEvent('page');
      await page.getByRole('link', { name: 'Click Here' }).click();
      second = await secondPromise;
      await second.waitForLoadState('load');

      // expect: The second new page URL is https://the-internet.herokuapp.com/windows/new.
      await expect(second).toHaveURL('/windows/new');

      // expect: The context now has three pages.
      expect(context.pages()).toHaveLength(3);

      // expect: The two opened pages are distinct page objects, both showing heading "New Window".
      expect(first).not.toBe(second);
      await expect(first.getByRole('heading', { level: 3, name: 'New Window' })).toBeVisible();
      await expect(second.getByRole('heading', { level: 3, name: 'New Window' })).toBeVisible();

      // expect: The original page is still at /windows with heading "Opening a new window".
      await expect(page).toHaveURL('/windows');
      await expect(
        page.getByRole('heading', { level: 3, name: 'Opening a new window' }),
      ).toBeVisible();
    });

    await test.step('Close only the first new page.', async () => {
      await first.close();

      // expect: The context has two pages remaining: the original page and the second new page.
      expect(context.pages()).toHaveLength(2);
      expect(context.pages()).toContain(page);
      expect(context.pages()).toContain(second);

      // expect: The original page still shows heading "Opening a new window" and the "Click Here" link.
      await expect(
        page.getByRole('heading', { level: 3, name: 'Opening a new window' }),
      ).toBeVisible();
      await expect(page.getByRole('link', { name: 'Click Here' })).toBeVisible();

      // expect: The second new page is still open and shows heading "New Window".
      await expect(second.getByRole('heading', { level: 3, name: 'New Window' })).toBeVisible();

      await second.close();
    });
  });
});
