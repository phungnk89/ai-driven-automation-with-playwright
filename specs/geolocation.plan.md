# Geolocation Test Plan

## Application Overview

Test the Geolocation page at https://the-internet.herokuapp.com/geolocation. Page title is 'The Internet'. The #content area contains h3 'Geolocation', a paragraph p#demo with initial text 'Click the button to get your current latitude and longitude' (no role or aria-live attributes) and a button with visible text 'Where am I?' that has no id and no type attribute and calls getLocation() via its inline onclick handler. #flash-messages is empty. The page script checks navigator.geolocation (present in the test browser), calls navigator.geolocation.getCurrentPosition(showPosition) with no error callback and no options, and on success replaces #demo's innerHTML with "Latitude: <div id='lat-value'><latitude></div><br>Longitude: <div id='long-value'><longitude></div><br><div id='map-link'><a href='http://maps.google.com/?q=<latitude>,<longitude>'>See it on Google</a></div>", using the raw coordinate values as JavaScript numbers converted to strings. Live behavior in headless Chromium (Playwright 1.65.1): in a fresh context with no permissions granted, navigator.permissions.query({ name: 'geolocation' }).state is 'prompt'; clicking 'Where am I?' leaves #demo unchanged (still the initial prompt) with no #lat-value, #long-value or #map-link elements after 1.5 s, a second click behaves the same, and the permission state remains 'prompt' - the permission request is never approved and the page supplies no error callback, so the display never changes. When the context is created with permissions: ['geolocation'] but no geolocation coordinates configured, the permission state is 'granted' yet clicking the button still leaves #demo at the initial prompt with no value elements after 2.5 s. When permissions: ['geolocation'] and geolocation coordinates are set, clicking renders the result: for { latitude: 52.52, longitude: 13.405 }, #lat-value text is '52.52', #long-value text is '13.405', #demo innerText is 'Latitude:\n52.52\n\nLongitude:\n13.405\n\n\nSee it on Google' and #map-link a has text 'See it on Google' with href attribute exactly 'http://maps.google.com/?q=52.52,13.405' (scheme http, no target, no rel, href property identical). Clicking again re-renders the same values without duplication. Other observed coordinate renderings: 0/0 gives #lat-value '0', #long-value '0' and href 'http://maps.google.com/?q=0,0'; -33.8688/151.2093 and 37.7749295/-122.4194155 are displayed verbatim with the same precision and the href mirrors them; 90/180 render '90' and '180' with href 'http://maps.google.com/?q=90,180'. Calling context.setGeolocation() with new coordinates between clicks makes the next click display the new coordinates. Reloading the page after a successful lookup resets #demo to the initial prompt and removes #lat-value, #long-value and #map-link. After context.clearPermissions() the permission state returns to 'prompt'; reloading and then clicking the button leaves the prompt unchanged with no value elements. Header/footer are the standard 'Skip to content' (#content), home link '/', GitHub source link, and footer links 'Elemental Selenium' and 'Sauce Labs' (target _blank). Console errors 'Failed to load resource: net::ERR_NAME_NOT_RESOLVED' observed during browsing come from third-party scripts and are unrelated to geolocation. Each scenario starts from a fresh browser context because geolocation permission and coordinates are context-level settings; set them at context creation (test.use({ permissions: ['geolocation'], geolocation: {...} }) or browser.newContext(options)) before navigating. Playwright notes (guidance): granting/denying geolocation uses context permissions (grantPermissions/clearPermissions or test.use({ permissions })) and coordinates are set with context.setGeolocation() or test.use({ geolocation }); in headless mode there is no interactive permission prompt, so the not-granted case simply never resolves and assertions should wait a short fixed interval (about 1.5-2.5 s) before checking that #demo is unchanged. Prefer expect(locator).toHaveCount(0) for #lat-value/#map-link and expect(locator).toHaveText(...) for values; avoid asserting on console errors.

## Test Scenarios

### 1. Page state and permission handling

**Seed:** `e2e/seed.spec.ts`

#### 1.1. Initial page state

**File:** `e2e/geolocation/initial-state.spec.ts`

**Steps:**
  1. Navigate to https://the-internet.herokuapp.com/geolocation in a fresh context with no geolocation permission granted.
    - expect: Page title is 'The Internet' and URL ends with /geolocation.
    - expect: Heading level 3 'Geolocation' is visible.
    - expect: p#demo shows exactly 'Click the button to get your current latitude and longitude'.
    - expect: A visible button named 'Where am I?' exists with onclick attribute 'getLocation()', no id and no type attribute.
    - expect: #lat-value, #long-value and #map-link do not exist.
    - expect: #flash-messages is empty, navigator.geolocation is available and navigator.permissions.query({ name: 'geolocation' }) reports state 'prompt'.
    - expect: Header/footer links (Skip to content, home link with aria-label 'The Internet: home', 'Elemental Selenium' and 'Sauce Labs') are present.

#### 1.2. Without permission the button leaves the prompt unchanged

**File:** `e2e/geolocation/permission-not-granted.spec.ts`

**Steps:**
  1. Navigate to /geolocation in a fresh context without any geolocation permission.
    - expect: p#demo shows the initial prompt and the 'Where am I?' button is visible.
  2. Click 'Where am I?' and wait briefly (about 1.5 s).
    - expect: #demo still shows exactly 'Click the button to get your current latitude and longitude'.
    - expect: #lat-value, #long-value and #map-link still do not exist.
    - expect: The permission state remains 'prompt'.
  3. Click 'Where am I?' a second time and wait briefly (about 1 s).
    - expect: #demo is still unchanged and no coordinate elements appear.

#### 1.3. Permission granted without configured coordinates leaves the prompt unchanged

**File:** `e2e/geolocation/permission-without-coordinates.spec.ts`

**Steps:**
  1. Create a fresh context with permissions ['geolocation'] and no geolocation coordinates configured, then navigate to /geolocation.
    - expect: navigator.permissions.query({ name: 'geolocation' }) reports state 'granted'.
    - expect: p#demo shows the initial prompt.
  2. Click 'Where am I?' and wait for about 2.5 s.
    - expect: #demo still shows exactly 'Click the button to get your current latitude and longitude'.
    - expect: #lat-value, #long-value and #map-link do not exist.

### 2. Displaying coordinates

**Seed:** `e2e/seed.spec.ts`

#### 2.1. Granted permission with custom coordinates displays latitude, longitude and map link

**File:** `e2e/geolocation/custom-coordinates.spec.ts`

**Steps:**
  1. Create a fresh context with permissions ['geolocation'] and geolocation { latitude: 52.52, longitude: 13.405 }, then navigate to /geolocation.
    - expect: p#demo shows the initial prompt.
  2. Click 'Where am I?' and wait for #lat-value to appear.
    - expect: #lat-value text is '52.52'.
    - expect: #long-value text is '13.405'.
    - expect: #demo innerText contains 'Latitude:', '52.52', 'Longitude:', '13.405' and 'See it on Google' in that order.
    - expect: #map-link a has text 'See it on Google' and href attribute 'http://maps.google.com/?q=52.52,13.405'.
    - expect: The map link has no target and no rel attribute, and its href property is also 'http://maps.google.com/?q=52.52,13.405'.
  3. Click 'Where am I?' again.
    - expect: #lat-value is still '52.52', #long-value is still '13.405' and there is exactly one #map-link.
    - expect: The page URL remains https://the-internet.herokuapp.com/geolocation.

#### 2.2. Zero coordinates are rendered and linked correctly

**File:** `e2e/geolocation/zero-coordinates.spec.ts`

**Steps:**
  1. Create a fresh context with permissions ['geolocation'] and geolocation { latitude: 0, longitude: 0 }, then navigate to /geolocation.
    - expect: p#demo shows the initial prompt.
  2. Click 'Where am I?' and wait for #lat-value to appear.
    - expect: #lat-value text is '0' and #long-value text is '0'.
    - expect: #map-link a has href 'http://maps.google.com/?q=0,0' and text 'See it on Google'.
    - expect: The zero values are displayed (not treated as missing).

#### 2.3. Negative, fractional and extreme coordinates follow the configured position

**File:** `e2e/geolocation/coordinate-variations.spec.ts`

**Steps:**
  1. Create a fresh context with permissions ['geolocation'] and geolocation { latitude: 0, longitude: 0 }, navigate to /geolocation and click 'Where am I?'.
    - expect: #lat-value is '0' and #long-value is '0'.
  2. Call context.setGeolocation({ latitude: -33.8688, longitude: 151.2093 }) and click 'Where am I?'.
    - expect: #lat-value is '-33.8688' and #long-value is '151.2093'.
    - expect: #map-link a href is 'http://maps.google.com/?q=-33.8688,151.2093'.
  3. Call context.setGeolocation({ latitude: 37.7749295, longitude: -122.4194155 }) and click 'Where am I?'.
    - expect: #lat-value is '37.7749295' and #long-value is '-122.4194155' (full precision preserved).
    - expect: #map-link a href is 'http://maps.google.com/?q=37.7749295,-122.4194155'.
  4. Call context.setGeolocation({ latitude: 90, longitude: 180 }) and click 'Where am I?'.
    - expect: #lat-value is '90' and #long-value is '180'.
    - expect: #map-link a href is 'http://maps.google.com/?q=90,180'.

#### 2.4. Reloading clears the displayed coordinates

**File:** `e2e/geolocation/reload-resets.spec.ts`

**Steps:**
  1. Create a fresh context with permissions ['geolocation'] and geolocation { latitude: 52.52, longitude: 13.405 }, navigate to /geolocation and click 'Where am I?'.
    - expect: #lat-value '52.52', #long-value '13.405' and #map-link are visible.
  2. Reload the page (page.reload()).
    - expect: p#demo shows exactly 'Click the button to get your current latitude and longitude'.
    - expect: #lat-value, #long-value and #map-link no longer exist.
    - expect: The 'Where am I?' button is still visible.

#### 2.5. Revoking permission returns the page to the unchanged prompt state

**File:** `e2e/geolocation/permission-revoked.spec.ts`

**Steps:**
  1. Create a fresh context with permissions ['geolocation'] and geolocation { latitude: 52.52, longitude: 13.405 }, navigate to /geolocation, click 'Where am I?' and confirm #lat-value shows '52.52'.
    - expect: #lat-value is '52.52' and #map-link a href is 'http://maps.google.com/?q=52.52,13.405'.
  2. Reload the page, call context.clearPermissions() and check the permission state.
    - expect: navigator.permissions.query({ name: 'geolocation' }) reports state 'prompt'.
    - expect: p#demo shows the initial prompt.
  3. Click 'Where am I?' and wait briefly (about 1.2 s).
    - expect: #demo still shows exactly 'Click the button to get your current latitude and longitude'.
    - expect: #lat-value, #long-value and #map-link do not exist.
