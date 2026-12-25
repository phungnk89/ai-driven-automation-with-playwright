// spec: specs/form-validation.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Server-side validation and submission', () => {
  test('In-flight request state and Enter-key submission', async ({ page }) => {
    const result = page.locator('#result');
    const submit = page.getByRole('button', { name: 'Create account' });
    const fillValidFields = async () => {
      await page.locator('#username').fill('abc');
      await page.locator('#email').fill('a@b.com');
      await page.locator('#password').fill('password1');
      await page.locator('#terms').check();
    };

    let releasePost: (() => void) | undefined;

    await test.step("Navigate to /form_validation, fill valid values (#username 'abc', #email 'a@b.com', #password 'password1', check #ter...", async () => {
      await page.goto('/form_validation');
      await fillValidFields();
      releasePost = undefined;
      const postGate = new Promise<void>((resolve) => {
        releasePost = resolve;
      });
      await page.route('**/form_validation', async (route) => {
        if (route.request().method() === 'POST') {
          await postGate;
        }
        await route.continue();
      });

      // expect: The form is ready with valid values and the submit button enabled.
      await expect(page.locator('#username')).toHaveValue('abc');
      await expect(page.locator('#email')).toHaveValue('a@b.com');
      await expect(page.locator('#password')).toHaveValue('password1');
      await expect(page.locator('#terms')).toBeChecked();
      await expect(submit).toBeEnabled();
    });

    await test.step("Click 'Create account' and inspect the page while the request is pending.", async () => {
      await submit.click();

      // expect: #result shows 'Checking...'.
      await expect(result).toHaveText('Checking...');

      // expect: The submit button is disabled.
      await expect(submit).toBeDisabled();

      // expect: All .field-error spans are still empty.
      expect(
        (await page.locator('.field-error').allTextContents()).every((text) => text.trim() === ''),
      ).toBe(true);
    });

    await test.step('Let the delayed request complete.', async () => {
      releasePost?.();

      // expect: #result becomes 'Account created for abc'.
      await expect(result).toHaveText('Account created for abc');

      // expect: The submit button is enabled again.
      await expect(submit).toBeEnabled();
      await page.unroute('**/form_validation');
    });

    await test.step('Reload the page, fill valid values again, focus #password and press Enter.', async () => {
      await page.reload();
      await fillValidFields();
      await page.locator('#password').focus();
      await expect(page.locator('#password')).toBeFocused();
      await page.keyboard.press('Enter');

      // expect: The form submits without clicking the button and #result becomes 'Account created for abc'.
      await expect(result).toHaveText('Account created for abc');

      // expect: URL remains https://the-internet.herokuapp.com/form_validation.
      await expect(page).toHaveURL('/form_validation');
    });
  });
});
