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

test.describe('Loading new notices', () => {
  test('Clicking "Click here" loads a new notification', async ({ page }) => {
    await test.step('Navigate to /notification_message and confirm one notice is visible.', async () => {
      await page.goto('/notification_message');
      await expect(page).toHaveURL('/notification_message_rendered');
      await expect(page.locator('#flash-messages .flash')).toHaveCount(1);
      const flash = page.locator('#flash');
      await expect(flash).toHaveCount(1);
      await expect(flash).toBeVisible();
      await expect(flash).toHaveClass(/\bflash\b/);
      await expect(flash).toHaveClass(/\bnotice\b/);
      expect(await flashMessage(page)).toMatch(NOTICE_PATTERN);
    });

    await test.step('Click the "Click here" link and wait for the page to finish loading.', async () => {
      await Promise.all([
        page.waitForEvent('load'),
        page.getByRole('link', { name: 'Click here' }).click(),
      ]);

      // expect: The URL remains https://the-internet.herokuapp.com/notification_message_rendered.
      await expect(page).toHaveURL('/notification_message_rendered');

      // expect: Heading "Notification Message" is visible.
      await expect(
        page.getByRole('heading', { name: 'Notification Message', level: 3 }),
      ).toBeVisible();

      // expect: Exactly one #flash.flash.notice is visible and its message is again one of the two expected notices.
      await expect(page.locator('#flash-messages .flash')).toHaveCount(1);
      await expect(page.locator('#flash')).toHaveCount(1);
      await expect(page.locator('#flash')).toBeVisible();
      await expect(page.locator('#flash')).toHaveClass(/\bflash\b/);
      await expect(page.locator('#flash')).toHaveClass(/\bnotice\b/);
      expect(await flashMessage(page)).toMatch(NOTICE_PATTERN);

      // expect: The close link #flash a.close is present.
      await expect(page.locator('#flash a.close')).toHaveCount(1);
    });
  });
});
