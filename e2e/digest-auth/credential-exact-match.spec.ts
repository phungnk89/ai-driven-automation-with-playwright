// spec: specs/digest-auth.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

const CONGRATULATIONS = 'Congratulations! You must have the proper credentials.';

test.describe('Unauthenticated Access and Challenge Handling', () => {
  test('Credentials must match exactly (case-sensitive and whitespace-sensitive)', async ({
    openPage,
  }) => {
    // 1. In a fresh browser context with httpCredentials username 'Admin' and password 'admin', navigate to https://the-internet.herokuapp.com/digest_auth and capture the navigation response.
    const { page: uppercaseUsernamePage } = await openPage({
      httpCredentials: { username: 'Admin', password: 'admin' },
    });
    const uppercaseUsernameResponse = await uppercaseUsernamePage.goto('/digest_auth');

    // expect: The navigation response status is 401.
    expect(uppercaseUsernameResponse).not.toBeNull();
    expect(uppercaseUsernameResponse!.status()).toBe(401);

    // expect: Heading 'Digest Auth' and the congratulations text are not present; the page body is empty.
    await expect(uppercaseUsernamePage.getByRole('heading', { name: 'Digest Auth' })).toHaveCount(
      0,
    );
    await expect(uppercaseUsernamePage.getByText(CONGRATULATIONS)).toHaveCount(0);
    await expect(uppercaseUsernamePage.locator('body')).toBeEmpty();

    // 2. In a new fresh browser context with httpCredentials username 'admin' and password 'Admin', navigate to https://the-internet.herokuapp.com/digest_auth and capture the navigation response.
    const { page: uppercasePasswordPage } = await openPage({
      httpCredentials: { username: 'admin', password: 'Admin' },
    });
    const uppercasePasswordResponse = await uppercasePasswordPage.goto('/digest_auth');

    // expect: The navigation response status is 401.
    expect(uppercasePasswordResponse).not.toBeNull();
    expect(uppercasePasswordResponse!.status()).toBe(401);

    // expect: Heading 'Digest Auth' and the congratulations text are not present; the page body is empty.
    await expect(uppercasePasswordPage.getByRole('heading', { name: 'Digest Auth' })).toHaveCount(
      0,
    );
    await expect(uppercasePasswordPage.getByText(CONGRATULATIONS)).toHaveCount(0);
    await expect(uppercasePasswordPage.locator('body')).toBeEmpty();

    // 3. In a new fresh browser context with httpCredentials username 'admin ' (trailing space) and password 'admin', navigate to https://the-internet.herokuapp.com/digest_auth and capture the navigation response.
    const { page: trailingSpaceUsernamePage } = await openPage({
      httpCredentials: { username: 'admin ', password: 'admin' },
    });
    const trailingSpaceUsernameResponse = await trailingSpaceUsernamePage.goto('/digest_auth');

    // expect: The navigation response status is 401.
    expect(trailingSpaceUsernameResponse).not.toBeNull();
    expect(trailingSpaceUsernameResponse!.status()).toBe(401);

    // expect: Heading 'Digest Auth' and the congratulations text are not present; the page body is empty.
    await expect(
      trailingSpaceUsernamePage.getByRole('heading', { name: 'Digest Auth' }),
    ).toHaveCount(0);
    await expect(trailingSpaceUsernamePage.getByText(CONGRATULATIONS)).toHaveCount(0);
    await expect(trailingSpaceUsernamePage.locator('body')).toBeEmpty();

    // 4. In a new fresh browser context with httpCredentials username 'admin' and password 'admin ' (trailing space), navigate to https://the-internet.herokuapp.com/digest_auth and capture the navigation response.
    const { page: trailingSpacePasswordPage } = await openPage({
      httpCredentials: { username: 'admin', password: 'admin ' },
    });
    const trailingSpacePasswordResponse = await trailingSpacePasswordPage.goto('/digest_auth');

    // expect: The navigation response status is 401.
    expect(trailingSpacePasswordResponse).not.toBeNull();
    expect(trailingSpacePasswordResponse!.status()).toBe(401);

    // expect: Heading 'Digest Auth' and the congratulations text are not present; the page body is empty.
    await expect(
      trailingSpacePasswordPage.getByRole('heading', { name: 'Digest Auth' }),
    ).toHaveCount(0);
    await expect(trailingSpacePasswordPage.getByText(CONGRATULATIONS)).toHaveCount(0);
    await expect(trailingSpacePasswordPage.locator('body')).toBeEmpty();
  });
});
