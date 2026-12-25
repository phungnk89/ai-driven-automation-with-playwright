// spec: specs/digest-auth.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Unauthenticated Access and Challenge Handling', () => {
  test('Unauthenticated request receives a Digest authentication challenge', async ({
    request,
  }) => {
    await test.step('Send an unauthenticated GET request to https://the-internet.herokuapp.com/digest_auth using a Playwright API request...', async () => {
      const firstResponse = await request.get('/digest_auth');

      // expect: Response status is 401.
      expect(firstResponse.status()).toBe(401);

      // expect: The www-authenticate response header starts with 'Digest' and includes realm="Protected Area", qop="auth", a non-empty nonce attribute, and an opaque attribute.
      const firstChallenge = firstResponse.headers()['www-authenticate'];
      expect(firstChallenge).toBeDefined();
      expect(firstChallenge).toMatch(/^Digest/);
      expect(firstChallenge).toContain('realm="Protected Area"');
      expect(firstChallenge).toContain('qop="auth"');
      expect(firstChallenge).toMatch(/nonce="[^"]+"/);
      expect(firstChallenge).toMatch(/opaque="[^"]*"/);

      // expect: The content-type response header is text/plain and the response body is empty (0 bytes).
      expect(firstResponse.headers()['content-type']).toContain('text/plain');
      expect(await firstResponse.body()).toHaveLength(0);
    });

    await test.step('Send a second unauthenticated GET request to the same URL and inspect its response.', async () => {
      const secondResponse = await request.get('/digest_auth');

      // expect: Response status is 401.
      expect(secondResponse.status()).toBe(401);

      // expect: The www-authenticate header again contains a Digest challenge for realm="Protected Area" with a non-empty nonce.
      const secondChallenge = secondResponse.headers()['www-authenticate'];
      expect(secondChallenge).toBeDefined();
      expect(secondChallenge).toMatch(/^Digest/);
      expect(secondChallenge).toContain('realm="Protected Area"');
      expect(secondChallenge).toMatch(/nonce="[^"]+"/);
    });
  });
});
