// spec: specs/slow-api.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Retries on failure', () => {
  test('Retries are capped at three: failing five times gives up after four attempts', async ({
    page,
  }) => {
    test.setTimeout(40000);

    // 1. Navigate to /slow_api, fill #delay with "0", fill #fail with "5", keep #status "500" and #retry checked.
    await page.goto('/slow_api');
    await page.locator('#delay').fill('0');
    await page.locator('#fail').fill('5');

    // expect: #fail value is "5" and valid (max is 5).
    const fail = page.locator('#fail');
    await expect(fail).toHaveValue('5');
    expect(await fail.evaluate((el: HTMLInputElement) => el.checkValidity())).toBe(true);
    await expect(page.locator('#status')).toHaveValue('500');
    await expect(page.locator('#retry')).toBeChecked();

    // 2. Click "Call the API" and wait for the first /slow_api/data response.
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
    const clickTime = Date.now();
    await button.click();

    const firstResponse = await firstResponsePromise;

    // expect: First response status is 500 and the first attempt item is "500: Attempt 1 failed with 500".
    expect(firstResponse.status()).toBe(500);
    await expect(attemptItems).toHaveCount(1);
    await expect(attemptItems.first()).toHaveText('500: Attempt 1 failed with 500');

    // expect: #status-text shows "Failed with 500, retrying in 1 second..." while waiting for the retry.
    await expect(statusText).toHaveText('Failed with 500, retrying in 1 second...');

    // 3. Wait for the run to finish (observed ~5.4 s total; allow a 20 s timeout) and record the elapsed time.
    await expect(statusText).toHaveText('Gave up after 4 attempts (last status 500)', {
      timeout: 20000,
    });
    const elapsed = Date.now() - clickTime;
    const fourthResponse = await fourthResponsePromise;

    // expect: Exactly 4 requests to /slow_api/data are made, with attempt values 1, 2, 3, 4 in order; each response status is 500.
    expect(requests).toHaveLength(4);
    expect(requests.map((url) => new URL(url).searchParams.get('attempt'))).toEqual([
      '1',
      '2',
      '3',
      '4',
    ]);
    await expect.poll(() => responses.length).toBe(4);
    expect(responses.map((response) => response.status)).toEqual([500, 500, 500, 500]);
    expect(fourthResponse.status()).toBe(500);

    // expect: #attempts contains exactly four items in order.
    await expect(attemptItems).toHaveText([
      '500: Attempt 1 failed with 500',
      '500: Attempt 2 failed with 500',
      '500: Attempt 3 failed with 500',
      '500: Attempt 4 failed with 500',
    ]);

    // expect: #status-text becomes "Gave up after 4 attempts (last status 500)".
    await expect(statusText).toHaveText('Gave up after 4 attempts (last status 500)');

    // expect: The elapsed time is at least ~3000 ms (three 1-second retry waits).
    expect(elapsed).toBeGreaterThanOrEqual(3000);

    // expect: #call-api is enabled again.
    await expect(button).toBeEnabled();

    // 4. Wait an additional ~1.5 seconds.
    // eslint-disable-next-line playwright/no-wait-for-timeout -- timing window: request stays in flight / no follow-up request
    await page.waitForTimeout(1500);

    // expect: No fifth request is made (total remains 4) and the status text is unchanged.
    expect(requests).toHaveLength(4);
    await expect(statusText).toHaveText('Gave up after 4 attempts (last status 500)');
  });
});
