// spec: specs/date-pickers.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Page behavior and navigation', () => {
  test('Header and footer links navigate correctly', async ({ page }) => {
    // 1. Navigate to /date_pickers.
    await page.goto('/date_pickers');
    await expect(page.getByRole('link', { name: 'Skip to content' })).toHaveAttribute(
      'href',
      '#content',
    );
    await expect(page.getByRole('link', { name: 'The Internet: home' })).toHaveAttribute(
      'href',
      '/',
    );
    await expect(page.getByRole('link', { name: 'Elemental Selenium' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Sauce Labs' })).toBeVisible();

    // 2. Click the header home link ('The Internet: home') and wait for navigation.
    await page.getByRole('link', { name: 'The Internet: home' }).click();
    await expect(page).toHaveURL('/');
    const datePickersLink = page.getByRole('link', { name: 'Date & Time Pickers', exact: true });
    await expect(datePickersLink).toBeVisible();
    await expect(datePickersLink).toHaveAttribute('href', '/date_pickers');
    expect(await page.locator('#content li a').count()).toBeGreaterThan(0);

    // 3. Go back to the previous page.
    await page.goBack();
    await expect(page).toHaveURL('/date_pickers');
    await expect(
      page.getByRole('heading', { level: 3, name: 'Date & Time Pickers' }),
    ).toBeVisible();
  });
});
