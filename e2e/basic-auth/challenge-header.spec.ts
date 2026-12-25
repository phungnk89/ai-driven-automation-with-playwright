// spec: specs/basic-auth.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Unauthenticated Access and Challenge Handling', () => {
  test('Unauthenticated request receives a Basic authentication challenge', async ({ request }) => {
    await test.step('Using a Playwright API request context with no credentials, send a GET request to https://the-internet.herokuapp.com/...', async () => {
      const firstResponse = await request.get('/basic_auth');

      // expect: Response status is 401.
      expect(firstResponse.status()).toBe(401);

      // expect: The www-authenticate response header is exactly 'Basic realm="Restricted Area"'.
      expect(firstResponse.headers()['www-authenticate']).toBe('Basic realm="Restricted Area"');

      // expect: The content-type header is 'text/html;charset=utf-8' and content-length is '15'.
      expect(firstResponse.headers()['content-type']).toBe('text/html;charset=utf-8');
      expect(firstResponse.headers()['content-length']).toBe('15');

      // expect: The response body text is 'Not authorized' (a trailing newline may be present).
      expect((await firstResponse.text()).trim()).toBe('Not authorized');
    });

    await test.step('Send a second unauthenticated GET request to the same URL and inspect the response.', async () => {
      const secondResponse = await request.get('/basic_auth');

      // expect: Response status is 401.
      expect(secondResponse.status()).toBe(401);

      // expect: The www-authenticate header again equals 'Basic realm="Restricted Area"', showing no authentication state is carried between requests.
      expect(secondResponse.headers()['www-authenticate']).toBe('Basic realm="Restricted Area"');
    });
  });
});
