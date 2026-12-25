// spec: specs/geolocation.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Page state and permission handling', () => {
  test('Initial page state', async ({ page }) => {
    // 1. Navigate to https://the-internet.herokuapp.com/geolocation in a fresh context with no geolocation permission granted.
    await page.goto('/geolocation');

    // expect: Page title is 'The Internet' and URL ends with /geolocation.
    await expect(page).toHaveTitle('The Internet');
    await expect(page).toHaveURL(/\/geolocation$/);

    // expect: Heading level 3 'Geolocation' is visible.
    await expect(page.getByRole('heading', { level: 3, name: 'Geolocation' })).toBeVisible();

    // expect: p#demo shows exactly 'Click the button to get your current latitude and longitude'.
    await expect(page.locator('p#demo')).toHaveText(
      'Click the button to get your current latitude and longitude',
    );

    // expect: A visible button named 'Where am I?' exists with onclick attribute 'getLocation()', no id and no type attribute.
    const button = page.getByRole('button', { name: 'Where am I?' });
    await expect(button).toBeVisible();
    await expect(button).toHaveAttribute('onclick', 'getLocation()');
    await expect(button).not.toHaveAttribute('id', /.*/);
    await expect(button).not.toHaveAttribute('type', /.*/);

    // expect: #lat-value, #long-value and #map-link do not exist.
    await expect(page.locator('#lat-value')).toHaveCount(0);
    await expect(page.locator('#long-value')).toHaveCount(0);
    await expect(page.locator('#map-link')).toHaveCount(0);

    // expect: #flash-messages is empty, navigator.geolocation is available and navigator.permissions.query({ name: 'geolocation' }) reports state 'prompt'.
    await expect(page.locator('#flash-messages')).toHaveText('');
    const geoState = await page.evaluate(async () => ({
      hasGeolocation: !!navigator.geolocation,
      permission: (await navigator.permissions.query({ name: 'geolocation' })).state,
    }));
    expect(geoState.hasGeolocation).toBe(true);
    expect(geoState.permission).toBe('prompt');

    // expect: Header/footer links (Skip to content, home link with aria-label 'The Internet: home', 'Elemental Selenium' and 'Sauce Labs') are present.
    await expect(page.getByRole('link', { name: 'Skip to content' })).toBeAttached();
    const homeLink = page.locator('a[aria-label="The Internet: home"]');
    await expect(homeLink).toBeAttached();
    await expect(homeLink).toHaveAttribute('href', '/');
    await expect(page.getByRole('link', { name: 'Elemental Selenium' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Sauce Labs' })).toBeVisible();
  });
});
