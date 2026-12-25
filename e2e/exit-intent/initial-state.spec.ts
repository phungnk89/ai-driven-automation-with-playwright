// spec: specs/exit-intent.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Exit intent modal behavior', () => {
  test('Initial page state and hidden modal markup', async ({ page }) => {
    let modal: import('@playwright/test').Locator;

    await test.step('Navigate to https://the-internet.herokuapp.com/exit_intent and wait about 1 second without moving the mouse out of th...', async () => {
      await page.goto('/exit_intent');
      // eslint-disable-next-line playwright/no-wait-for-timeout -- timing/negative assertion window from the spec
      await page.waitForTimeout(1000);

      // expect: Page title is 'The Internet' and heading 'Exit Intent' is visible.
      await expect(page).toHaveTitle('The Internet');
      await expect(page.getByRole('heading', { name: 'Exit Intent', level: 3 })).toBeVisible();

      // expect: Paragraph 'Mouse out of the viewport pane and see a modal window appear.' is visible.
      await expect(
        page.getByText('Mouse out of the viewport pane and see a modal window appear.'),
      ).toBeVisible();

      // expect: Header home link and footer links 'Elemental Selenium' and 'Sauce Labs' are visible.
      await expect(page.getByRole('link', { name: 'The Internet: home' })).toBeVisible();
      await expect(page.getByRole('link', { name: 'Elemental Selenium' })).toBeVisible();
      await expect(page.getByRole('link', { name: 'Sauce Labs' })).toBeVisible();

      // expect: #ouibounce-modal exists in the DOM with style display:none and is not visible.
      modal = page.locator('#ouibounce-modal');
      await expect(modal).toBeAttached();
      await expect(modal).toHaveAttribute('style', /display:\s*none/);
      await expect(modal).toHaveCSS('display', 'none');
      await expect(modal).toBeHidden();

      // expect: #page-footer is visible (display block).
      const pageFooter = page.locator('#page-footer');
      await expect(pageFooter).toBeVisible();
      await expect(pageFooter).toHaveCSS('display', 'block');
    });

    await test.step('Inspect the hidden modal structure and cookies.', async () => {
      // expect: Modal contains .underlay, .modal with .modal-title h3 'This is a modal window', .modal-body paragraph, and .modal-footer containing a <p> with text 'Close'.
      await expect(modal.locator('.underlay')).toHaveCount(1);
      await expect(modal.locator('.modal')).toHaveCount(1);
      const modalTitle = modal.locator('.modal .modal-title h3');
      await expect(modalTitle).toHaveCount(1);
      await expect(modalTitle).toHaveText('This is a modal window');
      await expect(modal.locator('.modal .modal-body')).toHaveCount(1);
      await expect(modal.locator('.modal .modal-body')).toContainText(
        "It's commonly used to encourage a user to take an action (e.g., give their e-mail address to sign up for something).",
      );
      const closeControl = modal.locator('.modal-footer p');
      await expect(closeControl).toHaveCount(1);
      await expect(closeControl).toHaveText('Close');

      // expect: document.cookie does not include viewedOuibounceModal before any exit event.
      const cookies = await page.context().cookies();
      const viewedCookie = cookies.find((cookie) => cookie.name === 'viewedOuibounceModal');
      expect(viewedCookie).toBeUndefined();
      const documentCookie = await page.evaluate(() => document.cookie);
      expect(documentCookie).not.toContain('viewedOuibounceModal');
    });
  });
});
