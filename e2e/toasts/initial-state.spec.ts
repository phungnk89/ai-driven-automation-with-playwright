// spec: specs/toasts.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Showing toasts', () => {
  test('Initial page state', async ({ page }) => {
    await test.step('Navigate to https://the-internet.herokuapp.com/toasts.', async () => {
      await page.goto('/toasts');

      // expect: Page title is "The Internet".
      await expect(page).toHaveTitle('The Internet');

      // expect: Heading level 3 "Toasts" is visible, along with a paragraph linking to `/toasts?duration=1000`.
      await expect(page.getByRole('heading', { level: 3, name: 'Toasts' })).toBeVisible();
      await expect(page.locator('p a[href="/toasts?duration=1000"]')).toBeVisible();
    });

    await test.step('Inspect the duration control.', async () => {
      const duration = page.locator('#duration');
      const durationLabel = page.getByLabel('Time on screen (milliseconds)', { exact: true });

      // expect: Label "Time on screen (milliseconds)" is associated with `#duration`.
      await expect(durationLabel).toBeVisible();
      await expect(page.locator('label[for="duration"]')).toHaveText(
        'Time on screen (milliseconds)',
      );

      // expect: `#duration` is visible and enabled, has type "number", min "0", step "500", no max attribute, and value "3000".
      await expect(duration).toBeVisible();
      await expect(duration).toBeEnabled();
      await expect(duration).toHaveAttribute('type', 'number');
      await expect(duration).toHaveAttribute('min', '0');
      await expect(duration).toHaveAttribute('step', '500');
      expect(await duration.getAttribute('max')).toBeNull();
      await expect(duration).toHaveValue('3000');
    });

    await test.step('Inspect the toast controls and container.', async () => {
      await expect(page.locator('#success-toast')).toBeVisible();
      await expect(page.getByRole('button', { name: 'Show success toast' })).toBeVisible();
      await expect(page.locator('#error-toast')).toBeVisible();
      await expect(page.getByRole('button', { name: 'Show error toast' })).toBeVisible();
      await expect(page.locator('#info-toast')).toBeVisible();
      await expect(page.getByRole('button', { name: 'Show info toast' })).toBeVisible();

      // expect: `#toast-count` text is exactly "Toasts shown: 0".
      await expect(page.locator('#toast-count')).toHaveText('Toasts shown: 0');

      // expect: `#toasts` has aria-live="polite" and contains no children.
      const container = page.locator('#toasts');
      await expect(container).toHaveAttribute('aria-live', 'polite');
      expect(await container.evaluate((el) => el.children.length)).toBe(0);

      // expect: `#toasts` is fixed-positioned near the top-right: computed position "fixed", top "80px", right "16px", width "320px", z-index "100".
      const style = await container.evaluate((el) => {
        const cs = getComputedStyle(el);
        return {
          position: cs.position,
          top: cs.top,
          right: cs.right,
          width: cs.width,
          zIndex: cs.zIndex,
        };
      });
      expect(style).toEqual({
        position: 'fixed',
        top: '80px',
        right: '16px',
        width: '320px',
        zIndex: '100',
      });
    });

    await test.step('Inspect the page chrome.', async () => {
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
    });
  });
});
