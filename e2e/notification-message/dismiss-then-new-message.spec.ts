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

test.describe('Dismissing the notification', () => {
  test('After dismissing, clicking "Click here" shows a new notification', async ({ page }) => {
    await test.step('Navigate to /notification_message and dismiss the notice by clicking #flash a.close.', async () => {
      await page.goto('/notification_message');
      await page.locator('#flash a.close').click();

      // expect: #flash is removed from the DOM (count 0).
      await expect(page.locator('#flash')).toHaveCount(0);
    });

    await test.step('Click the "Click here" link and wait for the page to load.', async () => {
      await Promise.all([
        page.waitForEvent('load'),
        page.getByRole('link', { name: 'Click here' }).click(),
      ]);

      // expect: The URL is /notification_message_rendered.
      await expect(page).toHaveURL('/notification_message_rendered');

      // expect: Exactly one #flash.flash.notice is visible again.
      await expect(page.locator('#flash-messages .flash')).toHaveCount(1);
      await expect(page.locator('#flash')).toHaveCount(1);
      await expect(page.locator('#flash')).toBeVisible();
      await expect(page.locator('#flash')).toHaveClass(/\bflash\b/);
      await expect(page.locator('#flash')).toHaveClass(/\bnotice\b/);

      // expect: Its text is one of Action successful or Action unsuccesful, please try again.
      expect(await flashMessage(page)).toMatch(NOTICE_PATTERN);

      // expect: Its close link is present.
      await expect(page.locator('#flash a.close')).toHaveCount(1);
    });
  });
});
