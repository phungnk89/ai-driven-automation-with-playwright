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

test.describe('Session and route protection', () => {
  test('Re-authenticating issues a new code and invalidates the previous one', async ({ page }) => {
    let firstCode: string;
    let newCode: string;

    await test.step('Navigate to /two_factor and log in with "tomsmith" / "SuperSecretPassword!"; record the first displayed code from `#o...', async () => {
      await loginToCodeStep(page);

      // expect: URL is /two_factor/code with a 6-digit code.
      await expect(page).toHaveURL('/two_factor/code');
      firstCode = (await page.locator('#otp-code').textContent())!.trim();
      expect(firstCode).toMatch(/^\d{6}$/);
    });

    await test.step('Navigate to https://the-internet.herokuapp.com/two_factor and submit "tomsmith" / "SuperSecretPassword!" again (repea...', async () => {
      newCode = firstCode;
      for (let attempt = 0; attempt < 2 && newCode === firstCode; attempt++) {
        await loginToCodeStep(page);

        // expect: URL is /two_factor/code.
        await expect(page).toHaveURL('/two_factor/code');

        // expect: The new `#otp-code` is a 6-digit code different from the first code.
        newCode = (await page.locator('#otp-code').textContent())!.trim();
      }
      expect(newCode).toMatch(/^\d{6}$/);
      expect(newCode).not.toBe(firstCode);
      await expect(page.locator('#otp-code')).toHaveText(newCode);
    });

    await test.step('Fill `#code` with the first (old) code and click "Verify".', async () => {
      await page.locator('#code').fill(firstCode);
      await page.getByRole('button', { name: 'Verify' }).click();

      // expect: URL remains /two_factor/code.
      await expect(page).toHaveURL('/two_factor/code');

      // expect: `#flash.flash.error` shows "Your code is invalid!".
      await expect(page.locator('#flash.flash.error')).toContainText('Your code is invalid!');

      // expect: `#otp-code` still displays the new code.
      await expect(page.locator('#otp-code')).toHaveText(newCode);
    });

    await test.step('Fill `#code` with the new displayed code and click "Verify".', async () => {
      await page.locator('#code').fill(newCode);
      await page.getByRole('button', { name: 'Verify' }).click();

      // expect: URL becomes https://the-internet.herokuapp.com/two_factor/secure with heading "Secure Area".
      await expect(page).toHaveURL('/two_factor/secure');
      await expect(page.getByRole('heading', { level: 2, name: 'Secure Area' })).toBeVisible();

      // expect: `#flash.flash.success` contains "You logged in with two-factor authentication!".
      await expect(page.locator('#flash.flash.success')).toContainText(
        'You logged in with two-factor authentication!',
      );
    });
  });
});
