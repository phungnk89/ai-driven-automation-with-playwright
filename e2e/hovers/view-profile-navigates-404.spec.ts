// spec: specs/hovers.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { fullUrl } from '../../data/urls';

test.describe('Profile links and state reset', () => {
  test('Clicking View profile navigates to the 404 Not Found page', async ({ page }) => {
    // 1. Navigate to /hovers.
    await page.goto('/hovers');

    // expect: All captions are hidden.
    const captions = page.locator('.figcaption');
    for (let i = 0; i < 3; i++) {
      await expect(captions.nth(i)).toBeHidden();
    }

    // 2. Hover the second figure (`.figure` nth 1).
    const secondFigure = page.locator('.figure').nth(1);
    await secondFigure.hover();

    // expect: Caption 'name: user2' and link 'View profile' (href '/users/2') are visible.
    await expect(secondFigure.locator('.figcaption')).toBeVisible();
    await expect(
      secondFigure.getByRole('heading', { level: 5, name: 'name: user2' }),
    ).toBeVisible();
    const profileLink = secondFigure.getByRole('link', { name: 'View profile' });
    await expect(profileLink).toBeVisible();
    await expect(profileLink).toHaveAttribute('href', '/users/2');

    // 3. Click the visible 'View profile' link and wait for navigation.
    const [response] = await Promise.all([
      page.waitForResponse((res) => res.url() === fullUrl('/users/2')),
      profileLink.click(),
    ]);

    // expect: The navigation response status is 404.
    expect(response.status()).toBe(404);

    // expect: Page URL becomes https://the-internet.herokuapp.com/users/2.
    await expect(page).toHaveURL('/users/2');

    // expect: Heading level 1 'Not Found' is visible.
    await expect(page.getByRole('heading', { level: 1, name: 'Not Found' })).toBeVisible();

    // expect: The page body contains only the 'Not Found' message (not the Hovers content).
    await expect(page.locator('body')).toHaveText('Not Found');
    await expect(page.getByRole('heading', { level: 3, name: 'Hovers' })).toHaveCount(0);
  });
});
