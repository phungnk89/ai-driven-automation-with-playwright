// spec: specs/windows.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { fullUrl } from '../../data/urls';

test.describe('Opening and managing new windows', () => {
  test('Clicking "Click Here" opens a new window', async ({ page, context }) => {
    // 1. Navigate to /windows and start waiting for a new page with `context.waitForEvent('page')` (or `page.waitForEvent('popup')`).
    await page.goto('/windows');
    const popupPromise = context.waitForEvent('page');

    // expect: The original page is at https://the-internet.herokuapp.com/windows with heading "Opening a new window".
    await expect(page).toHaveURL('/windows');
    await expect(
      page.getByRole('heading', { level: 3, name: 'Opening a new window' }),
    ).toBeVisible();

    // 2. Click the "Click Here" link and await the new page.
    await page.getByRole('link', { name: 'Click Here' }).click();
    const newPage = await popupPromise;
    await newPage.waitForLoadState('load');

    // expect: The context now has two pages.
    expect(context.pages()).toHaveLength(2);

    // expect: The new page URL is https://the-internet.herokuapp.com/windows/new.
    await expect(newPage).toHaveURL('/windows/new');

    // expect: The original page URL remains https://the-internet.herokuapp.com/windows.
    expect(page.url()).toBe(fullUrl('/windows'));

    // 3. Wait for the new page to finish loading and inspect it.
    // expect: The new page title is "New Window".
    await expect(newPage).toHaveTitle('New Window');

    // expect: Heading level 3 "New Window" is visible on the new page.
    await expect(newPage.getByRole('heading', { level: 3, name: 'New Window' })).toBeVisible();

    // expect: The new page body text is exactly "New Window".
    expect((await newPage.locator('body').innerText()).trim()).toBe('New Window');

    // expect: The original page still shows its heading "Opening a new window".
    await expect(
      page.getByRole('heading', { level: 3, name: 'Opening a new window' }),
    ).toBeVisible();

    await newPage.close();
  });
});
