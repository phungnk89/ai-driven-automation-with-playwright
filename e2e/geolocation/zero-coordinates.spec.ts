// spec: specs/geolocation.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Displaying coordinates', () => {
  test.use({
    permissions: ['geolocation'],
    geolocation: { latitude: 0, longitude: 0 },
  });

  test('Zero coordinates are rendered and linked correctly', async ({ page }) => {
    let demo: import('@playwright/test').Locator;

    await test.step("Create a fresh context with permissions ['geolocation'] and geolocation { latitude: 0, longitude: 0 }, then navigate...", async () => {
      await page.goto('/geolocation');

      // expect: p#demo shows the initial prompt.
      demo = page.locator('p#demo');
      await expect(demo).toHaveText('Click the button to get your current latitude and longitude');
    });

    await test.step("Click 'Where am I?' and wait for #lat-value to appear.", async () => {
      await page.getByRole('button', { name: 'Where am I?' }).click();
      await expect(page.locator('#lat-value')).toBeVisible();

      // expect: #lat-value text is '0' and #long-value text is '0'.
      await expect(page.locator('#lat-value')).toHaveText('0');
      await expect(page.locator('#long-value')).toHaveText('0');

      // expect: #map-link a has href 'http://maps.google.com/?q=0,0' and text 'See it on Google'.
      const mapLink = page.locator('#map-link a');
      await expect(mapLink).toHaveAttribute('href', 'http://maps.google.com/?q=0,0');
      await expect(mapLink).toHaveText('See it on Google');

      // expect: The zero values are displayed (not treated as missing).
      await expect(demo).toContainText('Latitude:');
      await expect(demo).toContainText('Longitude:');
    });
  });
});
