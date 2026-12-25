// spec: specs/chat.plan.md
// seed: e2e/seed.spec.ts

import { test, expect } from '../../../fixtures/baseTest';

test.describe('Real-Time, Rooms, and Persistence', () => {
  test('Messages are ephemeral and not restored on reload', async ({ page }) => {
    // 1. Join a fresh isolated room as "EphemeralUser" and send "Temporary message".
    await page.goto('/chat?room=ephemeral-room');
    await expect(page.getByRole('status')).toHaveText('Connected');
    await page.getByRole('textbox', { name: 'Name' }).fill('EphemeralUser');
    await page.getByRole('button', { name: 'Join' }).click();
    await page.getByRole('textbox', { name: 'Message' }).fill('Temporary message');
    await page.getByRole('button', { name: 'Send' }).click();
    await expect(page.getByRole('log', { name: 'Messages' })).toContainText(
      'EphemeralUser: Temporary message',
    );

    // 2. Reload the page.
    await page.reload();
    await expect(page.getByRole('status')).toHaveText('Connected');
    await expect(page.getByRole('textbox', { name: 'Name' })).toBeEnabled();
    await expect(page.getByRole('textbox', { name: 'Message' })).toBeDisabled();
    await expect(page.getByRole('log', { name: 'Messages' })).not.toContainText(
      'Temporary message',
    );
  });
});
