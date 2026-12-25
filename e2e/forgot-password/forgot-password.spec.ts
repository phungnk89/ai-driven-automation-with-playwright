// spec: specs/forgot-password.plan.md
// seed: e2e/seed.spec.ts

import { expect, test } from '../../fixtures/baseTest';

// From email-sent-navigation.spec.ts
test.describe('email-sent-navigation', () => {
  test.describe('Forgot Password form', () => {
    test('@regression Confirmation page is directly addressable and Back restores the form', async ({
      page,
    }) => {
      await test.step('Navigate directly to https://the-internet.herokuapp.com/email_sent.', async () => {
        await page.goto('/email_sent');

        // expect: URL ends with /email_sent.
        await expect(page).toHaveURL(/\/email_sent$/);

        // expect: #content shows exactly "Your e-mail's been sent!" with no heading, form or inputs.
        await expect(page.locator('#content')).toHaveText("Your e-mail's been sent!");
        await expect(page.locator('h1, h2, h3, h4, h5, h6')).toHaveCount(0);
        await expect(page.locator('form, input, textarea, select')).toHaveCount(0);

        // expect: #flash-messages is empty.
        await expect(page.locator('#flash-messages')).toHaveText('');
        await expect(page.locator('#flash')).toHaveCount(0);
      });

      await test.step("Navigate to /forgot_password, fill #email with 'enter@example.com' and click 'Retrieve password'.", async () => {
        await page.goto('/forgot_password');
        await page.locator('#email').fill('enter@example.com');
        await page.locator('#form_submit').click();

        // expect: URL becomes https://the-internet.herokuapp.com/email_sent and the confirmation message is visible.
        await expect(page).toHaveURL('/email_sent');
        await expect(page.getByText("Your e-mail's been sent!")).toBeVisible();
      });

      await test.step('Use browser Back (page.goBack()).', async () => {
        await page.goBack();

        // expect: URL returns to https://the-internet.herokuapp.com/forgot_password.
        await expect(page).toHaveURL('/forgot_password');

        // expect: Heading 'Forgot Password', #email and the 'Retrieve password' button are visible again.
        await expect(
          page.getByRole('heading', { name: 'Forgot Password', level: 2 }),
        ).toBeVisible();
        await expect(page.locator('#email')).toBeVisible();
        await expect(page.getByRole('button', { name: 'Retrieve password' })).toBeVisible();

        // expect: In Chromium, #email retains the previously typed value 'enter@example.com' (form value restoration on history navigation).
        await expect(page.locator('#email')).toHaveValue('enter@example.com');
      });
    });
  });
});

// From empty-email.spec.ts
test.describe('empty-email', () => {
  test.describe('Forgot Password form', () => {
    test('@regression Empty email is accepted and shows the confirmation page', async ({
      page,
    }) => {
      await test.step('Navigate to /forgot_password and leave #email empty.', async () => {
        await page.goto('/forgot_password');
        const email = page.locator('#email');

        // expect: #email value is '' and #email validity.valid is true (no required constraint).
        await expect(email).toHaveValue('');
        const validity = await email.evaluate((el) => {
          const input = el as HTMLInputElement;
          return { valid: input.validity.valid, valueMissing: input.validity.valueMissing };
        });
        expect(validity.valid).toBe(true);
        expect(validity.valueMissing).toBe(false);
      });

      await test.step("Click the 'Retrieve password' button without entering anything.", async () => {
        await page.locator('#form_submit').click();

        // expect: The browser does not block submission and URL becomes https://the-internet.herokuapp.com/email_sent.
        await expect(page).toHaveURL('/email_sent');

        // expect: #content shows exactly "Your e-mail's been sent!".
        await expect(page.locator('#content')).toHaveText("Your e-mail's been sent!");

        // expect: No heading and no input elements are present on the page.
        await expect(page.locator('h1, h2, h3, h4, h5, h6')).toHaveCount(0);
        await expect(page.locator('input')).toHaveCount(0);
      });
    });
  });
});

// From initial-state.spec.ts
test.describe('initial-state', () => {
  test.describe('Forgot Password form', () => {
    test('@regression Initial page state', async ({ page }) => {
      await test.step('Navigate to https://the-internet.herokuapp.com/forgot_password.', async () => {
        await page.goto('/forgot_password');

        // expect: Page title is 'The Internet' and URL ends with /forgot_password.
        await expect(page).toHaveTitle('The Internet');
        await expect(page).toHaveURL(/\/forgot_password$/);

        // expect: Heading level 2 'Forgot Password' is visible inside #content.
        const content = page.locator('#content');
        const heading = content.getByRole('heading', { name: 'Forgot Password', level: 2 });
        await expect(heading).toBeVisible();
      });

      await test.step('Inspect the form and its field.', async () => {
        const form = page.locator('form#forgot_password');

        // expect: form#forgot_password has action '/forgot_password', method 'post' and name 'forgot_password'.
        await expect(form).toHaveAttribute('action', '/forgot_password');
        await expect(form).toHaveAttribute('method', 'post');
        await expect(form).toHaveAttribute('name', 'forgot_password');

        // expect: Label 'E-mail' is visible and associated with #email via for='email'.
        const label = page.locator('label[for="email"]');
        await expect(label).toBeVisible();
        await expect(label).toHaveText('E-mail');
        await expect(form.getByLabel('E-mail')).toHaveAttribute('id', 'email');

        // expect: #email is visible, enabled, has type 'text', name 'email', an empty value and no required attribute.
        const email = page.locator('#email');
        await expect(email).toBeVisible();
        await expect(email).toBeEnabled();
        await expect(email).toHaveAttribute('type', 'text');
        await expect(email).toHaveAttribute('name', 'email');
        await expect(email).toHaveValue('');
        await expect(email).not.toHaveAttribute('required', /.*/);

        // expect: #form_submit is a visible submit button with text 'Retrieve password'.
        const submit = page.locator('#form_submit');
        await expect(submit).toBeVisible();
        await expect(submit).toHaveAttribute('type', 'submit');
        await expect(submit).toHaveText('Retrieve password');

        // expect: #flash-messages is present with aria-label 'Messages' and contains no flash message (#flash is absent).
        const flashMessages = page.locator('#flash-messages');
        await expect(flashMessages).toBeAttached();
        await expect(flashMessages).toHaveAttribute('aria-label', 'Messages');
        await expect(flashMessages).toHaveText('');
        await expect(page.locator('#flash')).toHaveCount(0);
      });

      await test.step('Inspect the header and footer links.', async () => {
        // expect: 'Skip to content' links to '#content' and the home link has href '/' and aria-label 'The Internet: home'.
        const skipLink = page.getByRole('link', { name: 'Skip to content' });
        await expect(skipLink).toBeVisible();
        await expect(skipLink).toHaveAttribute('href', '#content');
        const homeLink = page.locator('a.home-link');
        await expect(homeLink).toBeVisible();
        await expect(homeLink).toHaveAttribute('href', '/');
        await expect(homeLink).toHaveAttribute('aria-label', 'The Internet: home');

        // expect: Footer links 'Elemental Selenium' (https://elementalselenium.com/) and 'Sauce Labs' (https://saucelabs.com/) are visible with target '_blank'.
        const elemental = page
          .locator('#page-footer')
          .getByRole('link', { name: 'Elemental Selenium' });
        const sauce = page.locator('#page-footer').getByRole('link', { name: 'Sauce Labs' });
        await expect(elemental).toBeVisible();
        await expect(elemental).toHaveAttribute('href', 'https://elementalselenium.com/');
        await expect(elemental).toHaveAttribute('target', '_blank');
        await expect(sauce).toBeVisible();
        await expect(sauce).toHaveAttribute('href', 'https://saucelabs.com/');
        await expect(sauce).toHaveAttribute('target', '_blank');
      });
    });
  });
});

// From keyboard-submit.spec.ts
test.describe('keyboard-submit', () => {
  test.describe('Forgot Password form', () => {
    test('@regression Pressing Enter in the email field submits the form', async ({ page }) => {
      let email: import('@playwright/test').Locator;

      await test.step("Navigate to /forgot_password and fill #email with 'enter@example.com'.", async () => {
        await page.goto('/forgot_password');
        email = page.locator('#email');
        await email.fill('enter@example.com');

        // expect: #email value is 'enter@example.com'.
        await expect(email).toHaveValue('enter@example.com');
      });

      await test.step('Focus #email and press Enter.', async () => {
        await email.focus();
        await expect(email).toBeFocused();
        await page.keyboard.press('Enter');

        // expect: URL becomes https://the-internet.herokuapp.com/email_sent.
        await expect(page).toHaveURL('/email_sent');

        // expect: #content shows exactly "Your e-mail's been sent!".
        await expect(page.locator('#content')).toHaveText("Your e-mail's been sent!");
      });
    });
  });
});

// From malformed-email.spec.ts
test.describe('malformed-email', () => {
  test.describe('Forgot Password form', () => {
    test('@regression Malformed, whitespace and special-character values are all accepted', async ({
      page,
    }) => {
      const email = page.locator('#email');
      const submit = page.locator('#form_submit');

      await test.step("Navigate to /forgot_password and fill #email with 'not-an-email'.", async () => {
        await page.goto('/forgot_password');
        await email.fill('not-an-email');

        // expect: #email input value is 'not-an-email'.
        await expect(email).toHaveValue('not-an-email');

        // expect: #email validity is valid (validity.typeMismatch is false and validationMessage is empty because the field is type='text').
        const validity = await email.evaluate((el) => {
          const input = el as HTMLInputElement;
          return {
            valid: input.validity.valid,
            typeMismatch: input.validity.typeMismatch,
            validationMessage: input.validationMessage,
          };
        });
        expect(validity.valid).toBe(true);
        expect(validity.typeMismatch).toBe(false);
        expect(validity.validationMessage).toBe('');
      });

      await test.step("Click 'Retrieve password'.", async () => {
        await submit.click();

        // expect: URL becomes https://the-internet.herokuapp.com/email_sent and #content shows "Your e-mail's been sent!".
        await expect(page).toHaveURL('/email_sent');
        await expect(page.locator('#content')).toHaveText("Your e-mail's been sent!");
      });

      await test.step("Navigate back to /forgot_password, fill #email with three spaces (' ') and click 'Retrieve password'.", async () => {
        await page.goto('/forgot_password');
        await email.fill('   ');
        await expect(email).toHaveValue('   ');
        await submit.click();

        // expect: URL becomes https://the-internet.herokuapp.com/email_sent and #content shows "Your e-mail's been sent!".
        await expect(page).toHaveURL('/email_sent');
        await expect(page.locator('#content')).toHaveText("Your e-mail's been sent!");
      });

      await test.step("Navigate back to /forgot_password, fill #email with 'a+b@example.co.uk' and click 'Retrieve password'.", async () => {
        await page.goto('/forgot_password');
        await email.fill('a+b@example.co.uk');
        await expect(email).toHaveValue('a+b@example.co.uk');
        await submit.click();

        // expect: URL becomes https://the-internet.herokuapp.com/email_sent and #content shows "Your e-mail's been sent!".
        await expect(page).toHaveURL('/email_sent');
        await expect(page.locator('#content')).toHaveText("Your e-mail's been sent!");
      });
    });
  });
});

// From navigation-links.spec.ts
test.describe('navigation-links', () => {
  test.describe('Forgot Password form', () => {
    test('@regression Home link navigates to the examples index', async ({ page }) => {
      let homeLink: import('@playwright/test').Locator;

      await test.step('Navigate to /forgot_password.', async () => {
        await page.goto('/forgot_password');

        // expect: The home link (a.home-link) has href '/' and aria-label 'The Internet: home'.
        homeLink = page.locator('a.home-link');
        await expect(homeLink).toHaveAttribute('href', '/');
        await expect(homeLink).toHaveAttribute('aria-label', 'The Internet: home');
      });

      await test.step('Click the home link and wait for navigation.', async () => {
        await homeLink.click();

        // expect: URL becomes https://the-internet.herokuapp.com/.
        await expect(page).toHaveURL('/');

        // expect: A link named 'Forgot Password' is visible and points to /forgot_password.
        const forgotLink = page.getByRole('link', { name: 'Forgot Password', exact: true });
        await expect(forgotLink).toBeVisible();
        await expect(forgotLink).toHaveAttribute('href', '/forgot_password');
      });

      await test.step('Go back to the previous page.', async () => {
        await page.goBack();

        // expect: URL returns to https://the-internet.herokuapp.com/forgot_password.
        await expect(page).toHaveURL('/forgot_password');

        // expect: Heading 'Forgot Password' is visible.
        await expect(
          page.getByRole('heading', { name: 'Forgot Password', level: 2 }),
        ).toBeVisible();
      });
    });
  });
});

// From valid-email.spec.ts
test.describe('valid-email', () => {
  test.describe('Forgot Password form', () => {
    test('@regression Valid email redirects to the confirmation page', async ({ page }) => {
      let email: import('@playwright/test').Locator;

      await test.step('Navigate to /forgot_password.', async () => {
        await page.goto('/forgot_password');

        // expect: #email is empty and the 'Retrieve password' button is visible.
        email = page.locator('#email');
        const submit = page.getByRole('button', { name: 'Retrieve password' });
        await expect(email).toHaveValue('');
        await expect(submit).toBeVisible();
      });

      await test.step("Fill #email with 'test@example.com'.", async () => {
        await email.fill('test@example.com');

        // expect: #email value is 'test@example.com'.
        await expect(email).toHaveValue('test@example.com');
      });

      await test.step("Click the 'Retrieve password' button (#form_submit).", async () => {
        await page.locator('#form_submit').click();

        // expect: URL becomes https://the-internet.herokuapp.com/email_sent.
        await expect(page).toHaveURL('/email_sent');

        // expect: Page title is 'The Internet'.
        await expect(page).toHaveTitle('The Internet');

        // expect: #content shows exactly "Your e-mail's been sent!".
        await expect(page.locator('#content')).toHaveText("Your e-mail's been sent!");

        // expect: The entered address 'test@example.com' is not shown anywhere on the confirmation page.
        expect(await page.locator('body').innerText()).not.toContain('test@example.com');

        // expect: #flash-messages contains no flash message and no form inputs remain on the page.
        await expect(page.locator('#flash-messages')).toHaveText('');
        await expect(page.locator('#flash')).toHaveCount(0);
        await expect(page.locator('input, textarea, select, form')).toHaveCount(0);
      });
    });
  });
});
