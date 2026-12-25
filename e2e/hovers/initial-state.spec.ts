// spec: specs/hovers.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Figure hover interactions', () => {
  test('Initial page state and figure structure', async ({ page }) => {
    await test.step('Navigate to https://the-internet.herokuapp.com/hovers (baseURL + /hovers).', async () => {
      await page.goto('/hovers');

      // expect: Page title is 'The Internet'.
      await expect(page).toHaveTitle('The Internet');

      // expect: Heading level 3 'Hovers' is visible.
      await expect(page.getByRole('heading', { level: 3, name: 'Hovers' })).toBeVisible();

      // expect: The paragraph 'Hover over the image for additional information' is visible.
      await expect(page.getByText('Hover over the image for additional information')).toBeVisible();

      // expect: Header 'Skip to content' (#content), home link 'The Internet: home' ('/') and footer links 'Elemental Selenium' and 'Sauce Labs' are present.
      await expect(page.getByRole('link', { name: 'Skip to content' })).toBeAttached();
      await expect(page.locator('a[aria-label="The Internet: home"]')).toHaveAttribute('href', '/');
      await expect(page.getByRole('link', { name: 'Elemental Selenium' })).toBeAttached();
      await expect(page.getByRole('link', { name: 'Sauce Labs' })).toBeAttached();
    });

    await test.step('Inspect the three `.figure` elements.', async () => {
      const figures = page.locator('.figure');
      // expect: Exactly three `.figure` elements are visible.
      await expect(figures).toHaveCount(3);
      for (let i = 0; i < 3; i++) {
        await expect(figures.nth(i)).toBeVisible();
        // expect: Each figure contains an `img` with alt 'User Avatar' and src '/img/avatar-blank.jpg'.
        const img = figures.nth(i).locator('img');
        await expect(img).toHaveAttribute('alt', 'User Avatar');
        await expect(img).toHaveAttribute('src', '/img/avatar-blank.jpg');
        // expect: Each figure contains one `.figcaption` with an `h5` ('name: user1', 'name: user2', 'name: user3' in order) and one link 'View profile' with href '/users/1', '/users/2', '/users/3' respectively.
        await expect(figures.nth(i).locator('.figcaption')).toHaveCount(1);
        await expect(figures.nth(i).locator('.figcaption h5')).toHaveText(`name: user${i + 1}`);
        const link = figures.nth(i).locator('.figcaption a');
        await expect(link).toHaveCount(1);
        await expect(link).toHaveText('View profile');
        await expect(link).toHaveAttribute('href', `/users/${i + 1}`);
      }
    });

    await test.step('Check caption visibility before any hover.', async () => {
      const captions = page.locator('.figcaption');
      // expect: All three `.figcaption` elements are hidden (computed display 'none').
      for (let i = 0; i < 3; i++) {
        await expect(captions.nth(i)).toBeHidden();
        await expect(captions.nth(i)).toHaveCSS('display', 'none');
      }

      // expect: No 'name: userN' heading is visible.
      for (let i = 1; i <= 3; i++) {
        await expect(
          page.locator('.figcaption h5').filter({ hasText: `name: user${i}` }),
        ).toBeHidden();
      }

      // expect: `getByRole('link', { name: 'View profile' })` matches 0 elements.
      await expect(page.getByRole('link', { name: 'View profile' })).toHaveCount(0);

      // expect: Only the header/footer links ('Skip to content', home link, 'Elemental Selenium', 'Sauce Labs') are visible.
      await expect(page.getByRole('link', { name: 'Skip to content' })).toBeVisible();
      await expect(page.locator('a[aria-label="The Internet: home"]')).toBeVisible();
      await expect(page.getByRole('link', { name: 'Elemental Selenium' })).toBeVisible();
      await expect(page.getByRole('link', { name: 'Sauce Labs' })).toBeVisible();
    });
  });
});
