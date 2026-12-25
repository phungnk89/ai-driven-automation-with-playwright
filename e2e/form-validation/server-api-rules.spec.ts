// spec: specs/form-validation.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Server-side validation and submission', () => {
  test('Server-side API rules when browser validation is bypassed', async ({ request }) => {
    const validFields = {
      username: 'alice123',
      email: 'alice@example.com',
      age: '30',
      website: 'https://example.com',
      password: 'password1',
      terms: 'on',
    };

    await test.step("Send a direct URL-encoded POST to /form_validation with valid fields (username 'alice123', email 'alice@example.com',...", async () => {
      const successResponse = await request.post('/form_validation', { form: validFields });

      // expect: Response status is 200.
      expect(successResponse.status()).toBe(200);

      // expect: Response JSON is {"message":"Account created for alice123"}.
      expect(await successResponse.json()).toEqual({ message: 'Account created for alice123' });
    });

    await test.step("Send direct POSTs for server-rejected cases: username 'tomsmith'; missing username; missing email; password '1234567'...", async () => {
      const takenResponse = await request.post('/form_validation', {
        form: { ...validFields, username: 'tomsmith' },
      });
      const missingUsernameResponse = await request.post('/form_validation', {
        form: {
          email: 'alice@example.com',
          age: '30',
          website: 'https://example.com',
          password: 'password1',
          terms: 'on',
        },
      });
      const missingEmailResponse = await request.post('/form_validation', {
        form: {
          username: 'alice123',
          age: '30',
          website: 'https://example.com',
          password: 'password1',
          terms: 'on',
        },
      });
      const shortPasswordResponse = await request.post('/form_validation', {
        form: { ...validFields, password: '1234567' },
      });
      const noTermsResponse = await request.post('/form_validation', {
        form: {
          username: 'alice123',
          email: 'alice@example.com',
          age: '30',
          website: 'https://example.com',
          password: 'password1',
        },
      });

      // expect: Each response status is 422.
      for (const response of [
        takenResponse,
        missingUsernameResponse,
        missingEmailResponse,
        shortPasswordResponse,
        noTermsResponse,
      ]) {
        expect(response.status()).toBe(422);
      }

      // expect: Taken username returns {"errors":{"username":"Username is already taken"}}.
      expect(await takenResponse.json()).toEqual({
        errors: { username: 'Username is already taken' },
      });

      // expect: Missing username returns {"errors":{"username":"Username is required"}} and missing email returns {"errors":{"email":"Email is required"}}.
      expect(await missingUsernameResponse.json()).toEqual({
        errors: { username: 'Username is required' },
      });
      expect(await missingEmailResponse.json()).toEqual({
        errors: { email: 'Email is required' },
      });

      // expect: Short password returns {"errors":{"password":"Password must be at least 8 characters"}}.
      expect(await shortPasswordResponse.json()).toEqual({
        errors: { password: 'Password must be at least 8 characters' },
      });

      // expect: Missing terms returns {"errors":{"terms":"You must accept the terms"}}.
      expect(await noTermsResponse.json()).toEqual({
        errors: { terms: 'You must accept the terms' },
      });
    });

    await test.step("Send a direct POST with values the browser would reject: username 'a' (too short), email 'not-an-email', age '17', we...", async () => {
      const bypassResponse = await request.post('/form_validation', {
        form: {
          username: 'a',
          email: 'not-an-email',
          age: '17',
          website: 'nope',
          password: 'password1',
          terms: 'on',
        },
      });

      // expect: Response status is 200 and JSON message is {"message":"Account created for a"} (the server does not repeat the browser format/range checks).
      expect(bypassResponse.status()).toBe(200);
      expect(await bypassResponse.json()).toEqual({ message: 'Account created for a' });
    });

    await test.step("Send a direct POST with a whitespace-only username ' ', valid email 'a@b.com', password 'password1' and terms 'on'.", async () => {
      const whitespaceResponse = await request.post('/form_validation', {
        form: {
          username: '   ',
          email: 'a@b.com',
          password: 'password1',
          terms: 'on',
        },
      });

      // expect: Response status is 422 with {"errors":{"username":"Username is required"}} (whitespace-only username is treated as missing).
      expect(whitespaceResponse.status()).toBe(422);
      expect(await whitespaceResponse.json()).toEqual({
        errors: { username: 'Username is required' },
      });
    });
  });
});
