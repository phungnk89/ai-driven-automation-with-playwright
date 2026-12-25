// spec: specs/geolocation.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Page state and permission handling', () => {
  test.use({ permissions: ['geolocation'] });

  test('Permission granted without configured coordinates leaves the prompt unchanged', async ({
    page,
  }) => {
    let demo: import('@playwright/test').Locator;

    await test.step("Create a fresh context with permissions ['geolocation'] and no geolocation coordinates configured, then navigate to /...", async () => {
      await page.goto('/geolocation');

      // expect: navigator.permissions.query({ name: 'geolocation' }) reports state 'granted'.
      const permission = await page.evaluate(
        async () => (await navigator.permissions.query({ name: 'geolocation' })).state,
      );
      expect(permission).toBe('granted');

      // expect: p#demo shows the initial prompt.
      demo = page.locator('p#demo');
      await expect(demo).toHaveText('Click the button to get your current latitude and longitude');
    });

    await test.step("Click 'Where am I?' and wait for about 2.5 s.", async () => {
      await page.getByRole('button', { name: 'Where am I?' }).click();
      // eslint-disable-next-line playwright/no-wait-for-timeout -- timing window: unprompted/denied permission must not populate coordinates
      await page.waitForTimeout(2500);

      // expect: #demo still shows exactly 'Click the button to get your current latitude and longitude'.
      await expect(demo).toHaveText('Click the button to get your current latitude and longitude');

      // expect: #lat-value, #long-value and #map-link do not exist.
      await expect(page.locator('#lat-value')).toHaveCount(0);
      await expect(page.locator('#long-value')).toHaveCount(0);
      await expect(page.locator('#map-link')).toHaveCount(0);
    });
  });
});
