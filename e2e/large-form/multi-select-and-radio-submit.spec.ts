// spec: specs/large-form.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { fullUrl } from '../../data/urls';

test.describe('Successful submissions', () => {
  test('Multiple languages and mutually exclusive contact radios serialize correctly', async ({
    page,
  }) => {
    let languages: import('@playwright/test').Locator;

    await test.step('Navigate to /large_form.', async () => {
      await page.goto('/large_form');

      // expect: Default checked contact radio is 'email'.
      await expect(page.locator('input[name="contact"][value="email"]')).toBeChecked();
      await expect(page.locator('input[name="contact"][value="phone"]')).not.toBeChecked();
      await expect(page.locator('input[name="contact"][value="none"]')).not.toBeChecked();
    });

    await test.step("Select 'Hindi' and 'Spanish' in `select[name=\"languages[]\"]`.", async () => {
      languages = page.locator('select[name="languages[]"]');
      await languages.selectOption(['Spanish', 'Hindi']);
      expect(
        await languages.evaluate((element) =>
          Array.from((element as HTMLSelectElement).selectedOptions).map((option) =>
            option.textContent?.trim(),
          ),
        ),
      ).toEqual(['Hindi', 'Spanish']);
    });

    await test.step("Select contact radio 'none', then select radio 'phone'.", async () => {
      await page.locator('input[name="contact"][value="none"]').check();
      await page.locator('input[name="contact"][value="phone"]').check();

      // expect: After selecting 'phone', `input[name="contact"][value="phone"]` is checked and both 'email' and 'none' are unchecked.
      await expect(page.locator('input[name="contact"][value="phone"]')).toBeChecked();
      await expect(page.locator('input[name="contact"][value="email"]')).not.toBeChecked();
      await expect(page.locator('input[name="contact"][value="none"]')).not.toBeChecked();
    });

    await test.step("Check interests 'automation', then uncheck it and check 'testing'.", async () => {
      const automation = page.locator('input[name="interests[]"][value="automation"]');
      const testing = page.locator('input[name="interests[]"][value="testing"]');
      await automation.check();
      await automation.uncheck();
      await testing.check();

      // expect: Only 'testing' remains checked.
      await expect(testing).toBeChecked();
      await expect(automation).not.toBeChecked();
      await expect(page.locator('input[name="interests[]"][value="devops"]')).not.toBeChecked();
    });

    await test.step("Click 'Submit' and wait for the response page.", async () => {
      await Promise.all([
        page.waitForResponse(
          (res) => res.request().method() === 'POST' && res.url() === fullUrl('/large_form'),
        ),
        page.locator('#submit').click(),
      ]);
      await expect(page.getByRole('heading', { name: 'Form Submitted', level: 3 })).toBeVisible();

      const rows = await page.locator('#submitted-data tbody tr').evaluateAll((tableRows) =>
        Object.fromEntries(
          tableRows.map((row) => {
            const cells = row.querySelectorAll('td');
            return [cells[0]?.textContent ?? '', cells[1]?.textContent ?? ''];
          }),
        ),
      );

      // expect: Row `languages` shows 'Hindi, Spanish' (DOM option order, not click order).
      expect(rows.languages).toBe('Hindi, Spanish');

      // expect: Row `contact` shows 'phone'.
      expect(rows.contact).toBe('phone');

      // expect: Row `interests` shows 'testing' only.
      expect(rows.interests).toBe('testing');
    });
  });
});
