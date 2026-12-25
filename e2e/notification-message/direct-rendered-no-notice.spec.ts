// spec: specs/notification-message.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Initial notification display', () => {
  test('Direct visit to /notification_message_rendered without a flash shows no notice', async ({
    page,
  }) => {
    // 1. In a fresh browser context, navigate directly to https://the-internet.herokuapp.com/notification_message_rendered.
    const response = await page.goto('/notification_message_rendered');

    // expect: The response status is 200 and the URL is https://the-internet.herokuapp.com/notification_message_rendered.
    expect(response?.status()).toBe(200);
    await expect(page).toHaveURL('/notification_message_rendered');

    // expect: Heading level 3 "Notification Message" is visible.
    await expect(
      page.getByRole('heading', { name: 'Notification Message', level: 3 }),
    ).toBeVisible();

    // expect: There are zero #flash elements and zero .flash elements.
    await expect(page.locator('#flash')).toHaveCount(0);
    await expect(page.locator('.flash')).toHaveCount(0);

    // expect: #flash-messages text is empty.
    await expect(page.locator('#flash-messages')).toHaveText('');

    // expect: The "Click here" link is still present.
    await expect(page.getByRole('link', { name: 'Click here' })).toBeVisible();
  });
});
