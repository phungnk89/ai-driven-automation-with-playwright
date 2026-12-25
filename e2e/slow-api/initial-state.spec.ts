// spec: specs/slow-api.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Page state and successful calls', () => {
  test('Initial page state', async ({ page }) => {
    let apiRequests: string[];

    await test.step('Navigate to https://the-internet.herokuapp.com/slow_api, registering a request listener for URLs containing /slow_api...', async () => {
      apiRequests = [];
      page.on('request', (request) => {
        if (request.url().includes('/slow_api/data')) {
          apiRequests.push(request.url());
        }
      });

      const mainResponse = await page.goto('/slow_api');

      // expect: The main response status is 200.
      expect(mainResponse?.status()).toBe(200);

      // expect: Page title is "The Internet".
      await expect(page).toHaveTitle('The Internet');

      // expect: Heading level 3 "Slow & Failing API" is visible.
      await expect(
        page.getByRole('heading', { name: 'Slow & Failing API', level: 3 }),
      ).toBeVisible();

      // expect: The explanatory paragraph mentioning "up to 3 more times, 1 second apart" and statuses 429, 500 and 503 is visible.
      const paragraph = page.locator('#content .example > p').first();
      await expect(paragraph).toBeVisible();
      await expect(paragraph).toContainText('up to 3 more times, 1 second apart');
      await expect(paragraph).toContainText('429, 500 or 503');
    });

    await test.step('Inspect the #api-options form controls and their labels.', async () => {
      // expect: Label "Delay before each answer (ms, up to 5000)" is associated with #delay.
      const delayLabel = page.getByLabel('Delay before each answer (ms, up to 5000)');
      await expect(delayLabel).toHaveAttribute('id', 'delay');

      // expect: #delay is a number input with value "1000", min "0", max "5000" and step "500".
      const delay = page.locator('#delay');
      await expect(delay).toHaveAttribute('type', 'number');
      await expect(delay).toHaveValue('1000');
      await expect(delay).toHaveAttribute('min', '0');
      await expect(delay).toHaveAttribute('max', '5000');
      await expect(delay).toHaveAttribute('step', '500');

      // expect: Label "How many attempts fail (0 to 5)" is associated with #fail.
      const failLabel = page.getByLabel('How many attempts fail (0 to 5)');
      await expect(failLabel).toHaveAttribute('id', 'fail');

      // expect: #fail is a number input with value "0", min "0" and max "5".
      const fail = page.locator('#fail');
      await expect(fail).toHaveAttribute('type', 'number');
      await expect(fail).toHaveValue('0');
      await expect(fail).toHaveAttribute('min', '0');
      await expect(fail).toHaveAttribute('max', '5');

      // expect: Label "Error status" is associated with #status.
      const statusLabel = page.getByLabel('Error status');
      await expect(statusLabel).toHaveAttribute('id', 'status');

      // expect: #status has value "500" and exactly three options: 500 "500 Internal Server Error", 503 "503 Service Unavailable", 429 "429 Too Many Requests".
      const status = page.locator('#status');
      await expect(status).toHaveValue('500');
      const options = status.locator('option');
      await expect(options).toHaveCount(3);
      expect(
        await options.evaluateAll((els) =>
          els.map((el) => ({
            value: (el as HTMLOptionElement).value,
            text: el.textContent?.trim(),
          })),
        ),
      ).toEqual([
        { value: '500', text: '500 Internal Server Error' },
        { value: '503', text: '503 Service Unavailable' },
        { value: '429', text: '429 Too Many Requests' },
      ]);

      // expect: Checkbox #retry is checked and its label reads "Retry on errors".
      await expect(page.locator('#retry')).toBeChecked();
      await expect(page.locator('label[for="retry"]')).toHaveText('Retry on errors');

      // expect: Button #call-api is visible, enabled and reads "Call the API".
      const button = page.locator('#call-api');
      await expect(button).toBeVisible();
      await expect(button).toBeEnabled();
      await expect(button).toHaveText('Call the API');
    });

    await test.step('Inspect the status and results area.', async () => {
      // expect: #status-text has role="status" and text "Not called yet".
      const statusText = page.locator('#status-text');
      await expect(statusText).toHaveAttribute('role', 'status');
      await expect(statusText).toHaveText('Not called yet');

      // expect: #attempts is an empty ordered list with zero li items.
      const attempts = page.locator('#attempts');
      expect(await attempts.evaluate((el) => el.tagName)).toBe('OL');
      await expect(attempts.locator('li')).toHaveCount(0);

      // expect: No request to /slow_api/data has been made.
      expect(apiRequests).toHaveLength(0);
    });
  });
});
