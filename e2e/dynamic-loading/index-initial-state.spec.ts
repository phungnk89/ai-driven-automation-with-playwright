// spec: specs/dynamic-loading.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Dynamic Loading index page and navigation', () => {
  test('Index initial state and links', async ({ page }) => {
    // 1. Navigate to https://the-internet.herokuapp.com/dynamic_loading.
    await page.goto('/dynamic_loading');
    await expect(page).toHaveTitle('The Internet');
    await expect(page).toHaveURL('/dynamic_loading');
    await expect(
      page.getByRole('heading', {
        name: 'Dynamically Loaded Page Elements',
        level: 3,
      }),
    ).toBeVisible();

    const paragraphs = page.locator('#content p');
    await expect(paragraphs).toHaveCount(2);
    await expect(paragraphs.nth(0)).toBeVisible();
    await expect(paragraphs.nth(1)).toBeVisible();

    const example1Link = page.getByRole('link', {
      name: 'Example 1: Element on page that is hidden',
    });
    await expect(example1Link).toBeVisible();
    await expect(example1Link).toHaveAttribute('href', '/dynamic_loading/1');

    const example2Link = page.getByRole('link', {
      name: 'Example 2: Element rendered after the fact',
    });
    await expect(example2Link).toBeVisible();
    await expect(example2Link).toHaveAttribute('href', '/dynamic_loading/2');

    const skipLink = page.getByRole('link', { name: 'Skip to content' });
    await expect(skipLink).toBeVisible();
    await expect(skipLink).toHaveAttribute('href', '#content');

    const homeLink = page.getByRole('link', { name: 'The Internet: home' });
    await expect(homeLink).toBeVisible();
    await expect(homeLink).toHaveAttribute('href', '/');

    const elementalSeleniumLink = page.getByRole('link', {
      name: 'Elemental Selenium',
    });
    await expect(elementalSeleniumLink).toBeVisible();
    await expect(elementalSeleniumLink).toHaveAttribute('href', 'https://elementalselenium.com/');

    const sauceLabsLink = page.getByRole('link', { name: 'Sauce Labs' });
    await expect(sauceLabsLink).toBeVisible();
    await expect(sauceLabsLink).toHaveAttribute('href', 'https://saucelabs.com/');

    await expect(page.getByRole('button', { name: 'Start' })).toHaveCount(0);
    await expect(page.getByText('Loading...')).toHaveCount(0);
    await expect(page.getByRole('heading', { name: 'Hello World!', level: 4 })).toHaveCount(0);
  });
});
