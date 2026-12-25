// spec: specs/digest-auth.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Unauthenticated Access and Challenge Handling', () => {
  test('Non-Digest and malformed Authorization headers are rejected', async ({ request }) => {
    // 1. Using a Playwright API request context, send a GET request to https://the-internet.herokuapp.com/digest_auth with header Authorization: Basic <base64 of 'admin:admin'>.
    const basicResponse = await request.get('/digest_auth', {
      headers: { Authorization: 'Basic YWRtaW46YWRtaW4=' },
    });

    // expect: Response status is 400.
    expect(basicResponse.status()).toBe(400);

    // expect: The content-type header is text/plain and the response body is empty (0 bytes).
    expect(basicResponse.headers()['content-type']).toContain('text/plain');
    expect(await basicResponse.body()).toHaveLength(0);

    // expect: No www-authenticate Digest challenge is returned.
    expect(basicResponse.headers()['www-authenticate']).toBeUndefined();

    // 2. Send a GET request to the same URL with header Authorization: Bearer admin.
    const bearerResponse = await request.get('/digest_auth', {
      headers: { Authorization: 'Bearer admin' },
    });

    // expect: Response status is 400.
    expect(bearerResponse.status()).toBe(400);

    // expect: The content-type header is text/plain and the response body is empty (0 bytes).
    expect(bearerResponse.headers()['content-type']).toContain('text/plain');
    expect(await bearerResponse.body()).toHaveLength(0);

    // 3. Send a GET request to the same URL with header Authorization: Digest username="admin", realm="Protected Area", nonce="abc", uri="/digest_auth", response="0000".
    const malformedDigestResponse = await request.get('/digest_auth', {
      headers: {
        Authorization:
          'Digest username="admin", realm="Protected Area", nonce="abc", uri="/digest_auth", response="0000"',
      },
    });

    // expect: Response status is 400.
    expect(malformedDigestResponse.status()).toBe(400);

    // expect: The content-type header is text/plain and the response body is empty (0 bytes).
    expect(malformedDigestResponse.headers()['content-type']).toContain('text/plain');
    expect(await malformedDigestResponse.body()).toHaveLength(0);
  });
});
