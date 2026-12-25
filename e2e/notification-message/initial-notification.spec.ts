// spec: specs/notification-message.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';
import { type Page } from '@playwright/test';

const NOTICE_PATTERN = /^(Action successful|Action unsuccesful, please try again)$/;

async function flashMessage(page: Page): Promise<string> {
  return page.locator('#flash').evaluate((el) => {
    const clone = el.cloneNode(true) as HTMLElement;
    clone.querySelector('a.close')?.remove();
    return clone.textContent?.trim() ?? '';
  });
}

test.describe('Initial notification display', () => {
  test('Navigating to /notification_message redirects and shows a notification', async ({
    page,
  }) => {
    await test.step('Navigate to https://the-internet.herokuapp.com/notification_message.', async () => {
      await page.goto('/notification_message');
      await expect(page).toHaveURL('/notification_message_rendered');
      await expect(page).toHaveTitle('The Internet');
      await expect(
        page.getByRole('heading', { name: 'Notification Message', level: 3 }),
      ).toBeVisible();
    });

    await test.step('Inspect the flash region #flash-messages.', async () => {
      const region = page.locator('#flash-messages');
      await expect(region).toBeVisible();
      await expect(region).toHaveAttribute('role', 'region');
      await expect(region).toHaveAttribute('aria-label', 'Messages');
      await expect(region).toHaveAttribute('aria-live', 'polite');

      const flashNotices = page.locator('.flash');
      await expect(flashNotices).toHaveCount(1);
      const flash = page.locator('#flash');
      await expect(flash).toHaveCount(1);
      await expect(flash).toBeVisible();
      await expect(flash).toHaveClass(/\bflash\b/);
      await expect(flash).toHaveClass(/\bnotice\b/);
      expect(await flash.evaluate((el) => el.hasAttribute('data-alert'))).toBe(true);
      expect(await flashMessage(page)).toMatch(NOTICE_PATTERN);
    });

    await test.step('Inspect the close control inside the notice.', async () => {
      const close = page.locator('#flash a.close');
      await expect(close).toHaveCount(1);
      await expect(close).toHaveText('×');
      await expect(close).toHaveAttribute('href', '#');
      await expect(close).toHaveAttribute('aria-label', 'Close');
    });
  });
});
