// spec: specs/large-form.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { fullUrl } from '../../data/urls';

test.describe('Successful submissions', () => {
  test('Filling every field and submitting shows all submitted values', async ({ page }) => {
    let request: import('@playwright/test').Request;
    let response: import('@playwright/test').Response;

    await test.step('Navigate to /large_form.', async () => {
      await page.goto('/large_form');
    });

    await test.step("Fill Account fields: First name 'Ada', Last name 'Lovelace', `input[name=\"email\"]` 'ada@example.com', `input[name=\"pa...", async () => {
      await page.locator('#first-name').fill('Ada');
      await page.locator('#last-name').fill('Lovelace');
      await page.locator('input[name="email"]').fill('ada@example.com');
      await page.locator('input[name="password"]').fill('Secret123!');
      await page.locator('input[name="nickname"]').fill('ada');
    });

    await test.step("Fill Details fields: Birthday '1815-12-10', Age '36', Country 'us' (United States), Languages 'English' and 'German'...", async () => {
      await page.locator('#birthday').fill('1815-12-10');
      await page.locator('input[name="age"]').fill('36');
      await page.locator('#country').selectOption('us');
      await page.locator('select[name="languages[]"]').selectOption(['English', 'German']);
      await page.locator('#bio').fill('First programmer');
    });

    await test.step("Fill Preferences and Terms: select contact radio 'phone'; check interests 'testing' and 'devops'; set experience '20'...", async () => {
      await page.locator('input[name="contact"][value="phone"]').check();
      await page.locator('input[name="interests[]"][value="testing"]').check();
      await page.locator('input[name="interests[]"][value="devops"]').check();
      await page.locator('#experience').fill('20');
      await page.locator('input[name="color"]').fill('#00ff00');
      await page.locator('#terms').check();

      // expect: `#experience-value` shows '20'.
      await expect(page.locator('#experience-value')).toHaveText('20');

      // expect: Only radio 'phone' is checked; checkboxes 'testing' and 'devops' are checked while 'automation' is unchecked.
      await expect(page.locator('input[name="contact"][value="phone"]')).toBeChecked();
      await expect(page.locator('input[name="contact"][value="email"]')).not.toBeChecked();
      await expect(page.locator('input[name="contact"][value="none"]')).not.toBeChecked();
      await expect(page.locator('input[name="interests[]"][value="testing"]')).toBeChecked();
      await expect(page.locator('input[name="interests[]"][value="devops"]')).toBeChecked();
      await expect(page.locator('input[name="interests[]"][value="automation"]')).not.toBeChecked();
    });

    await test.step("Capture the outgoing POST request and click 'Submit', waiting for navigation.", async () => {
      [request, response] = await Promise.all([
        page.waitForRequest(
          (req) => req.method() === 'POST' && req.url() === fullUrl('/large_form'),
        ),
        page.waitForResponse(
          (res) => res.request().method() === 'POST' && res.url() === fullUrl('/large_form'),
        ),
        page.locator('#submit').click(),
      ]);

      // expect: A POST request to https://the-internet.herokuapp.com/large_form is made with content-type application/x-www-form-urlencoded.
      expect(request.method()).toBe('POST');
      expect(request.url()).toBe(fullUrl('/large_form'));
      expect(request.headers()['content-type']).toContain('application/x-www-form-urlencoded');

      // expect: Request body includes `first_name=Ada`, `last_name=Lovelace`, `email=ada%40example.com`, `password=Secret123%21`, `nickname=ada`, `birthday=1815-12-10`, `age=36`, `country=us`, repeated `languages%5B%5D=English` and `languages%5B%5D=German`, `bio=First+programmer`, `contact=phone`, repeated `interests%5B%5D=testing` and `interests%5B%5D=devops`, `experience=20`, `color=%2300ff00`, `terms=accepted`, `form_id=large-form`.
      const body = request.postData() ?? '';
      for (const fragment of [
        'first_name=Ada',
        'last_name=Lovelace',
        'email=ada%40example.com',
        'password=Secret123%21',
        'nickname=ada',
        'birthday=1815-12-10',
        'age=36',
        'country=us',
        'languages%5B%5D=English',
        'languages%5B%5D=German',
        'bio=First+programmer',
        'contact=phone',
        'interests%5B%5D=testing',
        'interests%5B%5D=devops',
        'experience=20',
        'color=%2300ff00',
        'terms=accepted',
        'form_id=large-form',
      ]) {
        expect(body).toContain(fragment);
      }
    });

    await test.step('Inspect the response page.', async () => {
      // expect: Response status is 200 and URL remains https://the-internet.herokuapp.com/large_form.
      expect(response.status()).toBe(200);
      await expect(page).toHaveURL('/large_form');

      // expect: Heading level 3 'Form Submitted' is visible.
      await expect(page.getByRole('heading', { name: 'Form Submitted', level: 3 })).toBeVisible();

      // expect: Table `#submitted-data` has headers 'Field' and 'Value'.
      await expect(page.locator('#submitted-data thead th')).toHaveText(['Field', 'Value']);

      // expect: Rows include `first_name` -> 'Ada', `last_name` -> 'Lovelace', `email` -> 'ada@example.com', `password` -> '**********', `nickname` -> 'ada', `birthday` -> '1815-12-10', `age` -> '36', `country` -> 'us', `languages` -> 'English, German', `bio` -> 'First programmer', `contact` -> 'phone', `interests` -> 'testing, devops', `experience` -> '20', `color` -> '#00ff00', `terms` -> 'accepted', `form_id` -> 'large-form'.
      const rows = await page.locator('#submitted-data tbody tr').evaluateAll((tableRows) =>
        Object.fromEntries(
          tableRows.map((row) => {
            const cells = row.querySelectorAll('td');
            return [cells[0]?.textContent ?? '', cells[1]?.textContent ?? ''];
          }),
        ),
      );
      expect(rows).toEqual({
        first_name: 'Ada',
        last_name: 'Lovelace',
        email: 'ada@example.com',
        password: '**********',
        nickname: 'ada',
        birthday: '1815-12-10',
        age: '36',
        country: 'us',
        languages: 'English, German',
        bio: 'First programmer',
        contact: 'phone',
        interests: 'testing, devops',
        experience: '20',
        color: '#00ff00',
        terms: 'accepted',
        form_id: 'large-form',
      });
    });
  });
});
