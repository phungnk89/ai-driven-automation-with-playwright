// spec: specs/large-form.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { fullUrl } from '../../data/urls';

test.describe('Successful submissions', () => {
  test('Password is masked with one asterisk per character and back link returns to form', async ({
    page,
  }) => {
    await test.step('Navigate to /large_form and fill `input[name="password"]` with \'abc\' (3 characters).', async () => {
      await page.goto('/large_form');
      await page.locator('input[name="password"]').fill('abc');
    });

    await test.step("Click 'Submit' and wait for the response page.", async () => {
      await Promise.all([
        page.waitForResponse(
          (res) => res.request().method() === 'POST' && res.url() === fullUrl('/large_form'),
        ),
        page.locator('#submit').click(),
      ]);

      // expect: Heading 'Form Submitted' is visible.
      await expect(page.getByRole('heading', { name: 'Form Submitted', level: 3 })).toBeVisible();

      // expect: Table row for `password` shows '***' (three asterisks, matching the password length).
      const passwordRow = page.locator('#submitted-data tbody tr').filter({
        has: page.locator('td:first-child', { hasText: /^password$/ }),
      });
      await expect(passwordRow.locator('td').nth(1)).toHaveText('***');
    });

    await test.step("Click the 'Back to the form' link.", async () => {
      await page.getByRole('link', { name: 'Back to the form' }).click();

      // expect: URL is https://the-internet.herokuapp.com/large_form.
      await expect(page).toHaveURL('/large_form');

      // expect: Heading level 3 'Large Form' is visible and `input[name="password"]` is empty.
      await expect(page.getByRole('heading', { name: 'Large Form', level: 3 })).toBeVisible();
      await expect(page.locator('input[name="password"]')).toHaveValue('');
    });
  });
});
