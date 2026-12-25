// spec: specs/chat.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../../fixtures/baseTest';

test.describe('Chat Page Core and Validation', () => {
  test('Enforce 500-character message boundary', async ({ page }) => {
    let message: import('@playwright/test').Locator;

    await test.step('Join a fresh lobby session.', async () => {
      await page.goto('/chat?room=message-boundary');
      await expect(page.getByRole('status')).toHaveText('Connected');
      await page.getByRole('textbox', { name: 'Name' }).fill('BoundaryUser');
      await page.getByRole('button', { name: 'Join' }).click();
    });

    await test.step('Enter exactly 500 characters and send.', async () => {
      message = page.getByRole('textbox', { name: 'Message' });
      const exactly500 = 'x'.repeat(500);
      await message.fill(exactly500);
      await page.getByRole('button', { name: 'Send' }).click();
      await expect(page.getByRole('log', { name: 'Messages' })).toContainText(
        `BoundaryUser: ${exactly500}`,
      );
    });

    await test.step('Use a separate fresh session and enter 501 characters, then attempt to send.', async () => {
      await page.goto('/chat?room=message-over-boundary');
      await expect(page.getByRole('status')).toHaveText('Connected');
      await page.getByRole('textbox', { name: 'Name' }).fill('OverBoundary');
      await page.getByRole('button', { name: 'Join' }).click();
      await message.fill('y'.repeat(501));
      await page.getByRole('button', { name: 'Send' }).click();
      await expect(page.getByRole('log', { name: 'Messages' })).not.toContainText(
        'OverBoundary: ' + 'y'.repeat(501),
      );
    });
  });
});
