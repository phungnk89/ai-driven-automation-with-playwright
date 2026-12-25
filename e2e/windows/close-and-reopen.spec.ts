// spec: specs/windows.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { fullUrl } from '../../data/urls';

test.describe('Opening and managing new windows', () => {
  test('Closing the new window leaves the original page usable and able to reopen', async ({
    page,
    context,
  }) => {
    // 1. Navigate to /windows, click "Click Here" while waiting for the new page, and await the new page.
    await page.goto('/windows');
    const popupPromise = context.waitForEvent('page');
    await page.getByRole('link', { name: 'Click Here' }).click();
    const opened = await popupPromise;
    await opened.waitForLoadState('load');

    // expect: Two pages are open.
    expect(context.pages()).toHaveLength(2);

    // expect: The new page URL is https://the-internet.herokuapp.com/windows/new.
    await expect(opened).toHaveURL('/windows/new');

    // 2. Close the new page with `page.close()`.
    await opened.close();

    // expect: Only the original page remains in the context.
    expect(context.pages()).toHaveLength(1);
    expect(context.pages()).toContain(page);

    // expect: The original page URL is still https://the-internet.herokuapp.com/windows.
    expect(page.url()).toBe(fullUrl('/windows'));

    // expect: The "Opening a new window" heading and "Click Here" link remain visible.
    await expect(
      page.getByRole('heading', { level: 3, name: 'Opening a new window' }),
    ).toBeVisible();
    await expect(page.getByRole('link', { name: 'Click Here' })).toBeVisible();

    // 3. Again wait for a new page, click "Click Here", and await the reopened page.
    const reopenPromise = context.waitForEvent('page');
    await page.getByRole('link', { name: 'Click Here' }).click();
    const reopened = await reopenPromise;
    await reopened.waitForLoadState('load');

    // expect: A fresh page opens at https://the-internet.herokuapp.com/windows/new.
    expect(reopened).not.toBe(opened);
    await expect(reopened).toHaveURL('/windows/new');

    // expect: The opened page title is "New Window" and heading "New Window" is visible.
    await expect(reopened).toHaveTitle('New Window');
    await expect(reopened.getByRole('heading', { level: 3, name: 'New Window' })).toBeVisible();

    await reopened.close();
  });
});
