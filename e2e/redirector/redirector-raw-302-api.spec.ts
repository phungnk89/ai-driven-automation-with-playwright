// spec: specs/redirector.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { fullUrl } from '../../data/urls';

test.describe('Redirect Link', () => {
  test('Raw redirect response contract (API-only guidance)', async ({ request }) => {
    await test.step("API-only guidance: using Playwright's request fixture, issue GET https://the-internet.herokuapp.com/redirect with max...", async () => {
      const rawResponse = await request.get('/redirect', { maxRedirects: 0 });

      // expect: Response status is 302.
      expect(rawResponse.status()).toBe(302);

      // expect: Header location is https://the-internet.herokuapp.com/status_codes.
      expect(rawResponse.headers()['location']).toBe(fullUrl('/status_codes'));

      // expect: Response body is empty and content-length is 0.
      expect(await rawResponse.text()).toBe('');
      expect(await rawResponse.body()).toHaveLength(0);
      expect(rawResponse.headers()['content-length']).toBe('0');
    });

    await test.step('API-only guidance: issue a second GET to the same URL with redirects followed.', async () => {
      const followedResponse = await request.get('/redirect');

      // expect: Final response status is 200.
      expect(followedResponse.status()).toBe(200);

      // expect: Final response URL is https://the-internet.herokuapp.com/status_codes.
      expect(followedResponse.url()).toBe(fullUrl('/status_codes'));

      // expect: Response body contains the Status Codes page content.
      const body = await followedResponse.text();
      expect(body).toContain('Status Codes');
      expect(body).toContain('HTTP status codes');
    });
  });
});
