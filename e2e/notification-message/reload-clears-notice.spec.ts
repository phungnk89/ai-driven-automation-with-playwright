// spec: specs/notification-message.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Loading new notices', () => {
  test('Plain reload clears the displayed notification', async ({ page }) => {
    // 1. Navigate to /notification_message.
    await page.goto('/notification_message');
    await expect(page).toHaveURL('/notification_message_rendered');
    await expect(page.locator('#flash-messages .flash')).toHaveCount(1);
    await expect(page.locator('#flash')).toBeVisible();

    // 2. Reload the page with page.reload().
    await page.reload();

    // expect: The URL is still /notification_message_rendered and heading "Notification Message" is visible.
    await expect(page).toHaveURL('/notification_message_rendered');
    await expect(
      page.getByRole('heading', { name: 'Notification Message', level: 3 }),
    ).toBeVisible();

    // expect: #flash is not present (zero #flash / .flash elements), and #flash-messages text is empty.
    await expect(page.locator('#flash')).toHaveCount(0);
    await expect(page.locator('.flash')).toHaveCount(0);
    await expect(page.locator('#flash-messages')).toHaveText('');

    // expect: The "Click here" link remains visible.
    await expect(page.getByRole('link', { name: 'Click here' })).toBeVisible();

    // 3. Reload once more.
    await page.reload();

    // expect: The flash region remains empty with zero .flash elements.
    await expect(page.locator('#flash')).toHaveCount(0);
    await expect(page.locator('.flash')).toHaveCount(0);
    await expect(page.locator('#flash-messages')).toHaveText('');
  });
});
