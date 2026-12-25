// spec: specs/typos.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Page content and typo variants', () => {
  test('Page navigation and footer links', async ({ page }) => {
    // 1. Navigate to https://the-internet.herokuapp.com/typos.
    await page.goto('/typos');

    // expect: "Skip to content" link targets "#content".
    const skipLink = page.getByRole('link', { name: 'Skip to content' });
    await expect(skipLink).toHaveAttribute('href', '#content');

    // expect: Header home link has href "/".
    const homeLink = page.getByRole('link', { name: 'The Internet: home' });
    await expect(homeLink).toHaveAttribute('href', '/');

    // expect: Footer links "Elemental Selenium" and "Sauce Labs" are visible.
    const footer = page.getByRole('contentinfo');
    const elementalLink = footer.getByRole('link', { name: 'Elemental Selenium' });
    const sauceLink = footer.getByRole('link', { name: 'Sauce Labs' });
    await expect(elementalLink).toBeVisible();
    await expect(sauceLink).toBeVisible();

    // 2. Click the header home link and wait for navigation.
    await homeLink.click();

    // expect: URL becomes https://the-internet.herokuapp.com/.
    await expect(page).toHaveURL('/');

    // expect: The examples index shows a "Typos" link pointing to "/typos".
    const typosLink = page.getByRole('link', { name: 'Typos', exact: true });
    await expect(typosLink).toBeVisible();
    await expect(typosLink).toHaveAttribute('href', '/typos');

    // 3. Navigate back to the previous page.
    await page.goBack();

    // expect: Page returns to https://the-internet.herokuapp.com/typos with heading "Typos" and the two paragraphs visible.
    await expect(page).toHaveURL('/typos');
    const heading = page.getByRole('heading', { level: 3, name: 'Typos' });
    await expect(heading).toBeVisible();
    const paragraphs = page.locator('#content .example p');
    await expect(paragraphs).toHaveCount(2);
    await expect(paragraphs.nth(0)).toBeVisible();
    await expect(paragraphs.nth(1)).toBeVisible();
  });
});
