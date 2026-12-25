// spec: specs/notification-message.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Dismissing the notification', () => {
  test('Dismissal remains cleared across a reload', async ({ page }) => {
    await test.step('Navigate to /notification_message and click #flash a.close, then wait until #flash is removed from the DOM.', async () => {
      await page.goto('/notification_message');
      await page.locator('#flash a.close').click();

      // expect: #flash count is 0 and #flash-messages is empty.
      await expect(page.locator('#flash')).toHaveCount(0);
      await expect(page.locator('#flash-messages .flash')).toHaveCount(0);
      await expect(page.locator('#flash-messages')).toHaveText('');
    });

    await test.step('Reload the page.', async () => {
      await page.reload();

      // expect: The page stays on /notification_message_rendered with heading "Notification Message" visible.
      await expect(page).toHaveURL('/notification_message_rendered');
      await expect(
        page.getByRole('heading', { name: 'Notification Message', level: 3 }),
      ).toBeVisible();

      // expect: #flash count remains 0 and #flash-messages text is empty.
      await expect(page.locator('#flash')).toHaveCount(0);
      await expect(page.locator('#flash-messages .flash')).toHaveCount(0);
      await expect(page.locator('#flash-messages')).toHaveText('');

      // expect: The "Click here" link is visible.
      await expect(page.getByRole('link', { name: 'Click here' })).toBeVisible();
    });
  });
});
