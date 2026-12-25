// spec: specs/slow-api.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Retries on failure', () => {
  test('Service Unavailable (503) recovers on the fourth attempt', async ({ page }) => {
    test.setTimeout(40000);

    // 1. Navigate to /slow_api, fill #delay with "0", fill #fail with "3" and select "503" in #status.
    await page.goto('/slow_api');
    await page.locator('#delay').fill('0');
    await page.locator('#fail').fill('3');
    await page.locator('#status').selectOption('503');

    // expect: #fail value is "3" and valid.
    const fail = page.locator('#fail');
    await expect(fail).toHaveValue('3');
    expect(await fail.evaluate((el: HTMLInputElement) => el.checkValidity())).toBe(true);

    // expect: #status value is "503".
    await expect(page.locator('#status')).toHaveValue('503');

    // 2. Click "Call the API" and wait for the first response.
    const requests: string[] = [];
    const responses: Array<{ url: string; status: number }> = [];
    page.on('request', (request) => {
      if (request.url().includes('/slow_api/data')) {
        requests.push(request.url());
      }
    });
    page.on('response', (response) => {
      if (response.url().includes('/slow_api/data')) {
        responses.push({ url: response.url(), status: response.status() });
      }
    });

    const firstResponsePromise = page.waitForResponse(
      (response) =>
        response.url().includes('/slow_api/data') &&
        new URL(response.url()).searchParams.get('attempt') === '1',
      { timeout: 10000 },
    );
    const fourthResponsePromise = page.waitForResponse(
      (response) =>
        response.url().includes('/slow_api/data') &&
        new URL(response.url()).searchParams.get('attempt') === '4',
      { timeout: 20000 },
    );

    const button = page.locator('#call-api');
    const statusText = page.locator('#status-text');
    const attemptItems = page.locator('#attempts li');
    await button.click();
    const firstResponse = await firstResponsePromise;

    // expect: First response status is 503 with body {"error":"Attempt 1 failed with 503"}.
    expect(firstResponse.status()).toBe(503);
    expect(await firstResponse.json()).toEqual({ error: 'Attempt 1 failed with 503' });

    // expect: First attempt item is "503: Attempt 1 failed with 503".
    await expect(attemptItems).toHaveCount(1);
    await expect(attemptItems.first()).toHaveText('503: Attempt 1 failed with 503');

    // expect: #status-text shows "Failed with 503, retrying in 1 second...".
    await expect(statusText).toHaveText('Failed with 503, retrying in 1 second...');

    // 3. Wait for the run to finish (observed ~5.0 s; allow a 20 s timeout).
    await expect(statusText).toHaveText('Data loaded on attempt 4', { timeout: 20000 });
    const fourthResponse = await fourthResponsePromise;
    expect(fourthResponse.status()).toBe(200);

    // expect: Four requests are made with attempt=1..4; the first three responses are 503 and the fourth is 200.
    expect(requests).toHaveLength(4);
    expect(requests.map((url) => new URL(url).searchParams.get('attempt'))).toEqual([
      '1',
      '2',
      '3',
      '4',
    ]);
    await expect.poll(() => responses.length).toBe(4);
    expect(responses.map((response) => response.status)).toEqual([503, 503, 503, 200]);

    // expect: #attempts contains exactly the four expected items in order.
    await expect(attemptItems).toHaveText([
      '503: Attempt 1 failed with 503',
      '503: Attempt 2 failed with 503',
      '503: Attempt 3 failed with 503',
      '200: Data loaded on attempt 4',
    ]);

    // expect: #status-text becomes "Data loaded on attempt 4".
    await expect(statusText).toHaveText('Data loaded on attempt 4');

    // expect: #call-api is enabled again.
    await expect(button).toBeEnabled();
  });
});
