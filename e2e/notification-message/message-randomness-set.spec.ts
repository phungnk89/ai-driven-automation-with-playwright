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
  test('Message is always one of the two expected notices across loads', async ({ page }) => {
    await test.step('Navigate to /notification_message and read the notice text.', async () => {
      await page.goto('/notification_message');
      await expect(page).toHaveURL('/notification_message_rendered');
      const firstMessage = await flashMessage(page);
      expect(firstMessage).toMatch(NOTICE_PATTERN);
      await expect(page.locator('#flash')).toHaveCount(1);
      await expect(page.locator('#flash')).toBeVisible();
    });

    await test.step("Repeat direct page.goto('/notification_message') five more times (fresh server flash on each navigation).", async () => {
      for (let i = 0; i < 5; i++) {
        await page.goto('/notification_message');

        // expect: On every load, the final URL is /notification_message_rendered.
        await expect(page).toHaveURL('/notification_message_rendered');

        // expect: On every load, there is exactly one #flash.flash.notice element with a message from the same two-string set.
        await expect(page.locator('#flash-messages .flash')).toHaveCount(1);
        await expect(page.locator('#flash')).toHaveCount(1);
        await expect(page.locator('#flash')).toHaveClass(/\bflash\b/);
        await expect(page.locator('#flash')).toHaveClass(/\bnotice\b/);
        const message = await flashMessage(page);
        expect(message).toMatch(NOTICE_PATTERN);

        // expect: No load ever shows two notices simultaneously or an empty flash region.
        await expect(page.locator('#flash')).toHaveCount(1);
        await expect(page.locator('#flash-messages .flash')).toHaveCount(1);
        await expect(page.locator('#flash')).toBeVisible();
      }
    });
  });
});
