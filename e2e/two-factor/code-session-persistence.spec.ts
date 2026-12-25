// spec: specs/two-factor.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('One-time code step', () => {
  test('Code persists across reload and a second tab; verifying completes the shared session', async ({
    page,
    context,
  }) => {
    let code: string;
    let second: import('@playwright/test').Page;

    await test.step('Navigate to /two_factor, log in with "tomsmith" / "SuperSecretPassword!" and capture the code from `#otp-code`.', async () => {
      await page.goto('/two_factor');
      await page.locator('#username').fill('tomsmith');
      await page.locator('#password').fill('SuperSecretPassword!');
      await page.getByRole('button', { name: 'Next' }).click();

      // expect: URL is /two_factor/code with a 6-digit displayed code.
      await expect(page).toHaveURL('/two_factor/code');
      code = (await page.locator('#otp-code').textContent())!.trim();
      expect(code).toMatch(/^\d{6}$/);
    });

    await test.step('Reload the page.', async () => {
      await page.reload();

      // expect: URL remains /two_factor/code with heading "Enter Your Code".
      await expect(page).toHaveURL('/two_factor/code');
      await expect(page.getByRole('heading', { level: 2, name: 'Enter Your Code' })).toBeVisible();

      // expect: `#otp-code` shows the exact same code as before the reload.
      await expect(page.locator('#otp-code')).toHaveText(code);
    });

    await test.step('Open a second page/tab in the same browser context and navigate it to https://the-internet.herokuapp.com/two_factor/c...', async () => {
      second = await context.newPage();
      await second.goto('/two_factor/code');

      // expect: The second tab shows the code page (not the login form).
      await expect(second.locator('#two-factor-code')).toBeVisible();
      await expect(second.locator('#two-factor-login')).toHaveCount(0);

      // expect: Its `#otp-code` shows the same code as the first tab.
      await expect(second.locator('#otp-code')).toHaveText(code);
    });

    await test.step('In the second tab, fill `#code` with the displayed code and click "Verify".', async () => {
      await second.locator('#code').fill(code);
      await second.getByRole('button', { name: 'Verify' }).click();

      // expect: The second tab reaches https://the-internet.herokuapp.com/two_factor/secure with heading "Secure Area".
      await expect(second).toHaveURL('/two_factor/secure');
      await expect(second.getByRole('heading', { level: 2, name: 'Secure Area' })).toBeVisible();
    });

    await test.step('Reload the first tab.', async () => {
      await page.reload();

      // expect: The first tab is redirected to https://the-internet.herokuapp.com/two_factor and shows the login form `#two-factor-login` (no `#otp-code`, no flash).
      await expect(page).toHaveURL('/two_factor');
      await expect(page.locator('#two-factor-login')).toBeVisible();
      await expect(page.locator('#otp-code')).toHaveCount(0);
      await expect(page.locator('#flash')).toHaveCount(0);
    });
  });
});
