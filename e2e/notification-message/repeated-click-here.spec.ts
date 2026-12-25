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
  test('Repeated "Click here" clicks always leave a single valid notice', async ({ page }) => {
    await test.step('Navigate to /notification_message.', async () => {
      await page.goto('/notification_message');
      await expect(page.locator('#flash')).toBeVisible();
    });

    await test.step('Click "Click here" five times in a row, waiting for the reloaded page after each click.', async () => {
      const clickHere = page.getByRole('link', { name: 'Click here' });
      for (let i = 0; i < 5; i++) {
        await Promise.all([page.waitForEvent('load'), clickHere.click()]);

        // expect: After each click the page is on /notification_message_rendered.
        await expect(page).toHaveURL('/notification_message_rendered');

        // expect: After each click there is exactly one #flash.flash.notice element (never zero and never two).
        await expect(page.locator('#flash-messages .flash')).toHaveCount(1);
        await expect(page.locator('#flash')).toHaveCount(1);
        await expect(page.locator('#flash')).toBeVisible();
        await expect(page.locator('#flash')).toHaveClass(/\bflash\b/);
        await expect(page.locator('#flash')).toHaveClass(/\bnotice\b/);

        // expect: After each click the notice text matches one of the two expected strings.
        expect(await flashMessage(page)).toMatch(NOTICE_PATTERN);
      }
    });

    await test.step('Verify the other page content is intact after the clicks.', async () => {
      await expect(
        page.getByRole('heading', { name: 'Notification Message', level: 3 }),
      ).toBeVisible();
      await expect(page.getByRole('link', { name: 'Click here' })).toBeVisible();
      await expect(page.getByRole('link', { name: 'Click here' })).toBeEnabled();
    });
  });
});
