// spec: specs/chat.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../../fixtures/baseTest';

test.describe('Chat Page Core and Validation', () => {
  test('Send a normal message after joining', async ({ page }) => {
    // 1. Join a fresh lobby session with name "Alice".
    await page.goto('/chat?room=normal-message');
    await expect(page.getByRole('status')).toHaveText('Connected');
    await page.getByRole('textbox', { name: 'Name' }).fill('Alice');
    await page.getByRole('button', { name: 'Join' }).click();
    await expect(page.getByRole('textbox', { name: 'Message' })).toBeEnabled();

    // 2. Enter "Hello from Alice" and click Send.
    const message = page.getByRole('textbox', { name: 'Message' });
    await message.fill('Hello from Alice');
    await page.getByRole('button', { name: 'Send' }).click();
    await expect(page.getByRole('log', { name: 'Messages' })).toContainText(
      'Alice: Hello from Alice',
    );
    await expect(message).toHaveValue('');
    await expect(page.getByRole('button', { name: 'Send' })).toBeEnabled();

    // 3. Send another short message.
    await message.fill('Second message');
    await page.getByRole('button', { name: 'Send' }).click();
    const messages = page.getByRole('log', { name: 'Messages' });
    await expect(messages).toContainText('Alice: Hello from Alice');
    await expect(messages).toContainText('Alice: Second message');
  });
});
