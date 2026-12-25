// spec: specs/dialog.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Modal dialog', () => {
  test('Initial page state', async ({ page }) => {
    await test.step('Navigate to https://the-internet.herokuapp.com/dialog (baseURL + /dialog).', async () => {
      await page.goto('/dialog');

      // expect: Page title is 'The Internet'.
      await expect(page).toHaveTitle('The Internet');

      // expect: Heading level 3 'Native Dialog' is visible.
      await expect(page.getByRole('heading', { name: 'Native Dialog', level: 3 })).toBeVisible();

      // expect: Buttons 'Open modal dialog' and 'Open non-modal dialog' are visible and enabled.
      const openModal = page.getByRole('button', { name: 'Open modal dialog' });
      const openNonModal = page.getByRole('button', { name: 'Open non-modal dialog' });
      await expect(openModal).toBeVisible();
      await expect(openModal).toBeEnabled();
      await expect(openNonModal).toBeVisible();
      await expect(openNonModal).toBeEnabled();

      // expect: Textbox 'A field on the page' (#page-input) is visible and empty.
      const pageInput = page.getByRole('textbox', { name: 'A field on the page' });
      await expect(pageInput).toBeVisible();
      await expect(pageInput).toHaveValue('');

      // expect: Paragraph #result shows exactly 'No dialog opened yet'.
      await expect(page.locator('#result')).toHaveText('No dialog opened yet');

      // expect: Neither the 'Modal dialog' nor the 'Non-modal dialog' element is visible (both <dialog> elements are closed).
      await expect(page.getByRole('dialog', { name: 'Modal dialog', exact: true })).toBeHidden();
      await expect(
        page.getByRole('dialog', { name: 'Non-modal dialog', exact: true }),
      ).toBeHidden();
    });

    await test.step('Inspect the page header and footer links.', async () => {
      // expect: 'Skip to content' link targets '#content'.
      await expect(page.getByRole('link', { name: 'Skip to content' })).toHaveAttribute(
        'href',
        '#content',
      );

      // expect: Home link 'The Internet: home' points to '/'.
      await expect(page.getByRole('link', { name: 'The Internet: home' })).toHaveAttribute(
        'href',
        '/',
      );

      // expect: Footer links 'Elemental Selenium' and 'Sauce Labs' are visible.
      await expect(page.getByRole('link', { name: 'Elemental Selenium' })).toBeVisible();
      await expect(page.getByRole('link', { name: 'Sauce Labs' })).toBeVisible();
    });
  });
});
