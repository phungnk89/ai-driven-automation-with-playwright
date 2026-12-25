// spec: specs/redirector.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { fullUrl } from '../../data/urls';

test.describe('Redirect Link', () => {
  test('Browser Back and Forward after the redirect', async ({ page }) => {
    let initialHistoryLength: number;

    await test.step('Navigate to https://the-internet.herokuapp.com/redirector.', async () => {
      await page.goto('/redirector');

      // expect: Heading 'Redirection' is visible.
      await expect(page.getByRole('heading', { name: 'Redirection', level: 3 })).toBeVisible();

      // expect: Record history.length as N.
      initialHistoryLength = await page.evaluate(() => history.length);
      expect(initialHistoryLength).toBeGreaterThan(0);
    });

    await test.step('Click #redirect and wait for the destination page.', async () => {
      await page.locator('#redirect').click();
      await page.waitForURL(fullUrl('/status_codes'));
      await page.waitForLoadState('load');

      // expect: Final URL is https://the-internet.herokuapp.com/status_codes.
      await expect(page).toHaveURL('/status_codes');

      // expect: Heading 'Status Codes' is visible.
      await expect(page.getByRole('heading', { name: 'Status Codes', level: 3 })).toBeVisible();

      // expect: history.length is N+1 (the 302 does not add an extra history entry).
      expect(await page.evaluate(() => history.length)).toBe(initialHistoryLength + 1);
    });

    await test.step('Call page.goBack() and wait for load.', async () => {
      await page.goBack();
      await page.waitForLoadState('load');

      // expect: URL returns to https://the-internet.herokuapp.com/redirector.
      await expect(page).toHaveURL('/redirector');

      // expect: Heading 'Redirection' is visible.
      await expect(page.getByRole('heading', { name: 'Redirection', level: 3 })).toBeVisible();
    });

    await test.step('Call page.goForward() and wait for load.', async () => {
      await page.goForward();
      await page.waitForLoadState('load');

      // expect: URL returns to https://the-internet.herokuapp.com/status_codes.
      await expect(page).toHaveURL('/status_codes');

      // expect: Heading 'Status Codes' is visible.
      await expect(page.getByRole('heading', { name: 'Status Codes', level: 3 })).toBeVisible();
    });
  });
});
