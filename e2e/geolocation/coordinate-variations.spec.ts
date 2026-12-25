// spec: specs/geolocation.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Displaying coordinates', () => {
  test.use({
    permissions: ['geolocation'],
    geolocation: { latitude: 0, longitude: 0 },
  });

  test('Negative, fractional and extreme coordinates follow the configured position', async ({
    page,
    context,
  }) => {
    let button: import('@playwright/test').Locator;

    await test.step("Create a fresh context with permissions ['geolocation'] and geolocation { latitude: 0, longitude: 0 }, navigate to /g...", async () => {
      await page.goto('/geolocation');
      button = page.getByRole('button', { name: 'Where am I?' });
      await button.click();

      // expect: #lat-value is '0' and #long-value is '0'.
      await expect(page.locator('#lat-value')).toHaveText('0');
      await expect(page.locator('#long-value')).toHaveText('0');
    });

    await test.step("Call context.setGeolocation({ latitude: -33.8688, longitude: 151.2093 }) and click 'Where am I?'.", async () => {
      await context.setGeolocation({ latitude: -33.8688, longitude: 151.2093 });
      await button.click();

      // expect: #lat-value is '-33.8688' and #long-value is '151.2093'.
      await expect(page.locator('#lat-value')).toHaveText('-33.8688');
      await expect(page.locator('#long-value')).toHaveText('151.2093');

      // expect: #map-link a href is 'http://maps.google.com/?q=-33.8688,151.2093'.
      await expect(page.locator('#map-link a')).toHaveAttribute(
        'href',
        'http://maps.google.com/?q=-33.8688,151.2093',
      );
    });

    await test.step("Call context.setGeolocation({ latitude: 37.7749295, longitude: -122.4194155 }) and click 'Where am I?'.", async () => {
      await context.setGeolocation({ latitude: 37.7749295, longitude: -122.4194155 });
      await button.click();

      // expect: #lat-value is '37.7749295' and #long-value is '-122.4194155' (full precision preserved).
      await expect(page.locator('#lat-value')).toHaveText('37.7749295');
      await expect(page.locator('#long-value')).toHaveText('-122.4194155');

      // expect: #map-link a href is 'http://maps.google.com/?q=37.7749295,-122.4194155'.
      await expect(page.locator('#map-link a')).toHaveAttribute(
        'href',
        'http://maps.google.com/?q=37.7749295,-122.4194155',
      );
    });

    await test.step("Call context.setGeolocation({ latitude: 90, longitude: 180 }) and click 'Where am I?'.", async () => {
      await context.setGeolocation({ latitude: 90, longitude: 180 });
      await button.click();

      // expect: #lat-value is '90' and #long-value is '180'.
      await expect(page.locator('#lat-value')).toHaveText('90');
      await expect(page.locator('#long-value')).toHaveText('180');

      // expect: #map-link a href is 'http://maps.google.com/?q=90,180'.
      await expect(page.locator('#map-link a')).toHaveAttribute(
        'href',
        'http://maps.google.com/?q=90,180',
      );
    });
  });
});
