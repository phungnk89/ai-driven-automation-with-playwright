// spec: specs/large-form.plan.md
// seed: e2e/seed.spec.ts

import { expect, test } from '../../fixtures/baseTest';
import { fullUrl } from '../../data/urls';

// From age-boundaries-valid.spec.ts
test.describe('age-boundaries-valid', () => {
  test.describe('Validation and boundaries', () => {
    test('@regression Age boundaries 0 and 120 are accepted', async ({ page }) => {
      const age = page.locator('input[name="age"]');
      const submit = page.locator('#submit');
      const ageState = () =>
        age.evaluate((element) => {
          const input = element as HTMLInputElement;
          return {
            value: input.value,
            valid: input.validity.valid,
            rangeUnderflow: input.validity.rangeUnderflow,
            rangeOverflow: input.validity.rangeOverflow,
          };
        });
      const submittedAge = async () => {
        await expect(page.getByRole('heading', { name: 'Form Submitted', level: 3 })).toBeVisible();
        const rows = await page.locator('#submitted-data tbody tr').evaluateAll((tableRows) =>
          Object.fromEntries(
            tableRows.map((row) => {
              const cells = row.querySelectorAll('td');
              return [cells[0]?.textContent ?? '', cells[1]?.textContent ?? ''];
            }),
          ),
        );
        return rows.age;
      };

      let state: { value: string; valid: boolean; rangeUnderflow: boolean; rangeOverflow: boolean };

      await test.step('Navigate to /large_form and fill `input[name="age"]` with \'0\'.', async () => {
        await page.goto('/large_form');
        await age.fill('0');

        // expect: Input value is '0' and validity.valid is true (no rangeUnderflow).
        state = await ageState();
        expect(state.value).toBe('0');
        expect(state.valid).toBe(true);
        expect(state.rangeUnderflow).toBe(false);
      });

      await test.step("Click 'Submit' and wait for the response page.", async () => {
        await Promise.all([
          page.waitForResponse(
            (res) => res.request().method() === 'POST' && res.url() === fullUrl('/large_form'),
          ),
          submit.click(),
        ]);

        // expect: Heading 'Form Submitted' is visible with row `age` -> '0'.
        expect(await submittedAge()).toBe('0');
      });

      await test.step("Navigate fresh to /large_form and fill age with '120'.", async () => {
        await page.goto('/large_form');
        await age.fill('120');

        // expect: Input value is '120' and validity.valid is true (no rangeOverflow).
        state = await ageState();
        expect(state.value).toBe('120');
        expect(state.valid).toBe(true);
        expect(state.rangeOverflow).toBe(false);
      });

      await test.step("Click 'Submit' and wait for the response page.", async () => {
        await Promise.all([
          page.waitForResponse(
            (res) => res.request().method() === 'POST' && res.url() === fullUrl('/large_form'),
          ),
          submit.click(),
        ]);

        // expect: Heading 'Form Submitted' is visible with row `age` -> '120'.
        expect(await submittedAge()).toBe('120');
      });
    });
  });
});

// From age-invalid-values.spec.ts
test.describe('age-invalid-values', () => {
  test.describe('Validation and boundaries', () => {
    test('@regression Out-of-range, decimal and non-numeric ages are rejected', async ({
      page,
    }) => {
      const age = page.locator('input[name="age"]');
      const submit = page.locator('#submit');
      const ageState = () =>
        age.evaluate((element) => {
          const input = element as HTMLInputElement;
          return {
            value: input.value,
            valid: input.validity.valid,
            rangeUnderflow: input.validity.rangeUnderflow,
            rangeOverflow: input.validity.rangeOverflow,
            stepMismatch: input.validity.stepMismatch,
            validationMessage: input.validationMessage,
          };
        });
      const expectBlocked = async () => {
        await submit.click();
        await expect(page).toHaveURL('/large_form');
        await expect(page.getByRole('heading', { name: 'Form Submitted', level: 3 })).toHaveCount(
          0,
        );
      };

      let state: {
        value: string;
        valid: boolean;
        rangeUnderflow: boolean;
        rangeOverflow: boolean;
        stepMismatch: boolean;
        validationMessage: string;
      };

      await test.step('Navigate to /large_form and fill `input[name="age"]` with \'121\'.', async () => {
        await page.goto('/large_form');
        await age.fill('121');

        // expect: `validity.valid` is false and `validity.rangeOverflow` is true.
        state = await ageState();
        expect(state.valid).toBe(false);
        expect(state.rangeOverflow).toBe(true);

        // expect: `validationMessage` is non-empty (observed: 'Value must be less than or equal to 120.').
        expect(state.validationMessage.length).toBeGreaterThan(0);
      });

      await test.step("Click 'Submit' and wait briefly.", async () => {
        await expectBlocked();

        // expect: URL stays /large_form and 'Form Submitted' is not visible; age is among `#large-form :invalid`.
        expect(
          await page
            .locator('#large-form :invalid')
            .evaluateAll((elements) =>
              elements.includes(document.querySelector('input[name="age"]')!),
            ),
        ).toBe(true);
      });

      await test.step("Fill age with '-1'.", async () => {
        await age.fill('-1');

        // expect: `validity.valid` is false and `validity.rangeUnderflow` is true.
        state = await ageState();
        expect(state.valid).toBe(false);
        expect(state.rangeUnderflow).toBe(true);

        // expect: Clicking 'Submit' does not navigate away from /large_form.
        await expectBlocked();
      });

      await test.step("Fill age with '12.5'.", async () => {
        await age.fill('12.5');

        // expect: `validity.valid` is false and `validity.stepMismatch` is true (default step is 1).
        state = await ageState();
        expect(state.valid).toBe(false);
        expect(state.stepMismatch).toBe(true);

        // expect: Clicking 'Submit' is blocked (URL stays /large_form).
        await expectBlocked();
      });

      await test.step("Clear age, click it and type 'abc' with the keyboard.", async () => {
        await age.fill('');
        await age.click();
        await page.keyboard.type('abc');

        // expect: Input value stays empty because the number input rejects non-numeric characters.
        await expect(age).toHaveValue('');
      });

      await test.step("Fill age with '30' and click 'Submit'.", async () => {
        await age.fill('30');

        // expect: Validity becomes true and response page shows 'Form Submitted' with row `age` -> '30'.
        state = await ageState();
        expect(state.value).toBe('30');
        expect(state.valid).toBe(true);
        await Promise.all([
          page.waitForResponse(
            (res) => res.request().method() === 'POST' && res.url() === fullUrl('/large_form'),
          ),
          submit.click(),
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
        expect(rows.age).toBe('30');
      });
    });
  });
});

// From experience-range.spec.ts
test.describe('experience-range', () => {
  test.describe('Initial state and form controls', () => {
    test('@regression Range slider preview mirrors the input value and clamps to max', async ({
      page,
    }) => {
      let experience: import('@playwright/test').Locator;
      let preview: import('@playwright/test').Locator;

      await test.step('Navigate to /large_form.', async () => {
        await page.goto('/large_form');
        experience = page.locator('#experience');
        preview = page.locator('#experience-value');

        // expect: `#experience` value is '5' and `#experience-value` text is '5'.
        await expect(experience).toHaveValue('5');
        await expect(preview).toHaveText('5');
      });

      await test.step("Set `#experience` to '0' using `fill('0')`.", async () => {
        await experience.fill('0');

        // expect: `#experience` value is '0'.
        await expect(experience).toHaveValue('0');

        // expect: `#experience-value` text becomes '0'.
        await expect(preview).toHaveText('0');
      });

      await test.step("Set `#experience` to '12' and then to '30'.", async () => {
        await experience.fill('12');

        // expect: After '12', `#experience` value is '12' and `#experience-value` shows '12'.
        await expect(experience).toHaveValue('12');
        await expect(preview).toHaveText('12');

        await experience.fill('30');

        // expect: After '30', `#experience` value is '30' and `#experience-value` shows '30'.
        await expect(experience).toHaveValue('30');
        await expect(preview).toHaveText('30');
      });

      await test.step("Attempt to set `#experience` to '31' (one above max).", async () => {
        await experience.fill('31');

        // expect: `#experience` value is clamped to '30'.
        await expect(experience).toHaveValue('30');

        // expect: `#experience-value` shows '30'.
        await expect(preview).toHaveText('30');
      });
    });
  });
});

// From initial-state.spec.ts
test.describe('initial-state', () => {
  test.describe('Initial state and form controls', () => {
    test('@regression Fresh form defaults and field inventory', async ({ page }) => {
      await test.step('Navigate to https://the-internet.herokuapp.com/large_form.', async () => {
        await page.goto('/large_form');

        // expect: Page title is 'The Internet'.
        await expect(page).toHaveTitle('The Internet');

        // expect: Heading level 3 'Large Form' is visible.
        await expect(page.getByRole('heading', { name: 'Large Form', level: 3 })).toBeVisible();

        // expect: Fieldset legends 'Account', 'Details', 'Preferences' and 'Terms' are visible in order.
        const legends = page.locator('fieldset legend');
        await expect(legends).toHaveCount(4);
        await expect(legends).toHaveText(['Account', 'Details', 'Preferences', 'Terms']);
        for (let i = 0; i < 4; i++) {
          await expect(legends.nth(i)).toBeVisible();
        }

        // expect: `#large-form` has `action="/large_form"` and `method="post"`, and `novalidate` is false.
        const form = page.locator('#large-form');
        await expect(form).toHaveAttribute('action', '/large_form');
        await expect(form).toHaveAttribute('method', 'post');
        expect(
          await form.evaluate((element) => {
            const formElement = element as HTMLFormElement;
            return formElement.noValidate || formElement.hasAttribute('novalidate');
          }),
        ).toBe(false);
      });

      await test.step('Check Account and Details defaults.', async () => {
        // expect: `#first-name`, `#last-name`, `input[name="email"]`, `input[name="password"]`, `input[name="nickname"]`, `#birthday`, `input[name="age"]`, `#bio` are visible, enabled and empty.
        const defaultEmptyFields = [
          page.locator('#first-name'),
          page.locator('#last-name'),
          page.locator('input[name="email"]'),
          page.locator('input[name="password"]'),
          page.locator('input[name="nickname"]'),
          page.locator('#birthday'),
          page.locator('input[name="age"]'),
          page.locator('#bio'),
        ];
        for (const field of defaultEmptyFields) {
          await expect(field).toBeVisible();
          await expect(field).toBeEnabled();
          await expect(field).toHaveValue('');
        }

        // expect: `input[name="nickname"]` has placeholder 'Nickname (optional)'.
        await expect(page.locator('input[name="nickname"]')).toHaveAttribute(
          'placeholder',
          'Nickname (optional)',
        );

        // expect: `#country` value is '' with options 'Choose a country', 'Argentina', 'Germany', 'India', 'United States' (values '', 'ar', 'de', 'in', 'us').
        const country = page.locator('#country');
        await expect(country).toHaveValue('');
        const countryOptions = await country.locator('option').evaluateAll((options) =>
          options.map((option) => ({
            text: (option.textContent ?? '').trim(),
            value: (option as HTMLOptionElement).value,
          })),
        );
        expect(countryOptions).toEqual([
          { text: 'Choose a country', value: '' },
          { text: 'Argentina', value: 'ar' },
          { text: 'Germany', value: 'de' },
          { text: 'India', value: 'in' },
          { text: 'United States', value: 'us' },
        ]);

        // expect: `select[name="languages[]"]` is a multiple select with options 'English', 'German', 'Hindi', 'Spanish' and none selected.
        const languages = page.locator('select[name="languages[]"]');
        expect(await languages.evaluate((element) => (element as HTMLSelectElement).multiple)).toBe(
          true,
        );
        const languageOptions = await languages.locator('option').evaluateAll((options) =>
          options.map((option) => ({
            text: (option.textContent ?? '').trim(),
            value: (option as HTMLOptionElement).value,
          })),
        );
        expect(languageOptions).toEqual([
          { text: 'English', value: 'English' },
          { text: 'German', value: 'German' },
          { text: 'Hindi', value: 'Hindi' },
          { text: 'Spanish', value: 'Spanish' },
        ]);
        expect(
          await languages.evaluate(
            (element) => (element as HTMLSelectElement).selectedOptions.length,
          ),
        ).toBe(0);
      });

      await test.step('Check Preferences and Terms defaults.', async () => {
        // expect: Radio `input[name="contact"][value="email"]` is checked; `phone` and `none` are unchecked.
        await expect(page.locator('input[name="contact"][value="email"]')).toBeChecked();
        await expect(page.locator('input[name="contact"][value="phone"]')).not.toBeChecked();
        await expect(page.locator('input[name="contact"][value="none"]')).not.toBeChecked();

        // expect: All three `input[name="interests[]"]` checkboxes (`testing`, `automation`, `devops`) are unchecked.
        const interests = page.locator('input[name="interests[]"]');
        await expect(interests).toHaveCount(3);
        expect(
          await interests.evaluateAll((inputs) =>
            inputs.map((input) => (input as HTMLInputElement).value),
          ),
        ).toEqual(['testing', 'automation', 'devops']);
        for (let i = 0; i < 3; i++) {
          await expect(interests.nth(i)).not.toBeChecked();
        }

        // expect: `#experience` has min '0', max '30', value '5', and `#experience-value` shows '5'.
        const experience = page.locator('#experience');
        await expect(experience).toHaveAttribute('min', '0');
        await expect(experience).toHaveAttribute('max', '30');
        await expect(experience).toHaveValue('5');
        await expect(page.locator('#experience-value')).toHaveText('5');

        // expect: `input[name="color"]` value is '#e2231a'.
        await expect(page.locator('input[name="color"]')).toHaveValue('#e2231a');

        // expect: `#terms` is unchecked and has value 'accepted'.
        const terms = page.locator('#terms');
        await expect(terms).not.toBeChecked();
        await expect(terms).toHaveAttribute('value', 'accepted');

        // expect: Hidden input `input[name="form_id"]` has value 'large-form'.
        await expect(page.locator('input[name="form_id"]')).toHaveValue('large-form');

        // expect: Buttons 'Submit' (type submit, id `submit`) and 'Reset' (type reset) are visible and enabled.
        const submitButton = page.locator('#submit');
        await expect(submitButton).toBeVisible();
        await expect(submitButton).toBeEnabled();
        await expect(submitButton).toHaveText('Submit');
        await expect(submitButton).toHaveAttribute('type', 'submit');
        const resetButton = page.locator('#large-form button[type="reset"]');
        await expect(resetButton).toBeVisible();
        await expect(resetButton).toBeEnabled();
        await expect(resetButton).toHaveText('Reset');
        await expect(resetButton).toHaveAttribute('type', 'reset');
      });
    });
  });
});

// From invalid-email-validation.spec.ts
test.describe('invalid-email-validation', () => {
  test.describe('Validation and boundaries', () => {
    test('@regression Invalid email blocks submission until corrected', async ({ page }) => {
      const email = page.locator('input[name="email"]');
      const submit = page.locator('#submit');
      const emailState = () =>
        email.evaluate((element) => {
          const input = element as HTMLInputElement;
          return {
            valid: input.validity.valid,
            typeMismatch: input.validity.typeMismatch,
            validationMessage: input.validationMessage,
          };
        });
      const submittedRows = () =>
        page.locator('#submitted-data tbody tr').evaluateAll((tableRows) =>
          Object.fromEntries(
            tableRows.map((row) => {
              const cells = row.querySelectorAll('td');
              return [cells[0]?.textContent ?? '', cells[1]?.textContent ?? ''];
            }),
          ),
        );

      let state: { valid: boolean; typeMismatch: boolean; validationMessage: string };

      await test.step('Navigate to /large_form and fill `input[name="email"]` with \'not-an-email\'.', async () => {
        await page.goto('/large_form');
        await email.fill('not-an-email');

        // expect: Input validity is invalid: `validity.valid` is false and `validity.typeMismatch` is true.
        state = await emailState();
        expect(state.valid).toBe(false);
        expect(state.typeMismatch).toBe(true);

        // expect: `validationMessage` is non-empty and mentions '@'.
        expect(state.validationMessage.length).toBeGreaterThan(0);
        expect(state.validationMessage).toContain('@');
      });

      await test.step("Click 'Submit' and wait briefly.", async () => {
        await submit.click();

        // expect: URL stays https://the-internet.herokuapp.com/large_form.
        await expect(page).toHaveURL('/large_form');

        // expect: Heading 'Form Submitted' is not visible.
        await expect(page.getByRole('heading', { name: 'Form Submitted', level: 3 })).toHaveCount(
          0,
        );

        // expect: Email input still contains 'not-an-email' and `#large-form` is still displayed.
        await expect(email).toHaveValue('not-an-email');
        await expect(page.locator('#large-form')).toBeVisible();

        // expect: The email input is among the form's `:invalid` controls.
        expect(
          await page
            .locator('#large-form :invalid')
            .evaluateAll((elements) =>
              elements.includes(document.querySelector('input[name="email"]')!),
            ),
        ).toBe(true);
        await expect(page.locator('#large-form input[name="email"]:invalid')).toHaveCount(1);
      });

      await test.step("Replace email with 'ada@example.com' and click 'Submit'.", async () => {
        await email.fill('ada@example.com');

        // expect: Email input becomes valid (`validity.valid` is true).
        state = await emailState();
        expect(state.valid).toBe(true);

        // expect: Response page shows 'Form Submitted' with row `email` -> 'ada@example.com'.
        await Promise.all([
          page.waitForResponse(
            (res) => res.request().method() === 'POST' && res.url() === fullUrl('/large_form'),
          ),
          submit.click(),
        ]);
        await expect(page.getByRole('heading', { name: 'Form Submitted', level: 3 })).toBeVisible();
        expect((await submittedRows()).email).toBe('ada@example.com');
      });

      await test.step("Navigate fresh to /large_form, fill email with 'a@b' (minimal valid address) and submit.", async () => {
        await page.goto('/large_form');
        await email.fill('a@b');

        // expect: Email validity is true and submission succeeds.
        state = await emailState();
        expect(state.valid).toBe(true);
        await Promise.all([
          page.waitForResponse(
            (res) => res.request().method() === 'POST' && res.url() === fullUrl('/large_form'),
          ),
          submit.click(),
        ]);
        await expect(page.getByRole('heading', { name: 'Form Submitted', level: 3 })).toBeVisible();

        // expect: Response table row `email` shows 'a@b'.
        expect((await submittedRows()).email).toBe('a@b');
      });
    });
  });
});

// From multi-select-and-radio-submit.spec.ts
test.describe('multi-select-and-radio-submit', () => {
  test.describe('Successful submissions', () => {
    test('@regression Multiple languages and mutually exclusive contact radios serialize correctly', async ({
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
});

// From password-masking-and-back-link.spec.ts
test.describe('password-masking-and-back-link', () => {
  test.describe('Successful submissions', () => {
    test('@regression Password is masked with one asterisk per character and back link returns to form', async ({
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
});

// From reset-behavior.spec.ts
test.describe('reset-behavior', () => {
  test.describe('Reset behavior', () => {
    test('@regression Reset restores defaults and leaves the range preview stale until moved', async ({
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
});

// From submit-empty-form.spec.ts
test.describe('submit-empty-form', () => {
  test.describe('Successful submissions', () => {
    test('@regression Submitting an untouched form succeeds with defaults and blank optional values', async ({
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
});

// From submit-full-form.spec.ts
test.describe('submit-full-form', () => {
  test.describe('Successful submissions', () => {
    test('@regression Filling every field and submitting shows all submitted values', async ({
      page,
    }) => {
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
        await expect(
          page.locator('input[name="interests[]"][value="automation"]'),
        ).not.toBeChecked();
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
});
