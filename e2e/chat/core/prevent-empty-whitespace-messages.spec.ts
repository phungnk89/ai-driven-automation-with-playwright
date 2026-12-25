// spec: specs/chat.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../../fixtures/baseTest';

test.describe('Chat Page Core and Validation', () => {
  test('Prevent sending empty or whitespace-only messages', async ({ page }) => {
    // 1. Join a fresh lobby session.
    await page.goto('/chat?room=message-validation');
    await expect(page.getByRole('status')).toHaveText('Connected');
    await page.getByRole('textbox', { name: 'Name' }).fill('ValidationUser');
    await page.getByRole('button', { name: 'Join' }).click();

    const messages = page.getByRole('log', { name: 'Messages' });
    const message = page.getByRole('textbox', { name: 'Message' });

    // 2. Leave Message empty and activate Send.
    await page.getByRole('button', { name: 'Send' }).click();
    await expect(messages).not.toContainText('ValidationUser: ');

    // 3. Enter only spaces and activate Send.
    await message.fill('   ');
    await page.getByRole('button', { name: 'Send' }).click();
    await expect(messages).not.toContainText('ValidationUser:    ');
    await expect(message).toBeEnabled();
  });
});
