// spec: specs/two-factor.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { type Page } from '@playwright/test';

async function loginToCodeStep(page: Page) {
  await page.goto('/two_factor');
  await page.locator('#username').fill('tomsmith');
  await page.locator('#password').fill('SuperSecretPassword!');
  await page.getByRole('button', { name: 'Next' }).click();
  await expect(page).toHaveURL('/two_factor/code');
}

test.describe('One-time code step', () => {
  test('Valid code completes login to the Secure Area', async ({ page }) => {
    await test.step('Navigate to https://the-internet.herokuapp.com/two_factor and submit "tomsmith" / "SuperSecretPassword!".', async () => {
      await loginToCodeStep(page);

      // expect: URL is https://the-internet.herokuapp.com/two_factor/code with heading "Enter Your Code".
      await expect(page).toHaveURL('/two_factor/code');
      await expect(page.getByRole('heading', { level: 2, name: 'Enter Your Code' })).toBeVisible();
    });

    await test.step('Read the displayed code from `#otp-code` and fill `#code` with that exact value, then click "Verify".', async () => {
      const code = (await page.locator('#otp-code').textContent())!.trim();
      await page.locator('#code').fill(code);
      await page.getByRole('button', { name: 'Verify' }).click();

      // expect: URL becomes https://the-internet.herokuapp.com/two_factor/secure.
      await expect(page).toHaveURL('/two_factor/secure');

      // expect: Heading level 2 "Secure Area" is visible.
      await expect(page.getByRole('heading', { level: 2, name: 'Secure Area' })).toBeVisible();

      // expect: Subheader text reads "Welcome! You logged in with a password and a one-time code.".
      await expect(page.locator('h4, .subheader').first()).toContainText(
        'Welcome! You logged in with a password and a one-time code.',
      );

      // expect: `#flash.flash.success` is visible with text "You logged in with two-factor authentication!".
      await expect(page.locator('#flash.flash.success')).toContainText(
        'You logged in with two-factor authentication!',
      );

      // expect: A "Logout" link with href "/two_factor/logout" is visible.
      await expect(page.getByRole('link', { name: 'Logout' })).toBeVisible();
      await expect(page.getByRole('link', { name: 'Logout' })).toHaveAttribute(
        'href',
        '/two_factor/logout',
      );

      // expect: The code form `#two-factor-code` is no longer present.
      await expect(page.locator('#two-factor-code')).toHaveCount(0);
    });
  });
});
