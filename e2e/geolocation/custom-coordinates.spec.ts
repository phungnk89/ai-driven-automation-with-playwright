// spec: specs/geolocation.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Displaying coordinates', () => {
  test.use({
    permissions: ['geolocation'],
    geolocation: { latitude: 52.52, longitude: 13.405 },
  });

  test('Granted permission with custom coordinates displays latitude, longitude and map link', async ({
    page,
  }) => {
    let demo: import('@playwright/test').Locator;
    let button: import('@playwright/test').Locator;

    await test.step("Create a fresh context with permissions ['geolocation'] and geolocation { latitude: 52.52, longitude: 13.405 }, then...", async () => {
      await page.goto('/geolocation');

      // expect: p#demo shows the initial prompt.
      demo = page.locator('p#demo');
      await expect(demo).toHaveText('Click the button to get your current latitude and longitude');
    });

    await test.step("Click 'Where am I?' and wait for #lat-value to appear.", async () => {
      button = page.getByRole('button', { name: 'Where am I?' });
      await button.click();
      await expect(page.locator('#lat-value')).toBeVisible();

      // expect: #lat-value text is '52.52'.
      await expect(page.locator('#lat-value')).toHaveText('52.52');

      // expect: #long-value text is '13.405'.
      await expect(page.locator('#long-value')).toHaveText('13.405');

      // expect: #demo innerText contains 'Latitude:', '52.52', 'Longitude:', '13.405' and 'See it on Google' in that order.
      const innerText = await demo.innerText();
      const order = ['Latitude:', '52.52', 'Longitude:', '13.405', 'See it on Google'];
      let searchFrom = 0;
      for (const part of order) {
        const idx = innerText.indexOf(part, searchFrom);
        expect(idx, `Expected "${part}" in ${JSON.stringify(innerText)}`).toBeGreaterThanOrEqual(0);
        searchFrom = idx + part.length;
      }

      // expect: #map-link a has text 'See it on Google' and href attribute 'http://maps.google.com/?q=52.52,13.405'.
      const mapLink = page.locator('#map-link a');
      await expect(mapLink).toHaveText('See it on Google');
      await expect(mapLink).toHaveAttribute('href', 'http://maps.google.com/?q=52.52,13.405');

      // expect: The map link has no target and no rel attribute, and its href property is also 'http://maps.google.com/?q=52.52,13.405'.
      await expect(mapLink).not.toHaveAttribute('target', /.*/);
      await expect(mapLink).not.toHaveAttribute('rel', /.*/);
      const hrefProp = await mapLink.evaluate((el) => (el as HTMLAnchorElement).href);
      expect(hrefProp).toBe('http://maps.google.com/?q=52.52,13.405');
    });

    await test.step("Click 'Where am I?' again.", async () => {
      await button.click();

      // expect: #lat-value is still '52.52', #long-value is still '13.405' and there is exactly one #map-link.
      await expect(page.locator('#lat-value')).toHaveText('52.52');
      await expect(page.locator('#long-value')).toHaveText('13.405');
      await expect(page.locator('#map-link')).toHaveCount(1);

      // expect: The page URL remains https://the-internet.herokuapp.com/geolocation.
      await expect(page).toHaveURL('/geolocation');
    });
  });
});
