// spec: specs/route-mocking.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import {
  blockExternalRequests,
  fulfillJson,
  mockHtmlRoute,
  mockJsonRoute,
} from '../../utils/routeMocks';

const MOCK_ORIGIN = 'https://mock-app.test';

const APP_HTML = `<!doctype html>
<html lang="en">
  <head><meta charset="utf-8" /><title>Mock App</title></head>
  <body>
    <main>
      <h1>Mocked Fruit Store</h1>
      <p id="status">Loading...</p>
      <ul id="fruits"></ul>
      <button id="reload" type="button">Reload</button>
      <form id="order-form">
        <label>Fruit <input name="fruit" value="apple" /></label>
        <button type="submit">Order</button>
      </form>
      <p id="order-result"></p>
      <p id="error-result"></p>
      <p id="abort-result"></p>
    </main>
    <script>
      async function loadFruits() {
        const status = document.getElementById('status');
        const list = document.getElementById('fruits');
        status.textContent = 'Loading...';
        const response = await fetch('/api/fruits');
        if (!response.ok) {
          status.textContent = 'Error: ' + response.status;
          return;
        }
        const fruits = await response.json();
        list.innerHTML = fruits.map((fruit) => '<li>' + fruit + '</li>').join('');
        status.textContent = fruits.length + ' fruits loaded';
      }
      document.getElementById('reload').addEventListener('click', loadFruits);
      document.getElementById('order-form').addEventListener('submit', async (event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        const response = await fetch('/api/order', {
          method: 'POST',
          headers: { 'content-type': 'application/json', 'x-test-client': 'route-mocking' },
          body: JSON.stringify({ fruit: form.get('fruit') }),
        });
        const result = await response.json();
        document.getElementById('order-result').textContent = result.message;
      });
      window.loadError = async function loadError() {
        const response = await fetch('/api/error');
        document.getElementById('error-result').textContent = 'HTTP ' + response.status;
      };
      window.loadAbort = async function loadAbort() {
        try {
          await fetch('/api/abort');
        } catch {
          document.getElementById('abort-result').textContent = 'Network request failed';
        }
      };
      loadFruits();
    </script>
  </body>
</html>`;

test.describe('Hermetic route mocking', () => {
  test('@regression Mocked JSON endpoint renders data without external network access', async ({
    page,
  }) => {
    let fruitRequests = 0;
    await blockExternalRequests(page, ['mock-app.test']);
    await mockHtmlRoute(page, `${MOCK_ORIGIN}/app`, APP_HTML);
    await page.route(`${MOCK_ORIGIN}/api/fruits`, async (route) => {
      fruitRequests++;
      await fulfillJson(route, ['apple', 'banana']);
    });

    await test.step('Open the mocked application and verify only the mocked origin was contacted.', async () => {
      await page.goto(`${MOCK_ORIGIN}/app`);
      await expect(page.getByRole('heading', { name: 'Mocked Fruit Store' })).toBeVisible();
      await expect(page.locator('#status')).toHaveText('2 fruits loaded');
      await expect(page.locator('#fruits li')).toHaveText(['apple', 'banana']);
      expect(fruitRequests).toBe(1);
    });

    await test.step('Click reload and confirm the mocked endpoint is deterministic and repeatable.', async () => {
      await page.getByRole('button', { name: 'Reload' }).click();
      await expect(page.locator('#fruits li')).toHaveText(['apple', 'banana']);
      expect(fruitRequests).toBe(2);
    });
  });

  test('@regression Delayed mock responses show loading state and then resolve', async ({
    page,
  }) => {
    await blockExternalRequests(page, ['mock-app.test']);
    await mockHtmlRoute(page, `${MOCK_ORIGIN}/app`, APP_HTML);
    await mockJsonRoute(page, `${MOCK_ORIGIN}/api/fruits`, ['cherry'], { delayMs: 250 });

    await page.goto(`${MOCK_ORIGIN}/app`);

    await test.step('The loading state is visible while the delayed route is pending.', async () => {
      await expect(page.locator('#status')).toHaveText('Loading...');
    });

    await test.step('The delayed response resolves and renders the mocked payload.', async () => {
      await expect(page.locator('#status')).toHaveText('1 fruits loaded');
      await expect(page.locator('#fruits li')).toHaveText(['cherry']);
    });
  });

  test('@regression Request method, headers, and body are captured by a mocked POST handler', async ({
    page,
  }) => {
    await blockExternalRequests(page, ['mock-app.test']);
    await mockHtmlRoute(page, `${MOCK_ORIGIN}/app`, APP_HTML);
    await mockJsonRoute(page, `${MOCK_ORIGIN}/api/fruits`, ['apple']);
    let captured: {
      method: string;
      contentType: string | undefined;
      client: string | undefined;
      body: unknown;
    } | null = null;
    await page.route(`${MOCK_ORIGIN}/api/order`, async (route) => {
      const request = route.request();
      captured = {
        method: request.method(),
        contentType: request.headers()['content-type'],
        client: request.headers()['x-test-client'],
        body: request.postDataJSON(),
      };
      await fulfillJson(route, { message: 'Order accepted for apple' });
    });

    await page.goto(`${MOCK_ORIGIN}/app`);
    await page.getByRole('button', { name: 'Order' }).click();

    await expect(page.locator('#order-result')).toHaveText('Order accepted for apple');
    expect(captured).toEqual({
      method: 'POST',
      contentType: 'application/json',
      client: 'route-mocking',
      body: { fruit: 'apple' },
    });
  });

  test('@regression Error responses and aborted requests are handled by the mocked UI', async ({
    page,
  }) => {
    const pageErrors: string[] = [];
    page.on('pageerror', (error) => pageErrors.push(error.message));
    await blockExternalRequests(page, ['mock-app.test']);
    await mockHtmlRoute(page, `${MOCK_ORIGIN}/app`, APP_HTML);
    await mockJsonRoute(
      page,
      `${MOCK_ORIGIN}/api/fruits`,
      { message: 'unavailable' },
      { status: 503 },
    );
    await mockJsonRoute(page, `${MOCK_ORIGIN}/api/error`, { message: 'error' }, { status: 503 });
    await page.route(`${MOCK_ORIGIN}/api/abort`, (route) => route.abort('failed'));

    await page.goto(`${MOCK_ORIGIN}/app`);

    await test.step('A non-OK response is surfaced by the mocked UI.', async () => {
      await expect(page.locator('#status')).toHaveText('Error: 503');
    });

    await test.step('An aborted request is caught and rendered without throwing an uncaught error.', async () => {
      await page.evaluate(() =>
        (window as unknown as { loadAbort: () => Promise<void> }).loadAbort(),
      );
      await expect(page.locator('#abort-result')).toHaveText('Network request failed');
      await page.evaluate(() =>
        (window as unknown as { loadError: () => Promise<void> }).loadError(),
      );
      await expect(page.locator('#error-result')).toHaveText('HTTP 503');
      expect(pageErrors).toEqual([]);
    });
  });
});
