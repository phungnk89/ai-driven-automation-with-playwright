// spec: specs/form-validation.plan.md
// seed: e2e/seed.spec.ts

import { expect, test } from '../../fixtures/baseTest';

// From age-boundaries.spec.ts
test.describe('age-boundaries', () => {
  test.describe('Client-side validation', () => {
    test('@regression Age range, boundary values and step validation', async ({ page }) => {
      const age = page.locator('#age');
      const result = page.locator('#result');
      const submit = page.getByRole('button', { name: 'Create account' });
      const fillValidFields = async (ageValue?: string) => {
        await page.locator('#username').fill('abc');
        await page.locator('#email').fill('a@b.com');
        await page.locator('#password').fill('password1');
        await page.locator('#terms').check();
        if (ageValue !== undefined) {
          await age.fill(ageValue);
        }
      };
      const ageState = () =>
        age.evaluate((el) => {
          const input = el as HTMLInputElement;
          return {
            value: input.value,
            valid: input.validity.valid,
            rangeUnderflow: input.validity.rangeUnderflow,
            rangeOverflow: input.validity.rangeOverflow,
            stepMismatch: input.validity.stepMismatch,
            validationMessage: input.validationMessage,
          };
        });
      const expectNoErrors = async () => {
        expect(
          (await page.locator('.field-error').allTextContents()).every(
            (text) => text.trim() === '',
          ),
        ).toBe(true);
      };

      let state: {
        value: string;
        valid: boolean;
        rangeUnderflow: boolean;
        rangeOverflow: boolean;
        stepMismatch: boolean;
        validationMessage: string;
      };

      await test.step("Navigate to /form_validation, fill valid username 'abc', email 'a@b.com', password 'password1', check #terms, fill #a...", async () => {
        await page.goto('/form_validation');
        await fillValidFields('17');
        await submit.click();

        // expect: #age validity.rangeUnderflow is true and validity.valid is false.
        state = await ageState();
        expect(state.rangeUnderflow).toBe(true);
        expect(state.valid).toBe(false);

        // expect: #age validationMessage is 'Value must be greater than or equal to 18.' and document.activeElement is #age.
        expect(state.validationMessage).toBe('Value must be greater than or equal to 18.');
        await expect(age).toBeFocused();

        // expect: #result remains empty and no .field-error text appears.
        await expect(result).toHaveText('');
        await expectNoErrors();
      });

      await test.step("Navigate to /form_validation again with the same valid fields, fill #age with '121' and click 'Create account'.", async () => {
        await page.goto('/form_validation');
        await fillValidFields('121');
        await submit.click();

        // expect: #age validity.rangeOverflow is true and validity.valid is false.
        state = await ageState();
        expect(state.rangeOverflow).toBe(true);
        expect(state.valid).toBe(false);

        // expect: #age validationMessage is 'Value must be less than or equal to 120.' and document.activeElement is #age.
        expect(state.validationMessage).toBe('Value must be less than or equal to 120.');
        await expect(age).toBeFocused();

        // expect: #result remains empty.
        await expect(result).toHaveText('');
      });

      await test.step("Navigate to /form_validation again, fill the same valid fields plus #age '18.5'.", async () => {
        await page.goto('/form_validation');
        await fillValidFields('18.5');

        // expect: #age value is '18.5', validity.stepMismatch is true and validity.valid is false.
        state = await ageState();
        expect(state.value).toBe('18.5');
        expect(state.stepMismatch).toBe(true);
        expect(state.valid).toBe(false);

        // expect: #age validationMessage is 'Please enter a valid value. The two nearest valid values are 18 and 19.'.
        expect(state.validationMessage).toBe(
          'Please enter a valid value. The two nearest valid values are 18 and 19.',
        );
      });

      await test.step("Navigate to /form_validation again and type 'abc' into #age with pressSequentially.", async () => {
        await page.goto('/form_validation');
        await age.pressSequentially('abc');

        // expect: #age value remains empty (non-numeric characters are ignored) and validity.valid is true.
        state = await ageState();
        expect(state.value).toBe('');
        expect(state.valid).toBe(true);
      });

      await test.step("Navigate to /form_validation with the valid fields and #age '18', then submit.", async () => {
        await page.goto('/form_validation');
        await fillValidFields('18');
        await submit.click();

        // expect: #age is valid and #result becomes 'Account created for abc'.
        state = await ageState();
        expect(state.valid).toBe(true);
        await expect(result).toHaveText('Account created for abc');
      });

      await test.step("Repeat with a fresh page and #age '120', then submit; then repeat with a fresh page and #age empty, then submit.", async () => {
        await page.goto('/form_validation');
        await fillValidFields('120');
        await submit.click();

        // expect: #age '120' is valid and submission shows 'Account created for abc'.
        state = await ageState();
        expect(state.valid).toBe(true);
        await expect(result).toHaveText('Account created for abc');

        // expect: Empty optional #age is valid and submission shows 'Account created for abc'.
        await page.goto('/form_validation');
        await fillValidFields();
        await submit.click();
        state = await ageState();
        expect(state.value).toBe('');
        expect(state.valid).toBe(true);
        await expect(result).toHaveText('Account created for abc');

        // expect: No .field-error text and no aria-invalid attributes appear in either case.
        await expectNoErrors();
        await expect(page.locator('[aria-invalid]')).toHaveCount(0);
      });
    });
  });
});

// From email-website-format.spec.ts
test.describe('email-website-format', () => {
  test.describe('Client-side validation', () => {
    test('@regression Email and optional website format validation', async ({ page }) => {
      const submit = page.getByRole('button', { name: 'Create account' });
      const result = page.locator('#result');

      await test.step("Navigate to /form_validation, fill #username 'abc', #email 'not-an-email', #password 'password1', check #terms and cl...", async () => {
        await page.goto('/form_validation');
        await page.locator('#username').fill('abc');
        await page.locator('#email').fill('not-an-email');
        await page.locator('#password').fill('password1');
        await page.locator('#terms').check();
        await submit.click();

        // expect: #email validity.typeMismatch is true and validity.valid is false.
        const emailState = await page.locator('#email').evaluate((el) => {
          const input = el as HTMLInputElement;
          return {
            typeMismatch: input.validity.typeMismatch,
            valid: input.validity.valid,
            message: input.validationMessage,
          };
        });
        expect(emailState.typeMismatch).toBe(true);
        expect(emailState.valid).toBe(false);

        // expect: #email validationMessage mentions that an '@' is missing.
        expect(emailState.message).toContain('@');
        expect(emailState.message.toLowerCase()).toContain('missing');

        // expect: document.activeElement is #email and #email is the only invalid field.
        await expect(page.locator('#email')).toBeFocused();
        expect(
          await page.locator('#signup :invalid').evaluateAll((els) => els.map((el) => el.id)),
        ).toEqual(['email']);

        // expect: #result remains empty and all .field-error spans remain empty.
        await expect(result).toHaveText('');
        expect(
          (await page.locator('.field-error').allTextContents()).every(
            (text) => text.trim() === '',
          ),
        ).toBe(true);
      });

      await test.step("Navigate to /form_validation again, fill #username 'abc', #email 'a@b.com', #website 'notaurl', #password 'password1'...", async () => {
        await page.goto('/form_validation');
        await page.locator('#username').fill('abc');
        await page.locator('#email').fill('a@b.com');
        await page.locator('#website').fill('notaurl');
        await page.locator('#password').fill('password1');
        await page.locator('#terms').check();
        await submit.click();

        // expect: #website validity.typeMismatch is true and validity.valid is false.
        const websiteState = await page.locator('#website').evaluate((el) => {
          const input = el as HTMLInputElement;
          return {
            typeMismatch: input.validity.typeMismatch,
            valid: input.validity.valid,
            message: input.validationMessage,
          };
        });
        expect(websiteState.typeMismatch).toBe(true);
        expect(websiteState.valid).toBe(false);

        // expect: #website validationMessage is 'Please enter a URL.'.
        expect(websiteState.message).toBe('Please enter a URL.');

        // expect: document.activeElement is #website, #result remains empty and no .field-error text appears.
        await expect(page.locator('#website')).toBeFocused();
        await expect(result).toHaveText('');
        expect(
          (await page.locator('.field-error').allTextContents()).every(
            (text) => text.trim() === '',
          ),
        ).toBe(true);
      });

      await test.step("Navigate to /form_validation again, fill #username 'abc', #email 'a@b.com', leave optional #website and #age empty, f...", async () => {
        await page.goto('/form_validation');
        await page.locator('#username').fill('abc');
        await page.locator('#email').fill('a@b.com');
        await page.locator('#password').fill('password1');
        await page.locator('#terms').check();
        await submit.click();

        // expect: The form submits and #result becomes 'Account created for abc'.
        await expect(result).toHaveText('Account created for abc');

        // expect: No field is invalid and no .field-error text appears.
        await expect(page.locator('#signup :invalid')).toHaveCount(0);
        expect(
          (await page.locator('.field-error').allTextContents()).every(
            (text) => text.trim() === '',
          ),
        ).toBe(true);
      });
    });
  });
});

// From empty-submit.spec.ts
test.describe('empty-submit', () => {
  test.describe('Client-side validation', () => {
    test('@regression Empty submit is blocked by native validation at the first required field', async ({
      page,
    }) => {
      let submit: import('@playwright/test').Locator;

      await test.step("Navigate to /form_validation and click 'Create account' with every field empty.", async () => {
        await page.goto('/form_validation');
        submit = page.getByRole('button', { name: 'Create account' });
        await submit.click();

        // expect: URL remains https://the-internet.herokuapp.com/form_validation.
        await expect(page).toHaveURL('/form_validation');

        // expect: document.activeElement is #username.
        await expect(page.locator('#username')).toBeFocused();

        // expect: #signup :invalid matches exactly username, email, password and terms.
        expect(
          await page.locator('#signup :invalid').evaluateAll((els) => els.map((el) => el.id)),
        ).toEqual(['username', 'email', 'password', 'terms']);

        // expect: #username, #email and #password validationMessage is 'Please fill out this field.' and #terms validationMessage is 'Please check this box if you want to proceed.'.
        for (const id of ['username', 'email', 'password']) {
          expect(
            await page
              .locator('#' + id)
              .evaluate((el) => (el as HTMLInputElement).validationMessage),
          ).toBe('Please fill out this field.');
        }
        expect(
          await page.locator('#terms').evaluate((el) => (el as HTMLInputElement).validationMessage),
        ).toBe('Please check this box if you want to proceed.');

        // expect: #age and #website are valid (optional).
        const validity = await page.evaluate(() => {
          const age = document.querySelector('#age') as HTMLInputElement;
          const website = document.querySelector('#website') as HTMLInputElement;
          return { age: age.validity.valid, website: website.validity.valid };
        });
        expect(validity.age).toBe(true);
        expect(validity.website).toBe(true);
      });

      await test.step('Inspect the result and error areas.', async () => {
        // expect: #result remains empty (the submit handler never ran).
        await expect(page.locator('#result')).toHaveText('');

        // expect: All .field-error spans remain empty with display 'none'.
        const errors = await page.locator('.field-error').evaluateAll((els) =>
          els.map((el) => ({
            text: el.textContent?.trim(),
            display: getComputedStyle(el).display,
          })),
        );
        expect(errors).toHaveLength(6);
        for (const error of errors) {
          expect(error.text).toBe('');
          expect(error.display).toBe('none');
        }

        // expect: No input has aria-invalid and the 'Create account' button remains enabled.
        await expect(page.locator('[aria-invalid]')).toHaveCount(0);
        await expect(submit).toBeEnabled();
      });
    });
  });
});

// From in-flight-and-enter.spec.ts
test.describe('in-flight-and-enter', () => {
  test.describe('Server-side validation and submission', () => {
    test('@regression In-flight request state and Enter-key submission', async ({ page }) => {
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
          (await page.locator('.field-error').allTextContents()).every(
            (text) => text.trim() === '',
          ),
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
});

// From initial-state.spec.ts
test.describe('initial-state', () => {
  test.describe('Client-side validation', () => {
    test('@regression Initial form state and field attributes', async ({ page }) => {
      let username: import('@playwright/test').Locator;
      let email: import('@playwright/test').Locator;
      let age: import('@playwright/test').Locator;
      let website: import('@playwright/test').Locator;
      let password: import('@playwright/test').Locator;
      let terms: import('@playwright/test').Locator;

      await test.step('Navigate to https://the-internet.herokuapp.com/form_validation.', async () => {
        await page.goto('/form_validation');

        // expect: Page title is 'The Internet' and heading level 3 'Form Validation' is visible.
        await expect(page).toHaveTitle('The Internet');
        await expect(
          page.getByRole('heading', { name: 'Form Validation', level: 3 }),
        ).toBeVisible();

        // expect: An explanatory paragraph mentions browser checks and that usernames 'tomsmith' and 'admin' are taken.
        const paragraph = page.locator('.example p').first();
        await expect(paragraph).toBeVisible();
        await expect(paragraph).toContainText('browser checks');
        await expect(paragraph).toContainText('tomsmith');
        await expect(paragraph).toContainText('admin');
        await expect(paragraph).toContainText('taken');
      });

      await test.step('Inspect form#signup and its inputs.', async () => {
        const form = page.locator('form#signup');

        // expect: form#signup has action '/form_validation' and method 'post'.
        await expect(form).toHaveAttribute('action', '/form_validation');
        await expect(form).toHaveAttribute('method', 'post');

        // expect: #username is type 'text' with required=true, minlength '3', maxlength '20', pattern '[a-z0-9]+' and is empty.
        username = page.locator('#username');
        await expect(username).toHaveAttribute('type', 'text');
        await expect(username).toHaveAttribute('required', '');
        await expect(username).toHaveAttribute('minlength', '3');
        await expect(username).toHaveAttribute('maxlength', '20');
        await expect(username).toHaveAttribute('pattern', '[a-z0-9]+');
        await expect(username).toHaveValue('');
        expect(await username.evaluate((el) => (el as HTMLInputElement).required)).toBe(true);

        // expect: #email is type 'email' with required=true and is empty.
        email = page.locator('#email');
        await expect(email).toHaveAttribute('type', 'email');
        await expect(email).toHaveAttribute('required', '');
        await expect(email).toHaveValue('');
        expect(await email.evaluate((el) => (el as HTMLInputElement).required)).toBe(true);

        // expect: #age is type 'number' with min '18', max '120', not required and empty.
        age = page.locator('#age');
        await expect(age).toHaveAttribute('type', 'number');
        await expect(age).toHaveAttribute('min', '18');
        await expect(age).toHaveAttribute('max', '120');
        await expect(age).toHaveValue('');
        expect(await age.evaluate((el) => (el as HTMLInputElement).required)).toBe(false);

        // expect: #website is type 'url', not required, empty, with placeholder 'https://'.
        website = page.locator('#website');
        await expect(website).toHaveAttribute('type', 'url');
        await expect(website).toHaveValue('');
        await expect(website).toHaveAttribute('placeholder', 'https://');
        expect(await website.evaluate((el) => (el as HTMLInputElement).required)).toBe(false);

        // expect: #password is type 'password' with required=true, minlength '8' and is empty.
        password = page.locator('#password');
        await expect(password).toHaveAttribute('type', 'password');
        await expect(password).toHaveAttribute('required', '');
        await expect(password).toHaveAttribute('minlength', '8');
        await expect(password).toHaveValue('');
        expect(await password.evaluate((el) => (el as HTMLInputElement).required)).toBe(true);

        // expect: #terms is type 'checkbox', required=true and unchecked.
        terms = page.locator('#terms');
        await expect(terms).toHaveAttribute('type', 'checkbox');
        await expect(terms).toHaveAttribute('required', '');
        await expect(terms).not.toBeChecked();
        expect(await terms.evaluate((el) => (el as HTMLInputElement).required)).toBe(true);

        // expect: The labels 'Username (lowercase letters and digits, 3 to 20)', 'Email', 'Age (18 to 120)', 'Website (optional)', 'Password (at least 8 characters)' and 'I accept the terms' are visible.
        for (const labelText of [
          'Username (lowercase letters and digits, 3 to 20)',
          'Email',
          'Age (18 to 120)',
          'Website (optional)',
          'Password (at least 8 characters)',
          'I accept the terms',
        ]) {
          await expect(page.getByText(labelText, { exact: true })).toBeVisible();
        }
      });

      await test.step('Inspect the error and result elements.', async () => {
        // expect: All six spans .field-error (#username-error, #email-error, #age-error, #website-error, #password-error, #terms-error) exist with empty text and computed display 'none'.
        const errorIds = [
          'username-error',
          'email-error',
          'age-error',
          'website-error',
          'password-error',
          'terms-error',
        ];
        await expect(page.locator('.field-error')).toHaveCount(6);
        for (const id of errorIds) {
          const errorSpan = page.locator('#' + id);
          await expect(errorSpan).toHaveCount(1);
          await expect(errorSpan).toHaveText('');
          expect(await errorSpan.evaluate((el) => getComputedStyle(el).display)).toBe('none');
        }

        // expect: #result has role 'status' and is empty.
        const result = page.locator('#result');
        await expect(result).toHaveAttribute('role', 'status');
        await expect(result).toHaveText('');

        // expect: No input has an aria-invalid attribute.
        await expect(page.locator('[aria-invalid]')).toHaveCount(0);

        // expect: A visible submit button 'Create account' exists and is enabled.
        const submit = page.getByRole('button', { name: 'Create account' });
        await expect(submit).toBeVisible();
        await expect(submit).toBeEnabled();

        // expect: Native validity is invalid (valueMissing) for #username, #email, #password and #terms, and valid for #age and #website.
        const validity = await page.evaluate(() => {
          const ids = ['username', 'email', 'age', 'website', 'password', 'terms'];
          return Object.fromEntries(
            ids.map((id) => {
              const input = document.getElementById(id) as HTMLInputElement;
              return [
                id,
                { valid: input.validity.valid, valueMissing: input.validity.valueMissing },
              ];
            }),
          );
        });
        expect(validity.username).toEqual({ valid: false, valueMissing: true });
        expect(validity.email).toEqual({ valid: false, valueMissing: true });
        expect(validity.password).toEqual({ valid: false, valueMissing: true });
        expect(validity.terms).toEqual({ valid: false, valueMissing: true });
        expect(validity.age).toEqual({ valid: true, valueMissing: false });
        expect(validity.website).toEqual({ valid: true, valueMissing: false });
      });
    });
  });
});

// From required-combinations.spec.ts
test.describe('required-combinations', () => {
  test.describe('Client-side validation', () => {
    test('@regression Password, terms and required-field combinations', async ({ page }) => {
      const result = page.locator('#result');
      const submit = page.getByRole('button', { name: 'Create account' });
      const password = page.locator('#password');
      const terms = page.locator('#terms');
      const invalidIds = () =>
        page.locator('#signup :invalid').evaluateAll((els) => els.map((el) => el.id));
      const expectNoErrors = async () => {
        await expect(result).toHaveText('');
        expect(
          (await page.locator('.field-error').allTextContents()).every(
            (text) => text.trim() === '',
          ),
        ).toBe(true);
      };

      await test.step("Navigate to /form_validation, fill valid username 'abc', email 'a@b.com', age '30', website 'https://example.com', fi...", async () => {
        await page.goto('/form_validation');
        await page.locator('#username').fill('abc');
        await page.locator('#email').fill('a@b.com');
        await page.locator('#age').fill('30');
        await page.locator('#website').fill('https://example.com');
        await password.fill('1234567');
        await terms.check();
        await submit.click();

        // expect: #password validity.tooShort is true and validity.valid is false.
        const passwordState = await password.evaluate((el) => {
          const input = el as HTMLInputElement;
          return {
            tooShort: input.validity.tooShort,
            valid: input.validity.valid,
            message: input.validationMessage,
          };
        });
        expect(passwordState.tooShort).toBe(true);
        expect(passwordState.valid).toBe(false);

        // expect: #password validationMessage is 'Please lengthen this text to 8 characters or more (you are currently using 7 characters).'.
        expect(passwordState.message).toBe(
          'Please lengthen this text to 8 characters or more (you are currently using 7 characters).',
        );

        // expect: document.activeElement is #password, #result remains empty and no .field-error text appears.
        await expect(password).toBeFocused();
        await expectNoErrors();
      });

      await test.step("Navigate to /form_validation again, fill the same valid fields with #password 'password1' but leave #terms unchecked,...", async () => {
        await page.goto('/form_validation');
        await page.locator('#username').fill('abc');
        await page.locator('#email').fill('a@b.com');
        await page.locator('#age').fill('30');
        await page.locator('#website').fill('https://example.com');
        await password.fill('password1');
        await submit.click();

        // expect: #terms validity.valueMissing is true and validationMessage is 'Please check this box if you want to proceed.'.
        const termsState = await terms.evaluate((el) => {
          const input = el as HTMLInputElement;
          return {
            valueMissing: input.validity.valueMissing,
            message: input.validationMessage,
          };
        });
        expect(termsState.valueMissing).toBe(true);
        expect(termsState.message).toBe('Please check this box if you want to proceed.');

        // expect: document.activeElement is #terms, #result remains empty and no .field-error text appears.
        await expect(terms).toBeFocused();
        await expectNoErrors();
      });

      await test.step("Navigate to /form_validation again, fill only #username 'abc' and click 'Create account'.", async () => {
        await page.goto('/form_validation');
        await page.locator('#username').fill('abc');
        await submit.click();

        // expect: #signup :invalid matches exactly email, password and terms.
        expect(await invalidIds()).toEqual(['email', 'password', 'terms']);

        // expect: document.activeElement is #email and #result remains empty.
        await expect(page.locator('#email')).toBeFocused();
        await expect(result).toHaveText('');
      });

      await test.step("Fill #password 'password1' (leaving email and terms empty) and click 'Create account'.", async () => {
        await password.fill('password1');
        await submit.click();

        // expect: #signup :invalid matches exactly email and terms.
        expect(await invalidIds()).toEqual(['email', 'terms']);

        // expect: document.activeElement is #email and #result remains empty.
        await expect(page.locator('#email')).toBeFocused();
        await expect(result).toHaveText('');
      });

      await test.step("Fill #email 'a@b.com' (leaving terms unchecked) and click 'Create account'.", async () => {
        await page.locator('#email').fill('a@b.com');
        await submit.click();

        // expect: #signup :invalid matches exactly terms.
        expect(await invalidIds()).toEqual(['terms']);

        // expect: document.activeElement is #terms and #result remains empty.
        await expect(terms).toBeFocused();
        await expect(result).toHaveText('');
      });

      await test.step("Click the label 'I accept the terms' and then click 'Create account'.", async () => {
        await page.locator('label[for="terms"]').click();

        // expect: Clicking the label checks #terms (checked=true).
        await expect(terms).toBeChecked();

        await submit.click();

        // expect: The form submits and #result becomes 'Account created for abc'.
        await expect(result).toHaveText('Account created for abc');

        // expect: No .field-error text and no aria-invalid attributes remain.
        expect(
          (await page.locator('.field-error').allTextContents()).every(
            (text) => text.trim() === '',
          ),
        ).toBe(true);
        await expect(page.locator('[aria-invalid]')).toHaveCount(0);
      });
    });
  });
});

// From server-api-rules.spec.ts
test.describe('server-api-rules', () => {
  test.describe('Server-side validation and submission', () => {
    test('@regression Server-side API rules when browser validation is bypassed', async ({
      request,
    }) => {
      const validFields = {
        username: 'alice123',
        email: 'alice@example.com',
        age: '30',
        website: 'https://example.com',
        password: 'password1',
        terms: 'on',
      };

      await test.step("Send a direct URL-encoded POST to /form_validation with valid fields (username 'alice123', email 'alice@example.com',...", async () => {
        const successResponse = await request.post('/form_validation', { form: validFields });

        // expect: Response status is 200.
        expect(successResponse.status()).toBe(200);

        // expect: Response JSON is {"message":"Account created for alice123"}.
        expect(await successResponse.json()).toEqual({ message: 'Account created for alice123' });
      });

      await test.step("Send direct POSTs for server-rejected cases: username 'tomsmith'; missing username; missing email; password '1234567'...", async () => {
        const takenResponse = await request.post('/form_validation', {
          form: { ...validFields, username: 'tomsmith' },
        });
        const missingUsernameResponse = await request.post('/form_validation', {
          form: {
            email: 'alice@example.com',
            age: '30',
            website: 'https://example.com',
            password: 'password1',
            terms: 'on',
          },
        });
        const missingEmailResponse = await request.post('/form_validation', {
          form: {
            username: 'alice123',
            age: '30',
            website: 'https://example.com',
            password: 'password1',
            terms: 'on',
          },
        });
        const shortPasswordResponse = await request.post('/form_validation', {
          form: { ...validFields, password: '1234567' },
        });
        const noTermsResponse = await request.post('/form_validation', {
          form: {
            username: 'alice123',
            email: 'alice@example.com',
            age: '30',
            website: 'https://example.com',
            password: 'password1',
          },
        });

        // expect: Each response status is 422.
        for (const response of [
          takenResponse,
          missingUsernameResponse,
          missingEmailResponse,
          shortPasswordResponse,
          noTermsResponse,
        ]) {
          expect(response.status()).toBe(422);
        }

        // expect: Taken username returns {"errors":{"username":"Username is already taken"}}.
        expect(await takenResponse.json()).toEqual({
          errors: { username: 'Username is already taken' },
        });

        // expect: Missing username returns {"errors":{"username":"Username is required"}} and missing email returns {"errors":{"email":"Email is required"}}.
        expect(await missingUsernameResponse.json()).toEqual({
          errors: { username: 'Username is required' },
        });
        expect(await missingEmailResponse.json()).toEqual({
          errors: { email: 'Email is required' },
        });

        // expect: Short password returns {"errors":{"password":"Password must be at least 8 characters"}}.
        expect(await shortPasswordResponse.json()).toEqual({
          errors: { password: 'Password must be at least 8 characters' },
        });

        // expect: Missing terms returns {"errors":{"terms":"You must accept the terms"}}.
        expect(await noTermsResponse.json()).toEqual({
          errors: { terms: 'You must accept the terms' },
        });
      });

      await test.step("Send a direct POST with values the browser would reject: username 'a' (too short), email 'not-an-email', age '17', we...", async () => {
        const bypassResponse = await request.post('/form_validation', {
          form: {
            username: 'a',
            email: 'not-an-email',
            age: '17',
            website: 'nope',
            password: 'password1',
            terms: 'on',
          },
        });

        // expect: Response status is 200 and JSON message is {"message":"Account created for a"} (the server does not repeat the browser format/range checks).
        expect(bypassResponse.status()).toBe(200);
        expect(await bypassResponse.json()).toEqual({ message: 'Account created for a' });
      });

      await test.step("Send a direct POST with a whitespace-only username ' ', valid email 'a@b.com', password 'password1' and terms 'on'.", async () => {
        const whitespaceResponse = await request.post('/form_validation', {
          form: {
            username: '   ',
            email: 'a@b.com',
            password: 'password1',
            terms: 'on',
          },
        });

        // expect: Response status is 422 with {"errors":{"username":"Username is required"}} (whitespace-only username is treated as missing).
        expect(whitespaceResponse.status()).toBe(422);
        expect(await whitespaceResponse.json()).toEqual({
          errors: { username: 'Username is required' },
        });
      });
    });
  });
});

// From success-and-reload.spec.ts
test.describe('success-and-reload', () => {
  test.describe('Server-side validation and submission', () => {
    test('@regression Successful submission, repeated submission and reload reset', async ({
      page,
    }) => {
      const result = page.locator('#result');
      const submit = page.getByRole('button', { name: 'Create account' });
      const expectNoErrorText = async () => {
        const errors = await page.locator('.field-error').evaluateAll((els) =>
          els.map((el) => ({
            text: el.textContent?.trim(),
            display: getComputedStyle(el).display,
          })),
        );
        expect(errors).toHaveLength(6);
        for (const error of errors) {
          expect(error.text).toBe('');
        }
      };

      let username: import('@playwright/test').Locator;

      await test.step("Navigate to /form_validation, fill #username 'alice123', #email 'alice@example.com', #age '30', #website 'https://exa...", async () => {
        await page.goto('/form_validation');
        username = page.locator('#username');
        await username.fill('alice123');
        await page.locator('#email').fill('alice@example.com');
        await page.locator('#age').fill('30');
        await page.locator('#website').fill('https://example.com');
        await page.locator('#password').fill('password1');
        await page.locator('#terms').check();

        // expect: All fields have their entered values and #terms is checked.
        await expect(username).toHaveValue('alice123');
        await expect(page.locator('#email')).toHaveValue('alice@example.com');
        await expect(page.locator('#age')).toHaveValue('30');
        await expect(page.locator('#website')).toHaveValue('https://example.com');
        await expect(page.locator('#password')).toHaveValue('password1');
        await expect(page.locator('#terms')).toBeChecked();
      });

      await test.step("Click 'Create account'.", async () => {
        await submit.click();

        // expect: #result shows 'Account created for alice123' (the status region is updated without navigation).
        await expect(result).toHaveText('Account created for alice123');

        // expect: URL remains https://the-internet.herokuapp.com/form_validation.
        await expect(page).toHaveURL('/form_validation');

        // expect: No .field-error span has text and no input has aria-invalid.
        await expectNoErrorText();
        await expect(page.locator('[aria-invalid]')).toHaveCount(0);

        // expect: All entered values are retained in the form and the submit button is enabled.
        await expect(username).toHaveValue('alice123');
        await expect(page.locator('#email')).toHaveValue('alice@example.com');
        await expect(page.locator('#age')).toHaveValue('30');
        await expect(page.locator('#website')).toHaveValue('https://example.com');
        await expect(page.locator('#password')).toHaveValue('password1');
        await expect(page.locator('#terms')).toBeChecked();
        await expect(submit).toBeEnabled();
      });

      await test.step("Change #username to 'bob123' and click 'Create account' again.", async () => {
        await username.fill('bob123');
        await submit.click();

        // expect: #result updates to 'Account created for bob123'.
        await expect(result).toHaveText('Account created for bob123');

        // expect: No error text appears and the other field values are unchanged.
        await expectNoErrorText();
        await expect(page.locator('#email')).toHaveValue('alice@example.com');
        await expect(page.locator('#age')).toHaveValue('30');
        await expect(page.locator('#website')).toHaveValue('https://example.com');
        await expect(page.locator('#password')).toHaveValue('password1');
        await expect(page.locator('#terms')).toBeChecked();
      });

      await test.step('Reload the page (page.reload()).', async () => {
        await page.reload();

        // expect: All inputs are empty (#terms unchecked).
        await expect(page.locator('#username')).toHaveValue('');
        await expect(page.locator('#email')).toHaveValue('');
        await expect(page.locator('#age')).toHaveValue('');
        await expect(page.locator('#website')).toHaveValue('');
        await expect(page.locator('#password')).toHaveValue('');
        await expect(page.locator('#terms')).not.toBeChecked();

        // expect: #result is empty.
        await expect(page.locator('#result')).toHaveText('');

        // expect: All .field-error spans are empty and hidden, and no input has aria-invalid.
        const errors = await page.locator('.field-error').evaluateAll((els) =>
          els.map((el) => ({
            text: el.textContent?.trim(),
            display: getComputedStyle(el).display,
          })),
        );
        expect(errors).toHaveLength(6);
        for (const error of errors) {
          expect(error.text).toBe('');
          expect(error.display).toBe('none');
        }
        await expect(page.locator('[aria-invalid]')).toHaveCount(0);
        await expect(submit).toBeEnabled();
      });
    });
  });
});

// From taken-username.spec.ts
test.describe('taken-username', () => {
  test.describe('Server-side validation and submission', () => {
    test('@regression Taken usernames are rejected by the server and fixing the username succeeds', async ({
      page,
    }) => {
      const result = page.locator('#result');
      const submit = page.getByRole('button', { name: 'Create account' });
      const username = page.locator('#username');
      const usernameError = page.locator('#username-error');
      const fillValidFields = async (usernameValue: string) => {
        await username.fill(usernameValue);
        await page.locator('#email').fill('a@b.com');
        await page.locator('#age').fill('30');
        await page.locator('#website').fill('https://example.com');
        await page.locator('#password').fill('password1');
        await page.locator('#terms').check();
      };
      const errorStates = () =>
        page.locator('.field-error').evaluateAll((els) =>
          els.map((el) => ({
            id: el.id,
            text: el.textContent?.trim(),
            display: getComputedStyle(el).display,
          })),
        );

      await test.step("Navigate to /form_validation, fill valid values with #username 'tomsmith' (email 'a@b.com', age '30', website 'https:...", async () => {
        await page.goto('/form_validation');
        await fillValidFields('tomsmith');
        await submit.click();

        // expect: URL remains https://the-internet.herokuapp.com/form_validation.
        await expect(page).toHaveURL('/form_validation');

        // expect: #result shows 'Please fix the errors below'.
        await expect(result).toHaveText('Please fix the errors below');

        // expect: #username-error is visible (display 'block') with text 'Username is already taken'; all other .field-error spans remain empty and hidden.
        await expect(usernameError).toBeVisible();
        await expect(usernameError).toHaveText('Username is already taken');
        expect(await usernameError.evaluate((el) => getComputedStyle(el).display)).toBe('block');
        const states = await errorStates();
        expect(states).toHaveLength(6);
        for (const state of states) {
          if (state.id === 'username-error') {
            expect(state.text).toBe('Username is already taken');
          } else {
            expect(state.text).toBe('');
            expect(state.display).toBe('none');
          }
        }

        // expect: #username has aria-invalid='true' and no other input has aria-invalid.
        await expect(username).toHaveAttribute('aria-invalid', 'true');
        expect(
          await page.locator('[aria-invalid]').evaluateAll((els) => els.map((el) => el.id)),
        ).toEqual(['username']);

        // expect: The entered values remain in the form and the submit button is enabled.
        await expect(username).toHaveValue('tomsmith');
        await expect(page.locator('#email')).toHaveValue('a@b.com');
        await expect(page.locator('#age')).toHaveValue('30');
        await expect(page.locator('#website')).toHaveValue('https://example.com');
        await expect(page.locator('#password')).toHaveValue('password1');
        await expect(page.locator('#terms')).toBeChecked();
        await expect(submit).toBeEnabled();
      });

      await test.step("Change #username to 'freshuser' and click 'Create account'.", async () => {
        await username.fill('freshuser');
        await submit.click();

        // expect: #result becomes 'Account created for freshuser'.
        await expect(result).toHaveText('Account created for freshuser');

        // expect: #username-error is empty and hidden again, and no input has aria-invalid.
        await expect(usernameError).toHaveText('');
        await expect
          .poll(() => usernameError.evaluate((el) => getComputedStyle(el).display))
          .toBe('none');
        await expect(page.locator('[aria-invalid]')).toHaveCount(0);
      });

      await test.step("Navigate to /form_validation in a fresh state, fill valid values with #username 'admin' and click 'Create account'.", async () => {
        await page.goto('/form_validation');
        await fillValidFields('admin');
        await submit.click();

        // expect: #result shows 'Please fix the errors below'.
        await expect(result).toHaveText('Please fix the errors below');

        // expect: #username-error is visible with text 'Username is already taken' and #username has aria-invalid='true'.
        await expect(usernameError).toBeVisible();
        await expect(usernameError).toHaveText('Username is already taken');
        await expect(username).toHaveAttribute('aria-invalid', 'true');

        // expect: #username value remains 'admin' and no navigation occurs.
        await expect(username).toHaveValue('admin');
        await expect(page).toHaveURL('/form_validation');
      });
    });
  });
});

// From username-rules.spec.ts
test.describe('username-rules', () => {
  test.describe('Client-side validation', () => {
    test('@regression Username format rules and maximum length', async ({ page }) => {
      const username = page.locator('#username');
      const submit = page.getByRole('button', { name: 'Create account' });
      const usernameState = () =>
        username.evaluate((el) => {
          const input = el as HTMLInputElement;
          return {
            value: input.value,
            valid: input.validity.valid,
            tooShort: input.validity.tooShort,
            tooLong: input.validity.tooLong,
            patternMismatch: input.validity.patternMismatch,
            validationMessage: input.validationMessage,
          };
        });
      const expectNoErrors = async () => {
        await expect(page.locator('#result')).toHaveText('');
        const errors = await page.locator('.field-error').allTextContents();
        expect(errors.every((text) => text.trim() === '')).toBe(true);
      };

      let state: {
        value: string;
        valid: boolean;
        tooShort: boolean;
        tooLong: boolean;
        patternMismatch: boolean;
        validationMessage: string;
      };

      await test.step("Navigate to /form_validation, fill all other fields with valid values (#email 'a@b.com', #password 'password1', check...", async () => {
        await page.goto('/form_validation');
        await page.locator('#email').fill('a@b.com');
        await page.locator('#password').fill('password1');
        await page.locator('#terms').check();
        await username.fill('AB');
        await submit.click();

        // expect: #username validity.valid is false and validity.tooShort is true.
        state = await usernameState();
        expect(state.valid).toBe(false);
        expect(state.tooShort).toBe(true);

        // expect: #username validationMessage is 'Please match the requested format.' and focus moves to #username.
        expect(state.validationMessage).toBe('Please match the requested format.');
        await expect(username).toBeFocused();

        // expect: #username is the only invalid field, #result remains empty and no .field-error text appears.
        expect(
          await page.locator('#signup :invalid').evaluateAll((els) => els.map((el) => el.id)),
        ).toEqual(['username']);
        await expectNoErrors();
      });

      await test.step("Navigate to /form_validation again, fill #username with 'Abc' and click 'Create account'.", async () => {
        await page.goto('/form_validation');
        await username.fill('Abc');
        await submit.click();

        // expect: #username validity.patternMismatch is true and validity.valid is false.
        state = await usernameState();
        expect(state.patternMismatch).toBe(true);
        expect(state.valid).toBe(false);

        // expect: #username validationMessage is 'Please match the requested format.' and focus is on #username.
        expect(state.validationMessage).toBe('Please match the requested format.');
        await expect(username).toBeFocused();

        // expect: #result remains empty.
        await expect(page.locator('#result')).toHaveText('');
      });

      await test.step("Navigate to /form_validation again, fill #username with 'abc_def' and click 'Create account'.", async () => {
        await page.goto('/form_validation');
        await username.fill('abc_def');
        await submit.click();

        // expect: #username validity.patternMismatch is true and validationMessage is 'Please match the requested format.'.
        state = await usernameState();
        expect(state.patternMismatch).toBe(true);
        expect(state.validationMessage).toBe('Please match the requested format.');

        // expect: #result remains empty.
        await expect(page.locator('#result')).toHaveText('');
      });

      await test.step("Navigate to /form_validation again and fill #username with 25 'a' characters.", async () => {
        await page.goto('/form_validation');
        await username.fill('a'.repeat(25));

        // expect: #username value is truncated to 20 characters ('a' repeated 20 times).
        await expect(username).toHaveValue('a'.repeat(20));

        // expect: #username validity.valid is true and validity.tooLong is false.
        state = await usernameState();
        expect(state.valid).toBe(true);
        expect(state.tooLong).toBe(false);
      });

      await test.step("Clear #username and type 25 'b' characters with pressSequentially.", async () => {
        await username.fill('');
        await username.pressSequentially('b'.repeat(25));

        // expect: #username value length is 20 characters and validity.valid is true.
        state = await usernameState();
        expect(state.value).toBe('b'.repeat(20));
        expect(state.value).toHaveLength(20);
        expect(state.valid).toBe(true);
      });
    });
  });
});
