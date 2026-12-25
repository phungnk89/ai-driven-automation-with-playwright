// spec: specs/websocket.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Connection lifecycle', () => {
  test('Initial page state is disconnected', async ({ page }) => {
    let wsUrls: string[];

    await test.step('Navigate to https://the-internet.herokuapp.com/websocket (baseURL + /websocket).', async () => {
      wsUrls = [];
      page.on('websocket', (ws) => {
        wsUrls.push(ws.url());
      });
      await page.goto('/websocket');

      // expect: Page title is 'The Internet'.
      await expect(page).toHaveTitle('The Internet');

      // expect: Heading level 3 'WebSocket' is visible.
      await expect(page.getByRole('heading', { name: 'WebSocket', level: 3 })).toBeVisible();

      // expect: Intro paragraph is visible and contains the text 'The page talks to the server over a WebSocket.' and the code text 'Echo: <message>'.
      const intro = page.locator('.example > p').first();
      await expect(intro).toBeVisible();
      await expect(intro).toContainText('The page talks to the server over a WebSocket.');
      await expect(intro.locator('code')).toHaveText('Echo: <message>');
    });

    await test.step('Inspect the connection controls.', async () => {
      const connect = page.locator('#connect');
      const disconnect = page.locator('#disconnect');
      const connection = page.locator('#connection');

      // expect: 'Connect' button (#connect) is visible and enabled.
      await expect(connect).toBeVisible();
      await expect(connect).toBeEnabled();
      await expect(connect).toHaveText('Connect');

      // expect: 'Disconnect' button (#disconnect) is visible and disabled.
      await expect(disconnect).toBeVisible();
      await expect(disconnect).toBeDisabled();
      await expect(disconnect).toHaveText('Disconnect');

      // expect: #connection has role='status' and exact text 'Disconnected'.
      await expect(connection).toHaveAttribute('role', 'status');
      await expect(connection).toHaveText('Disconnected');
    });

    await test.step('Inspect the message form and list.', async () => {
      const input = page.locator('#message');
      const send = page.locator('#send');
      const messages = page.locator('#messages');

      // expect: 'Message' label and #message text input are present; #message is disabled and empty, has type='text', autocomplete='off' and no maxlength attribute.
      const label = page.locator('label[for="message"]');
      await expect(label).toBeVisible();
      await expect(label).toHaveText('Message');
      await expect(input).toBeVisible();
      await expect(input).toBeDisabled();
      await expect(input).toHaveValue('');
      await expect(input).toHaveAttribute('type', 'text');
      await expect(input).toHaveAttribute('autocomplete', 'off');
      expect(await input.getAttribute('maxlength')).toBeNull();

      // expect: 'Send' button (#send, type='submit') is visible and disabled.
      await expect(send).toBeVisible();
      await expect(send).toBeDisabled();
      await expect(send).toHaveText('Send');
      await expect(send).toHaveAttribute('type', 'submit');

      // expect: #messages list has aria-live='polite' and contains no list items.
      await expect(messages).toHaveAttribute('aria-live', 'polite');
      await expect(messages.locator('li')).toHaveCount(0);
    });

    await test.step('Check that no WebSocket connection is opened on page load.', async () => {
      // expect: No websocket event was emitted before any Connect click (register the listener before navigating; keep a counter).
      expect(wsUrls).toEqual([]);

      // expect: Header home link points to '/' and footer links 'Elemental Selenium' and 'Sauce Labs' are visible.
      await expect(page.locator('.home-link')).toHaveAttribute('href', '/');
      await expect(page.getByRole('link', { name: 'Elemental Selenium' })).toBeVisible();
      await expect(page.getByRole('link', { name: 'Sauce Labs' })).toBeVisible();
    });
  });
});
