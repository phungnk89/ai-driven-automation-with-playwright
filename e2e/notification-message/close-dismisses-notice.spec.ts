// spec: specs/notification-message.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../fixtures/baseTest';

test.describe('Dismissing the notification', () => {
  test('Close link dismisses the notification without leaving the page', async ({ page }) => {
    let close: import('@playwright/test').Locator;

    await test.step('Navigate to /notification_message.', async () => {
      await page.goto('/notification_message');

      // expect: One visible #flash notice is shown with the close link a.close (aria-label="Close", text ×).
      const flash = page.locator('#flash');
      await expect(page.locator('#flash-messages .flash')).toHaveCount(1);
      await expect(flash).toBeVisible();
      close = page.locator('#flash a.close');
      await expect(close).toHaveCount(1);
      await expect(close).toHaveAttribute('aria-label', 'Close');
      await expect(close).toHaveText('×');

      // expect: The URL is /notification_message_rendered.
      await expect(page).toHaveURL('/notification_message_rendered');
    });

    await test.step('Click the close link #flash a.close.', async () => {
      await close.click();

      // expect: After the fade-out animation completes, #flash is removed from the DOM.
      await expect(page.locator('#flash')).toHaveCount(0);

      // expect: #flash-messages has zero .flash children and its text is empty.
      await expect(page.locator('#flash-messages .flash')).toHaveCount(0);
      await expect(page.locator('#flash-messages')).toHaveText('');

      // expect: The URL stays https://the-internet.herokuapp.com/notification_message_rendered and no hash fragment is added.
      await expect(page).toHaveURL('/notification_message_rendered');
      expect(new URL(page.url()).hash).toBe('');

      // expect: Heading "Notification Message" and the "Click here" link remain visible.
      await expect(
        page.getByRole('heading', { name: 'Notification Message', level: 3 }),
      ).toBeVisible();
      await expect(page.getByRole('link', { name: 'Click here' })).toBeVisible();
    });
  });
});
