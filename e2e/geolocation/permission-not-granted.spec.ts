// spec: specs/geolocation.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Page state and permission handling', () => {
  test('Without permission the button leaves the prompt unchanged', async ({ page }) => {
    let demo: import('@playwright/test').Locator;
    let button: import('@playwright/test').Locator;

    await test.step('Navigate to /geolocation in a fresh context without any geolocation permission.', async () => {
      await page.goto('/geolocation');

      // expect: p#demo shows the initial prompt and the 'Where am I?' button is visible.
      demo = page.locator('p#demo');
      await expect(demo).toHaveText('Click the button to get your current latitude and longitude');
      button = page.getByRole('button', { name: 'Where am I?' });
      await expect(button).toBeVisible();
    });

    await test.step("Click 'Where am I?' and wait briefly (about 1.5 s).", async () => {
      await button.click();
      // eslint-disable-next-line playwright/no-wait-for-timeout -- timing window: unprompted/denied permission must not populate coordinates
      await page.waitForTimeout(1500);

      // expect: #demo still shows exactly 'Click the button to get your current latitude and longitude'.
      await expect(demo).toHaveText('Click the button to get your current latitude and longitude');

      // expect: #lat-value, #long-value and #map-link still do not exist.
      await expect(page.locator('#lat-value')).toHaveCount(0);
      await expect(page.locator('#long-value')).toHaveCount(0);
      await expect(page.locator('#map-link')).toHaveCount(0);

      // expect: The permission state remains 'prompt'.
      const permission = await page.evaluate(
        async () => (await navigator.permissions.query({ name: 'geolocation' })).state,
      );
      expect(permission).toBe('prompt');
    });

    await test.step("Click 'Where am I?' a second time and wait briefly (about 1 s).", async () => {
      await button.click();
      // eslint-disable-next-line playwright/no-wait-for-timeout -- timing window: unprompted/denied permission must not populate coordinates
      await page.waitForTimeout(1000);

      // expect: #demo is still unchanged and no coordinate elements appear.
      await expect(demo).toHaveText('Click the button to get your current latitude and longitude');
      await expect(page.locator('#lat-value')).toHaveCount(0);
      await expect(page.locator('#long-value')).toHaveCount(0);
      await expect(page.locator('#map-link')).toHaveCount(0);
    });
  });
});
