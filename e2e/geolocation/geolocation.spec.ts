// spec: specs/geolocation.plan.md
// seed: e2e/seed.spec.ts

import { expect, test } from '../../fixtures/baseTest';

// From coordinate-variations.spec.ts
test.describe('coordinate-variations', () => {
  test.describe('Displaying coordinates', () => {
    test.use({
      permissions: ['geolocation'],
      geolocation: { latitude: 0, longitude: 0 },
    });

    test('@regression Negative, fractional and extreme coordinates follow the configured position', async ({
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
});

// From custom-coordinates.spec.ts
test.describe('custom-coordinates', () => {
  test.describe('Displaying coordinates', () => {
    test.use({
      permissions: ['geolocation'],
      geolocation: { latitude: 52.52, longitude: 13.405 },
    });

    test('@regression Granted permission with custom coordinates displays latitude, longitude and map link', async ({
      page,
    }) => {
      let demo: import('@playwright/test').Locator;
      let button: import('@playwright/test').Locator;

      await test.step("Create a fresh context with permissions ['geolocation'] and geolocation { latitude: 52.52, longitude: 13.405 }, then...", async () => {
        await page.goto('/geolocation');

        // expect: p#demo shows the initial prompt.
        demo = page.locator('p#demo');
        await expect(demo).toHaveText(
          'Click the button to get your current latitude and longitude',
        );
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
          expect(idx, `Expected "${part}" in ${JSON.stringify(innerText)}`).toBeGreaterThanOrEqual(
            0,
          );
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
});

// From initial-state.spec.ts
test.describe('initial-state', () => {
  test.describe('Page state and permission handling', () => {
    test('@regression Initial page state', async ({ page }) => {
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
});

// From permission-not-granted.spec.ts
test.describe('permission-not-granted', () => {
  test.describe('Page state and permission handling', () => {
    test('@regression Without permission the button leaves the prompt unchanged', async ({
      page,
    }) => {
      let demo: import('@playwright/test').Locator;
      let button: import('@playwright/test').Locator;

      await test.step('Navigate to /geolocation in a fresh context without any geolocation permission.', async () => {
        await page.goto('/geolocation');

        // expect: p#demo shows the initial prompt and the 'Where am I?' button is visible.
        demo = page.locator('p#demo');
        await expect(demo).toHaveText(
          'Click the button to get your current latitude and longitude',
        );
        button = page.getByRole('button', { name: 'Where am I?' });
        await expect(button).toBeVisible();
      });

      await test.step("Click 'Where am I?' and wait briefly (about 1.5 s).", async () => {
        await button.click();
        // eslint-disable-next-line playwright/no-wait-for-timeout -- timing window: unprompted/denied permission must not populate coordinates
        await page.waitForTimeout(1500);

        // expect: #demo still shows exactly 'Click the button to get your current latitude and longitude'.
        await expect(demo).toHaveText(
          'Click the button to get your current latitude and longitude',
        );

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
        await expect(demo).toHaveText(
          'Click the button to get your current latitude and longitude',
        );
        await expect(page.locator('#lat-value')).toHaveCount(0);
        await expect(page.locator('#long-value')).toHaveCount(0);
        await expect(page.locator('#map-link')).toHaveCount(0);
      });
    });
  });
});

// From permission-revoked.spec.ts
test.describe('permission-revoked', () => {
  test.describe('Displaying coordinates', () => {
    test.use({
      permissions: ['geolocation'],
      geolocation: { latitude: 52.52, longitude: 13.405 },
    });

    test('@regression Revoking permission returns the page to the unchanged prompt state', async ({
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
        await expect(demo).toHaveText(
          'Click the button to get your current latitude and longitude',
        );
      });

      await test.step("Click 'Where am I?' and wait briefly (about 1.2 s).", async () => {
        await page.getByRole('button', { name: 'Where am I?' }).click();
        // eslint-disable-next-line playwright/no-wait-for-timeout -- timing window: unprompted/denied permission must not populate coordinates
        await page.waitForTimeout(1200);

        // expect: #demo still shows exactly 'Click the button to get your current latitude and longitude'.
        await expect(demo).toHaveText(
          'Click the button to get your current latitude and longitude',
        );

        // expect: #lat-value, #long-value and #map-link do not exist.
        await expect(page.locator('#lat-value')).toHaveCount(0);
        await expect(page.locator('#long-value')).toHaveCount(0);
        await expect(page.locator('#map-link')).toHaveCount(0);
      });
    });
  });
});

// From permission-without-coordinates.spec.ts
test.describe('permission-without-coordinates', () => {
  test.describe('Page state and permission handling', () => {
    test.use({ permissions: ['geolocation'] });

    test('@regression Permission granted without configured coordinates leaves the prompt unchanged', async ({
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
        await expect(demo).toHaveText(
          'Click the button to get your current latitude and longitude',
        );
      });

      await test.step("Click 'Where am I?' and wait for about 2.5 s.", async () => {
        await page.getByRole('button', { name: 'Where am I?' }).click();
        // eslint-disable-next-line playwright/no-wait-for-timeout -- timing window: unprompted/denied permission must not populate coordinates
        await page.waitForTimeout(2500);

        // expect: #demo still shows exactly 'Click the button to get your current latitude and longitude'.
        await expect(demo).toHaveText(
          'Click the button to get your current latitude and longitude',
        );

        // expect: #lat-value, #long-value and #map-link do not exist.
        await expect(page.locator('#lat-value')).toHaveCount(0);
        await expect(page.locator('#long-value')).toHaveCount(0);
        await expect(page.locator('#map-link')).toHaveCount(0);
      });
    });
  });
});

// From reload-resets.spec.ts
test.describe('reload-resets', () => {
  test.describe('Displaying coordinates', () => {
    test.use({
      permissions: ['geolocation'],
      geolocation: { latitude: 52.52, longitude: 13.405 },
    });

    test('@regression Reloading clears the displayed coordinates', async ({ page }) => {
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
});

// From zero-coordinates.spec.ts
test.describe('zero-coordinates', () => {
  test.describe('Displaying coordinates', () => {
    test.use({
      permissions: ['geolocation'],
      geolocation: { latitude: 0, longitude: 0 },
    });

    test('@regression Zero coordinates are rendered and linked correctly', async ({ page }) => {
      let demo: import('@playwright/test').Locator;

      await test.step("Create a fresh context with permissions ['geolocation'] and geolocation { latitude: 0, longitude: 0 }, then navigate...", async () => {
        await page.goto('/geolocation');

        // expect: p#demo shows the initial prompt.
        demo = page.locator('p#demo');
        await expect(demo).toHaveText(
          'Click the button to get your current latitude and longitude',
        );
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
});
