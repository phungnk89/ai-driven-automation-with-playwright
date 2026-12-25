// spec: specs/geolocation.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Displaying coordinates', () => {
  test.use({
    permissions: ['geolocation'],
    geolocation: { latitude: 52.52, longitude: 13.405 },
  });

  test('Reloading clears the displayed coordinates', async ({ page }) => {
    await test.step("Create a fresh context with permissions ['geolocation'] and geolocation { latitude: 52.52, longitude: 13.405 }, navig...", async () => {
      await page.goto('/geolocation');
      await page.getByRole('button', { name: 'Where am I?' }).click();

      // expect: #lat-value '52.52', #long-value '13.405' and #map-link are visible.
      await expect(page.locator('#lat-value')).toHaveText('52.52');
      await expect(page.locator('#long-value')).toHaveText('13.405');
      await expect(page.locator('#map-link')).toBeVisible();
    });

    await test.step('Reload the page (page.reload()).', async () => {
      await page.reload();

      // expect: p#demo shows exactly 'Click the button to get your current latitude and longitude'.
      await expect(page.locator('p#demo')).toHaveText(
        'Click the button to get your current latitude and longitude',
      );

      // expect: #lat-value, #long-value and #map-link no longer exist.
      await expect(page.locator('#lat-value')).toHaveCount(0);
      await expect(page.locator('#long-value')).toHaveCount(0);
      await expect(page.locator('#map-link')).toHaveCount(0);

      // expect: The 'Where am I?' button is still visible.
      await expect(page.getByRole('button', { name: 'Where am I?' })).toBeVisible();
    });
  });
});
