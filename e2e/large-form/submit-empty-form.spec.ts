// spec: specs/large-form.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { fullUrl } from '../../data/urls';

test.describe('Successful submissions', () => {
  test('Submitting an untouched form succeeds with defaults and blank optional values', async ({
    page,
  }) => {
    await test.step('Navigate to /large_form without changing any field.', async () => {
      await page.goto('/large_form');
    });

    await test.step("Click 'Submit' and wait for the response page.", async () => {
      const [response] = await Promise.all([
        page.waitForResponse(
          (res) => res.request().method() === 'POST' && res.url() === fullUrl('/large_form'),
        ),
        page.locator('#submit').click(),
      ]);

      // expect: URL remains https://the-internet.herokuapp.com/large_form and response status is 200.
      expect(response.status()).toBe(200);
      await expect(page).toHaveURL('/large_form');

      // expect: No validation error appears; heading 'Form Submitted' is visible.
      await expect(page.getByText(/Please include|Please fill|Value must/i)).toHaveCount(0);
      await expect(page.getByRole('heading', { name: 'Form Submitted', level: 3 })).toBeVisible();
    });

    await test.step('Read the `#submitted-data` rows.', async () => {
      const rows = await page.locator('#submitted-data tbody tr').evaluateAll((tableRows) =>
        Object.fromEntries(
          tableRows.map((row) => {
            const cells = row.querySelectorAll('td');
            return [cells[0]?.textContent ?? '', cells[1]?.textContent ?? ''];
          }),
        ),
      );

      // expect: Rows `first_name`, `last_name`, `email`, `password`, `nickname`, `birthday`, `age`, `country` and `bio` are present with empty values.
      for (const field of [
        'first_name',
        'last_name',
        'email',
        'password',
        'nickname',
        'birthday',
        'age',
        'country',
        'bio',
      ]) {
        expect(rows).toHaveProperty(field);
        expect(rows[field]).toBe('');
      }

      // expect: Row `contact` is 'email', `experience` is '5', `color` is '#e2231a', `form_id` is 'large-form'.
      expect(rows.contact).toBe('email');
      expect(rows.experience).toBe('5');
      expect(rows.color).toBe('#e2231a');
      expect(rows.form_id).toBe('large-form');

      // expect: Rows `languages`, `interests` and `terms` are absent.
      expect(rows).not.toHaveProperty('languages');
      expect(rows).not.toHaveProperty('interests');
      expect(rows).not.toHaveProperty('terms');
    });

    await test.step("Follow the 'Back to the form' link.", async () => {
      const backLink = page.getByRole('link', { name: 'Back to the form' });

      // expect: Link points to `/large_form`; clicking returns to the form page with heading 'Large Form'.
      await expect(backLink).toHaveAttribute('href', '/large_form');
      await backLink.click();
      await expect(page.getByRole('heading', { name: 'Large Form', level: 3 })).toBeVisible();
      await expect(page).toHaveURL('/large_form');

      // expect: All fields are in their default empty state again (no submitted values are retained).
      for (const selector of [
        '#first-name',
        '#last-name',
        'input[name="email"]',
        'input[name="password"]',
        'input[name="nickname"]',
        '#birthday',
        'input[name="age"]',
        '#bio',
      ]) {
        await expect(page.locator(selector)).toHaveValue('');
      }
      await expect(page.locator('#country')).toHaveValue('');
      await expect(page.locator('select[name="languages[]"]')).toHaveJSProperty(
        'selectedOptions.length',
        0,
      );
      await expect(page.locator('input[name="contact"][value="email"]')).toBeChecked();
      await expect(page.locator('#experience')).toHaveValue('5');
      await expect(page.locator('#experience-value')).toHaveText('5');
      await expect(page.locator('input[name="color"]')).toHaveValue('#e2231a');
      await expect(page.locator('#terms')).not.toBeChecked();
    });
  });
});
