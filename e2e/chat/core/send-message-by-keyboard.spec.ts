// spec: specs/chat.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../../fixtures/baseTest';

test.describe('Chat Page Core and Validation', () => {
  test('Send a message by keyboard', async ({ page }) => {
    // 1. Join with name "KeyboardUser".
    await page.goto('/chat?room=keyboard-send');
    await expect(page.getByRole('status')).toHaveText('Connected');
    await page.getByRole('textbox', { name: 'Name' }).fill('KeyboardUser');
    await page.getByRole('button', { name: 'Join' }).click();
    const message = page.getByRole('textbox', { name: 'Message' });
    await expect(message).toBeEnabled();

    // 2. Enter "Sent with Enter" and press Enter.
    await message.fill('Sent with Enter');
    await message.press('Enter');
    await expect(page.getByRole('log', { name: 'Messages' })).toContainText(
      'KeyboardUser: Sent with Enter',
    );
    await expect(message).toHaveValue('');
  });
});
