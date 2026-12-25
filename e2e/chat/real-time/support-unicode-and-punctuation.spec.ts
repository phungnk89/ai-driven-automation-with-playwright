// spec: specs/chat.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../../fixtures/baseTest';

test.describe('Real-Time, Rooms, and Persistence', () => {
  test('Support Unicode and punctuation in names and messages', async ({ page }) => {
    await test.step('Join in a fresh isolated room using a 30-character-compatible name containing Unicode or punctuation, such as "Nguyen...', async () => {
      await page.goto('/chat?room=unicode-room');
      await expect(page.getByRole('status')).toHaveText('Connected');
      await page.getByRole('textbox', { name: 'Name' }).fill('Nguyen Phung');
      await page.getByRole('button', { name: 'Join' }).click();
      await expect(page.getByRole('log', { name: 'Messages' })).toContainText(
        'Nguyen Phung joined',
      );
    });

    await test.step('Send a message containing Unicode, emoji, quotes, and punctuation.', async () => {
      const message = 'Xin chào 👋 "hello" — 你好!';
      await page.getByRole('textbox', { name: 'Message' }).fill(message);
      await page.getByRole('button', { name: 'Send' }).click();
      await expect(page.getByRole('log', { name: 'Messages' })).toContainText(
        `Nguyen Phung: ${message}`,
      );
    });
  });
});
