// spec: specs/chat.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../../fixtures/baseTest';

test.describe('Chat Page Core and Validation', () => {
  test('Prevent sending empty or whitespace-only messages', async ({ page }) => {
    let messages: import('@playwright/test').Locator;
    let message: import('@playwright/test').Locator;

    await test.step('Join a fresh lobby session.', async () => {
      await page.goto('/chat?room=message-validation');
      await expect(page.getByRole('status')).toHaveText('Connected');
      await page.getByRole('textbox', { name: 'Name' }).fill('ValidationUser');
      await page.getByRole('button', { name: 'Join' }).click();

      messages = page.getByRole('log', { name: 'Messages' });
      message = page.getByRole('textbox', { name: 'Message' });
    });

    await test.step('Leave Message empty and activate Send.', async () => {
      await page.getByRole('button', { name: 'Send' }).click();
      await expect(messages).not.toContainText('ValidationUser: ');
    });

    await test.step('Enter only spaces and activate Send.', async () => {
      await message.fill('   ');
      await page.getByRole('button', { name: 'Send' }).click();
      await expect(messages).not.toContainText('ValidationUser:    ');
      await expect(message).toBeEnabled();
    });
  });
});
