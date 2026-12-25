// spec: specs/basic-auth.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { httpAuthWrong } from '../../data/users';

const CONGRATULATIONS = 'Congratulations! You must have the proper credentials.';

test.describe('Credential Lifecycle, Caching, and Context Isolation', () => {
  test('Supplying or correcting credentials after a failed attempt unlocks the page', async ({
    openPage,
  }) => {
    // 1. In a fresh browser context with no httpCredentials, navigate to https://the-internet.herokuapp.com/basic_auth and capture the navigation response.
    const { context, page } = await openPage();
    const unauthenticatedResponse = await page.goto('/basic_auth');

    // expect: The navigation response status is 401 and the page body text is 'Not authorized'.
    expect(unauthenticatedResponse).not.toBeNull();
    expect(unauthenticatedResponse!.status()).toBe(401);
    await expect(page.locator('body')).toHaveText('Not authorized');

    // expect: Heading 'Basic Auth' is not present.
    await expect(page.getByRole('heading', { name: 'Basic Auth' })).toHaveCount(0);

    // 2. Call context.setHTTPCredentials({ username: 'admin', password: 'admin' }), navigate to https://the-internet.herokuapp.com/basic_auth again, and capture the navigation response.
    await context.setHTTPCredentials({ username: 'admin', password: 'admin' });
    const authenticatedResponse = await page.goto('/basic_auth');

    // expect: The navigation response status is 200.
    expect(authenticatedResponse).not.toBeNull();
    expect(authenticatedResponse!.status()).toBe(200);

    // expect: The page URL is https://the-internet.herokuapp.com/basic_auth and heading 'Basic Auth' with the congratulations text are visible.
    await expect(page).toHaveURL('/basic_auth');
    await expect(page.getByRole('heading', { level: 3, name: 'Basic Auth' })).toBeVisible();
    await expect(page.getByText(CONGRATULATIONS)).toBeVisible();

    // 3. In a new fresh browser context with httpCredentials 'admin'/'wrong', navigate to https://the-internet.herokuapp.com/basic_auth (expect status 401). Then call context.setHTTPCredentials({ username: 'admin', password: 'admin' }), navigate again, and reload the page.
    const { context: correctedContext, page: correctedPage } = await openPage({
      httpCredentials: httpAuthWrong,
    });
    const failedResponse = await correctedPage.goto('/basic_auth');
    expect(failedResponse).not.toBeNull();
    expect(failedResponse!.status()).toBe(401);

    await correctedContext.setHTTPCredentials({ username: 'admin', password: 'admin' });
    const correctedResponse = await correctedPage.goto('/basic_auth');

    // expect: The navigation after correcting credentials returns status 200 with heading 'Basic Auth' and the congratulations text visible.
    expect(correctedResponse).not.toBeNull();
    expect(correctedResponse!.status()).toBe(200);
    await expect(
      correctedPage.getByRole('heading', { level: 3, name: 'Basic Auth' }),
    ).toBeVisible();
    await expect(correctedPage.getByText(CONGRATULATIONS)).toBeVisible();

    const reloadResponse = await correctedPage.reload();

    // expect: The reload also returns status 200 with the same content.
    expect(reloadResponse).not.toBeNull();
    expect(reloadResponse!.status()).toBe(200);
    await expect(
      correctedPage.getByRole('heading', { level: 3, name: 'Basic Auth' }),
    ).toBeVisible();
    await expect(correctedPage.getByText(CONGRATULATIONS)).toBeVisible();
  });
});
