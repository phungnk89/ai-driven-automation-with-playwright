// spec: specs/abtest.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Edge cases and shared chrome', () => {
  test('Shared header, footer and skip link work', async ({ page }) => {
    let skipLink: import('@playwright/test').Locator;
    let homeLink: import('@playwright/test').Locator;

    await test.step('Navigate to /abtest.', async () => {
      await page.goto('/abtest');
      await expect(page.locator('#content h3')).toHaveText(/A\/B Test (Control|Variation 1)/);

      skipLink = page.locator('a.skip-link');
      homeLink = page.locator('a[aria-label="The Internet: home"]');
      const footer = page.getByRole('contentinfo');

      // expect: The skip link with href '#content' and text 'Skip to content' is the first focusable element.
      await expect(skipLink).toHaveAttribute('href', '#content');
      await expect(skipLink).toHaveText('Skip to content');
      expect(
        await page.evaluate(
          () =>
            Array.from(
              document.querySelectorAll<HTMLElement>(
                'a[href], button, input, select, textarea, [tabindex]',
              ),
            )
              .filter((el) => el.tabIndex >= 0)
              .map((el) => el.textContent?.trim())[0],
        ),
      ).toBe('Skip to content');

      // expect: The home link has href '/' and aria-label 'The Internet: home'.
      await expect(homeLink).toHaveAttribute('href', '/');
      await expect(homeLink).toHaveAttribute('aria-label', 'The Internet: home');

      // expect: The footer has role 'contentinfo' with 'Elemental Selenium' and 'Sauce Labs' links pointing to https://elementalselenium.com/ and https://saucelabs.com/ with target '_blank'.
      await expect(footer).toHaveAttribute('role', 'contentinfo');
      const elementalLink = footer.getByRole('link', { name: 'Elemental Selenium' });
      const sauceLink = footer.getByRole('link', { name: 'Sauce Labs' });
      await expect(elementalLink).toHaveAttribute('href', 'https://elementalselenium.com/');
      await expect(elementalLink).toHaveAttribute('target', '_blank');
      await expect(sauceLink).toHaveAttribute('href', 'https://saucelabs.com/');
      await expect(sauceLink).toHaveAttribute('target', '_blank');
    });

    await test.step('Press Tab once and then Enter.', async () => {
      const beforeTabBox = await skipLink.boundingBox();
      await page.keyboard.press('Tab');

      // expect: The skip link becomes visible when focused.
      await expect(skipLink).toBeFocused();
      const focusedBox = await skipLink.boundingBox();
      expect(focusedBox).not.toBeNull();
      expect(focusedBox!.y).toBeGreaterThanOrEqual(0);
      expect(focusedBox!.y).toBeGreaterThan(beforeTabBox!.y);

      await page.keyboard.press('Enter');

      // expect: The URL ends with '/abtest#content' and the content region is scrolled into view.
      await expect(page).toHaveURL(/\/abtest#content$/);
      await expect(page.locator('#content')).toBeInViewport();
    });

    await test.step('Click the home link.', async () => {
      await homeLink.click();

      // expect: The browser navigates to https://the-internet.herokuapp.com/.
      await expect(page).toHaveURL('/');

      // expect: The H1 'Welcome to the-internet' and the example list are visible.
      await expect(
        page.getByRole('heading', { level: 1, name: 'Welcome to the-internet' }),
      ).toBeVisible();
      const exampleList = page.locator('#content ul').first();
      await expect(exampleList).toBeVisible();
      await expect(exampleList.getByRole('link', { name: 'A/B Testing' })).toBeVisible();
      await expect(exampleList.getByRole('link', { name: 'Broken Images' })).toBeVisible();
    });
  });
});
