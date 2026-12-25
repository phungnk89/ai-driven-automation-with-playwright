// spec: specs/digest-auth.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { httpAuth } from '../../data/users';

const CONGRATULATIONS = 'Congratulations! You must have the proper credentials.';

test.describe('Credential Lifecycle, Caching, and Isolation', () => {
  test('Two authenticated contexts load the page concurrently', async ({ openPage }) => {
    // 1. Create two fresh browser contexts, each with valid httpCredentials (admin/admin), and open one page in each context.
    const [
      { context: firstContext, page: firstPage },
      { context: secondContext, page: secondPage },
    ] = await Promise.all([
      openPage({ httpCredentials: httpAuth }),
      openPage({ httpCredentials: httpAuth }),
    ]);

    // expect: Both contexts and pages are created without errors.
    expect(firstContext).toBeTruthy();
    expect(secondContext).toBeTruthy();
    expect(firstPage).toBeTruthy();
    expect(secondPage).toBeTruthy();

    // 2. Navigate both pages to https://the-internet.herokuapp.com/digest_auth concurrently and capture both responses.
    const [firstResponse, secondResponse] = await Promise.all([
      firstPage.goto('/digest_auth'),
      secondPage.goto('/digest_auth'),
    ]);

    // expect: Both navigation responses have status 200.
    expect(firstResponse).not.toBeNull();
    expect(secondResponse).not.toBeNull();
    expect(firstResponse!.status()).toBe(200);
    expect(secondResponse!.status()).toBe(200);

    // expect: Both pages show heading 'Digest Auth' and the congratulations text.
    await expect(firstPage.getByRole('heading', { level: 3, name: 'Digest Auth' })).toBeVisible();
    await expect(secondPage.getByRole('heading', { level: 3, name: 'Digest Auth' })).toBeVisible();
    await expect(firstPage.getByText(CONGRATULATIONS)).toBeVisible();
    await expect(secondPage.getByText(CONGRATULATIONS)).toBeVisible();

    // expect: Both page URLs are https://the-internet.herokuapp.com/digest_auth and both page titles are 'The Internet'.
    await expect(firstPage).toHaveURL('/digest_auth');
    await expect(secondPage).toHaveURL('/digest_auth');
    await expect(firstPage).toHaveTitle('The Internet');
    await expect(secondPage).toHaveTitle('The Internet');

    // 3. Reload both pages concurrently and capture both responses.
    const [firstReloadResponse, secondReloadResponse] = await Promise.all([
      firstPage.reload(),
      secondPage.reload(),
    ]);

    // expect: Both reload responses have status 200.
    expect(firstReloadResponse).not.toBeNull();
    expect(secondReloadResponse).not.toBeNull();
    expect(firstReloadResponse!.status()).toBe(200);
    expect(secondReloadResponse!.status()).toBe(200);

    // expect: Both pages keep heading 'Digest Auth' and the congratulations text visible.
    await expect(firstPage.getByRole('heading', { level: 3, name: 'Digest Auth' })).toBeVisible();
    await expect(secondPage.getByRole('heading', { level: 3, name: 'Digest Auth' })).toBeVisible();
    await expect(firstPage.getByText(CONGRATULATIONS)).toBeVisible();
    await expect(secondPage.getByText(CONGRATULATIONS)).toBeVisible();
  });
});
