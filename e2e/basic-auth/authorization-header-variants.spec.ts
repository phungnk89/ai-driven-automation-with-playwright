// spec: specs/basic-auth.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

const CONGRATULATIONS = 'Congratulations! You must have the proper credentials.';

test.describe('Unauthenticated Access and Challenge Handling', () => {
  test('Non-Basic and malformed Authorization headers are rejected', async ({ request }) => {
    await test.step('Using a Playwright API request context, send a GET request to https://the-internet.herokuapp.com/basic_auth with head...', async () => {
      const bearerResponse = await request.get('/basic_auth', {
        headers: { Authorization: 'Bearer YWRtaW46YWRtaW4=' },
      });

      // expect: Response status is 401.
      expect(bearerResponse.status()).toBe(401);

      // expect: The www-authenticate header equals 'Basic realm="Restricted Area"'.
      expect(bearerResponse.headers()['www-authenticate']).toBe('Basic realm="Restricted Area"');

      // expect: The response body text is 'Not authorized'.
      expect((await bearerResponse.text()).trim()).toBe('Not authorized');
    });

    await test.step('Send a GET request to the same URL with header Authorization: Basic !!!notbase64 (a malformed Basic header).', async () => {
      const malformedResponse = await request.get('/basic_auth', {
        headers: { Authorization: 'Basic !!!notbase64' },
      });

      // expect: Response status is 401.
      expect(malformedResponse.status()).toBe(401);

      // expect: The response body text is 'Not authorized'.
      expect((await malformedResponse.text()).trim()).toBe('Not authorized');
    });

    await test.step("Send a GET request to the same URL with header Authorization: Basic YWRtaW46YWRtaW4= (base64 of 'admin:admin') and an...", async () => {
      const validResponse = await request.get('/basic_auth', {
        headers: { Authorization: 'Basic YWRtaW46YWRtaW4=' },
      });
      const wrongResponse = await request.get('/basic_auth', {
        headers: { Authorization: 'Basic YWRtaW46d3Jvbmc=' },
      });

      // expect: The request with 'admin:admin' returns status 200 and the response body contains the 'Basic Auth' heading and the congratulations text.
      expect(validResponse.status()).toBe(200);
      const validBody = await validResponse.text();
      expect(validBody).toContain('Basic Auth');
      expect(validBody).toContain(CONGRATULATIONS);

      // expect: The request with 'admin:wrong' returns status 401 with the body 'Not authorized'.
      expect(wrongResponse.status()).toBe(401);
      expect((await wrongResponse.text()).trim()).toBe('Not authorized');
    });
  });
});
