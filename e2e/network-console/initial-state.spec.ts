// spec: specs/network-console.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Network events and event log', () => {
  test('Initial page state', async ({ page }) => {
    // 1. Navigate to https://the-internet.herokuapp.com/network_console and keep the main response.
    const response = await page.goto('/network_console');

    // expect: The response status is 200.
    expect(response?.status()).toBe(200);

    // expect: The document title is "The Internet".
    await expect(page).toHaveTitle('The Internet');

    // expect: Heading level 3 "Network & Console" is visible.
    await expect(page.getByRole('heading', { name: 'Network & Console', level: 3 })).toBeVisible();

    // expect: The response header `content-security-policy-report-only` contains `img-src 'self'`.
    const headers = response?.headers() ?? {};
    expect(headers['content-security-policy-report-only']).toContain("img-src 'self'");

    // 2. Inspect the five buttons.
    const buttons = [
      { id: '#fetch-json', label: 'Fetch JSON' },
      { id: '#fetch-error', label: 'Request that fails (500)' },
      { id: '#log-console', label: 'Log to the console' },
      { id: '#throw-error', label: 'Throw a JavaScript error' },
      { id: '#csp-violation', label: 'Cause a CSP violation' },
    ];

    // expect: `#fetch-json` has text "Fetch JSON".
    await expect(page.locator('#fetch-json')).toHaveText('Fetch JSON');

    // expect: `#fetch-error` has text "Request that fails (500)".
    await expect(page.locator('#fetch-error')).toHaveText('Request that fails (500)');

    // expect: `#log-console` has text "Log to the console".
    await expect(page.locator('#log-console')).toHaveText('Log to the console');

    // expect: `#throw-error` has text "Throw a JavaScript error".
    await expect(page.locator('#throw-error')).toHaveText('Throw a JavaScript error');

    // expect: `#csp-violation` has text "Cause a CSP violation".
    await expect(page.locator('#csp-violation')).toHaveText('Cause a CSP violation');

    // expect: All five buttons are visible and enabled.
    for (const { id, label } of buttons) {
      const button = page.locator(id);
      await expect(button, id).toHaveText(label);
      await expect(button, id).toBeVisible();
      await expect(button, id).toBeEnabled();
    }

    // 3. Inspect the event log.
    const eventLog = page.locator('ul#event-log');

    // expect: `ul#event-log` is present.
    await expect(eventLog).toBeAttached();

    // expect: `#event-log` has zero `<li>` children.
    await expect(eventLog.locator('li')).toHaveCount(0);

    // expect: The explanatory paragraph mentioning `Content-Security-Policy-Report-Only: img-src 'self'` is visible.
    await expect(
      page.locator('p').filter({ hasText: "Content-Security-Policy-Report-Only: img-src 'self'" }),
    ).toBeVisible();
  });
});
