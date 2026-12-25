// spec: specs/large-form.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { fullUrl } from '../../data/urls';

test.describe('Reset behavior', () => {
  test('Reset restores defaults and leaves the range preview stale until moved', async ({
    page,
  }) => {
    await test.step("Navigate to /large_form and modify fields: First name 'X', email 'x@y.com', password 'p', nickname 'nick', Birthday '...", async () => {
      await page.goto('/large_form');
      await page.locator('#first-name').fill('X');
      await page.locator('input[name="email"]').fill('x@y.com');
      await page.locator('input[name="password"]').fill('p');
      await page.locator('input[name="nickname"]').fill('nick');
      await page.locator('#birthday').fill('2000-01-02');
      await page.locator('input[name="age"]').fill('30');
      await page.locator('#country').selectOption('de');
      await page.locator('select[name="languages[]"]').selectOption('Hindi');
      await page.locator('#bio').fill('hello');
      await page.locator('input[name="contact"][value="none"]').check();
      await page.locator('input[name="interests[]"][value="automation"]').check();
      await page.locator('#experience').fill('18');
      await page.locator('input[name="color"]').fill('#123456');
      await page.locator('#terms').check();

      // expect: `#experience-value` shows '18'.
      await expect(page.locator('#experience-value')).toHaveText('18');

      // expect: Country value is 'de', contact checked value is 'none', terms is checked.
      await expect(page.locator('#country')).toHaveValue('de');
      await expect(page.locator('input[name="contact"][value="none"]')).toBeChecked();
      await expect(page.locator('#terms')).toBeChecked();
    });

    await test.step("Click the 'Reset' button.", async () => {
      await page.locator('#large-form button[type="reset"]').click();

      // expect: First name, email, password, nickname, Birthday, Age and About you values are empty.
      for (const selector of [
        '#first-name',
        'input[name="email"]',
        'input[name="password"]',
        'input[name="nickname"]',
        '#birthday',
        'input[name="age"]',
        '#bio',
      ]) {
        await expect(page.locator(selector)).toHaveValue('');
      }

      // expect: Country value is '' ('Choose a country') and Languages has no selected options.
      await expect(page.locator('#country')).toHaveValue('');
      expect(
        await page
          .locator('select[name="languages[]"]')
          .evaluate((element) => (element as HTMLSelectElement).selectedOptions.length),
      ).toBe(0);

      // expect: Contact radio 'email' is checked again; all interests checkboxes are unchecked.
      await expect(page.locator('input[name="contact"][value="email"]')).toBeChecked();
      await expect(page.locator('input[name="contact"][value="phone"]')).not.toBeChecked();
      await expect(page.locator('input[name="contact"][value="none"]')).not.toBeChecked();
      for (let i = 0; i < 3; i++) {
        await expect(page.locator('input[name="interests[]"]').nth(i)).not.toBeChecked();
      }

      // expect: `#experience` value is back to '5'.
      await expect(page.locator('#experience')).toHaveValue('5');

      // expect: Color value is back to '#e2231a' and `#terms` is unchecked.
      await expect(page.locator('input[name="color"]')).toHaveValue('#e2231a');
      await expect(page.locator('#terms')).not.toBeChecked();

      // expect: Quirk: `#experience-value` text still shows '18' (the native reset does not fire the range input handler).
      await expect(page.locator('#experience-value')).toHaveText('18');
    });

    await test.step("Set `#experience` to '7'.", async () => {
      await page.locator('#experience').fill('7');

      // expect: `#experience` value is '7' and `#experience-value` updates to '7'.
      await expect(page.locator('#experience')).toHaveValue('7');
      await expect(page.locator('#experience-value')).toHaveText('7');
    });

    await test.step("Click 'Submit' with the reset defaults (reset again so the slider is back at its default '5').", async () => {
      await page.locator('#large-form button[type="reset"]').click();
      await expect(page.locator('#experience')).toHaveValue('5');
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

      // expect: Submission succeeds with row `contact` -> 'email', `experience` -> '5', `color` -> '#e2231a', `form_id` -> 'large-form', and `terms` row absent.
      expect(rows.contact).toBe('email');
      expect(rows.experience).toBe('5');
      expect(rows.color).toBe('#e2231a');
      expect(rows.form_id).toBe('large-form');
      expect(rows).not.toHaveProperty('terms');
    });
  });
});
