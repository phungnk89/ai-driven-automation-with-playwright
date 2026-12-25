// spec: specs/geolocation.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Displaying coordinates', () => {
  test.use({
    permissions: ['geolocation'],
    geolocation: { latitude: 52.52, longitude: 13.405 },
  });

  test('Revoking permission returns the page to the unchanged prompt state', async ({
    page,
    context,
  }) => {
    let demo: import('@playwright/test').Locator;

    await test.step("Create a fresh context with permissions ['geolocation'] and geolocation { latitude: 52.52, longitude: 13.405 }, navig...", async () => {
      await page.goto('/geolocation');
      await page.getByRole('button', { name: 'Where am I?' }).click();

      // expect: #lat-value is '52.52' and #map-link a href is 'http://maps.google.com/?q=52.52,13.405'.
      await expect(page.locator('#lat-value')).toHaveText('52.52');
      await expect(page.locator('#map-link a')).toHaveAttribute(
        'href',
        'http://maps.google.com/?q=52.52,13.405',
      );
    });

    await test.step('Reload the page, call context.clearPermissions() and check the permission state.', async () => {
      await page.reload();
      await context.clearPermissions();

      // expect: navigator.permissions.query({ name: 'geolocation' }) reports state 'prompt'.
      const permission = await page.evaluate(
        async () => (await navigator.permissions.query({ name: 'geolocation' })).state,
      );
      expect(permission).toBe('prompt');

      // expect: p#demo shows the initial prompt.
      demo = page.locator('p#demo');
      await expect(demo).toHaveText('Click the button to get your current latitude and longitude');
    });

    await test.step("Click 'Where am I?' and wait briefly (about 1.2 s).", async () => {
      await page.getByRole('button', { name: 'Where am I?' }).click();
      // eslint-disable-next-line playwright/no-wait-for-timeout -- timing window: unprompted/denied permission must not populate coordinates
      await page.waitForTimeout(1200);

      // expect: #demo still shows exactly 'Click the button to get your current latitude and longitude'.
      await expect(demo).toHaveText('Click the button to get your current latitude and longitude');

      // expect: #lat-value, #long-value and #map-link do not exist.
      await expect(page.locator('#lat-value')).toHaveCount(0);
      await expect(page.locator('#long-value')).toHaveCount(0);
      await expect(page.locator('#map-link')).toHaveCount(0);
    });
  });
});
